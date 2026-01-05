import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  createEmptyCard, 
  fsrs, 
  generatorParameters, 
  Rating,
  State,
  type Card,
  type ReviewLog,
  type RecordLogItem
} from 'ts-fsrs';
import { supabase } from '@/integrations/supabase/client';
import { useUser } from '@/contexts/UserContext';
import { toast } from 'sonner';

// Types for database flashcard
export interface DBFlashcard {
  id: string;
  user_id: string;
  lesson_id: string | null;
  word: string;
  phrase: string | null;
  translation: string;
  example_sentence: string | null;
  audio_url: string | null;
  due: string;
  stability: number;
  difficulty: number;
  elapsed_days: number;
  scheduled_days: number;
  reps: number;
  lapses: number;
  state: number;
  last_review: string | null;
  created_at: string;
  updated_at: string;
}

// Convert DB flashcard to FSRS Card
function dbToFSRSCard(dbCard: DBFlashcard): Card {
  return {
    due: new Date(dbCard.due),
    stability: dbCard.stability,
    difficulty: dbCard.difficulty,
    elapsed_days: dbCard.elapsed_days,
    scheduled_days: dbCard.scheduled_days,
    reps: dbCard.reps,
    lapses: dbCard.lapses,
    state: dbCard.state as State,
    last_review: dbCard.last_review ? new Date(dbCard.last_review) : undefined,
    learning_steps: 0, // Default for existing cards
  };
}

// Convert FSRS Card back to DB format
function fsrsToDBCard(card: Card): Partial<DBFlashcard> {
  return {
    due: card.due.toISOString(),
    stability: card.stability,
    difficulty: card.difficulty,
    elapsed_days: card.elapsed_days,
    scheduled_days: card.scheduled_days,
    reps: card.reps,
    lapses: card.lapses,
    state: card.state,
    last_review: card.last_review ? card.last_review.toISOString() : null,
  };
}

// Initialize FSRS with optimized parameters
const params = generatorParameters({
  enable_fuzz: true,
  enable_short_term: true,
  maximum_interval: 365,
  request_retention: 0.9, // Target 90% retention
});

const scheduler = fsrs(params);

export function useFSRS() {
  const { user } = useUser();
  const queryClient = useQueryClient();

  // Fetch user's flashcards due for review
  const { data: flashcards, isLoading, error } = useQuery({
    queryKey: ['flashcards', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];
      
      const { data, error } = await supabase
        .from('flashcards')
        .select('*')
        .eq('user_id', user.id)
        .order('due', { ascending: true });
      
      if (error) throw error;
      return data as DBFlashcard[];
    },
    enabled: !!user?.id,
  });

  // Get cards due for review now
  const getDueCards = useCallback(() => {
    if (!flashcards) return [];
    const now = new Date();
    return flashcards.filter(card => new Date(card.due) <= now);
  }, [flashcards]);

  // Get cards by state
  const getCardsByState = useCallback((state: State) => {
    if (!flashcards) return [];
    return flashcards.filter(card => card.state === state);
  }, [flashcards]);

  // Review mutation
  const reviewMutation = useMutation({
    mutationFn: async ({ 
      flashcard, 
      rating 
    }: { 
      flashcard: DBFlashcard; 
      rating: Rating 
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      const now = new Date();
      const fsrsCard = dbToFSRSCard(flashcard);
      
      // Get scheduling info for this rating
      const schedulingCards = scheduler.repeat(fsrsCard, now);
      const result = schedulingCards[rating];
      
      if (!result) throw new Error('Failed to schedule card');

      const { card: newCard, log } = result;

      // Update flashcard in database
      const { error: updateError } = await supabase
        .from('flashcards')
        .update(fsrsToDBCard(newCard))
        .eq('id', flashcard.id);

      if (updateError) throw updateError;

      // Log the review
      const { error: logError } = await supabase
        .from('flashcard_reviews')
        .insert({
          flashcard_id: flashcard.id,
          user_id: user.id,
          rating: rating,
          state: log.state,
          due: log.due.toISOString(),
          stability: log.stability,
          difficulty: log.difficulty,
          elapsed_days: log.elapsed_days,
          last_elapsed_days: log.last_elapsed_days,
          scheduled_days: log.scheduled_days,
          review: log.review.toISOString(),
        });

      if (logError) throw logError;

      return { newCard, log };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcards', user?.id] });
    },
    onError: (error) => {
      console.error('Review error:', error);
      toast.error('Failed to save review');
    },
  });

  // Get next review intervals for all ratings
  const getSchedulingInfo = useCallback((flashcard: DBFlashcard) => {
    const now = new Date();
    const fsrsCard = dbToFSRSCard(flashcard);
    const schedulingCards = scheduler.repeat(fsrsCard, now);

    return {
      [Rating.Again]: schedulingCards[Rating.Again],
      [Rating.Hard]: schedulingCards[Rating.Hard],
      [Rating.Good]: schedulingCards[Rating.Good],
      [Rating.Easy]: schedulingCards[Rating.Easy],
    };
  }, []);

  // Format interval for display
  const formatInterval = useCallback((days: number): string => {
    if (days < 1) {
      const minutes = Math.round(days * 24 * 60);
      if (minutes < 60) return `${minutes}m`;
      return `${Math.round(minutes / 60)}h`;
    }
    if (days < 30) return `${Math.round(days)}d`;
    if (days < 365) return `${Math.round(days / 30)}mo`;
    return `${(days / 365).toFixed(1)}y`;
  }, []);

  // Create a new flashcard
  const createFlashcard = useMutation({
    mutationFn: async (data: {
      word: string;
      phrase?: string;
      translation: string;
      example_sentence?: string;
      lesson_id?: string;
    }) => {
      if (!user?.id) throw new Error('Not authenticated');

      const emptyCard = createEmptyCard();
      
      const { error } = await supabase
        .from('flashcards')
        .insert({
          user_id: user.id,
          ...data,
          ...fsrsToDBCard(emptyCard),
        });

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcards', user?.id] });
      toast.success('Flashcard created');
    },
    onError: (error) => {
      console.error('Create error:', error);
      toast.error('Failed to create flashcard');
    },
  });

  // Delete a flashcard
  const deleteFlashcard = useMutation({
    mutationFn: async (flashcardId: string) => {
      const { error } = await supabase
        .from('flashcards')
        .delete()
        .eq('id', flashcardId);

      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['flashcards', user?.id] });
      toast.success('Flashcard deleted');
    },
  });

  return {
    flashcards: flashcards ?? [],
    isLoading,
    error,
    getDueCards,
    getCardsByState,
    reviewCard: reviewMutation.mutate,
    isReviewing: reviewMutation.isPending,
    getSchedulingInfo,
    formatInterval,
    createFlashcard: createFlashcard.mutate,
    isCreating: createFlashcard.isPending,
    deleteFlashcard: deleteFlashcard.mutate,
    isDeleting: deleteFlashcard.isPending,
    Rating,
    State,
  };
}
