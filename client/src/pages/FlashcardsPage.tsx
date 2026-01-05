import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  RotateCcw, Volume2, ChevronLeft, ChevronRight, Shuffle, 
  Plus, Clock, Brain, Flame, BookOpen, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AudioPlayer } from '@/components/audio/AudioPlayer';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { useFSRS, type DBFlashcard } from '@/hooks/useFSRS';
import { Rating, State } from 'ts-fsrs';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

// Rating button config
const ratingConfig = {
  [Rating.Again]: { 
    label: 'Again', 
    color: 'bg-destructive hover:bg-destructive/90 text-destructive-foreground',
    description: 'Forgot completely'
  },
  [Rating.Hard]: { 
    label: 'Hard', 
    color: 'bg-orange-500 hover:bg-orange-600 text-white',
    description: 'Difficult to recall'
  },
  [Rating.Good]: { 
    label: 'Good', 
    color: 'bg-primary hover:bg-primary/90 text-primary-foreground',
    description: 'Recalled with effort'
  },
  [Rating.Easy]: { 
    label: 'Easy', 
    color: 'bg-success hover:bg-success/90 text-white',
    description: 'Instantly recalled'
  },
};

export default function FlashcardsPage() {
  const {
    flashcards,
    isLoading,
    getDueCards,
    reviewCard,
    isReviewing,
    getSchedulingInfo,
    formatInterval,
    State: FSRSState,
  } = useFSRS();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showAllCards, setShowAllCards] = useState(false);

  // Get cards to review
  const dueCards = useMemo(() => getDueCards(), [getDueCards]);
  const cardsToShow = showAllCards ? flashcards : dueCards;
  const currentCard = cardsToShow[currentIndex];

  // Get scheduling info for current card
  const schedulingInfo = useMemo(() => {
    if (!currentCard) return null;
    return getSchedulingInfo(currentCard);
  }, [currentCard, getSchedulingInfo]);

  // Stats
  const stats = useMemo(() => {
    const newCards = flashcards.filter(c => c.state === State.New).length;
    const learning = flashcards.filter(c => c.state === State.Learning || c.state === State.Relearning).length;
    const review = flashcards.filter(c => c.state === State.Review).length;
    return { newCards, learning, review, total: flashcards.length, due: dueCards.length };
  }, [flashcards, dueCards]);

  const handleRate = (rating: Rating) => {
    if (!currentCard) return;
    
    reviewCard({ flashcard: currentCard, rating }, {
      onSuccess: () => {
        setIsFlipped(false);
        // Move to next card after a short delay
        setTimeout(() => {
          if (currentIndex >= cardsToShow.length - 1) {
            setCurrentIndex(0);
          }
        }, 200);
      }
    });
  };

  const handleNext = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev + 1) % cardsToShow.length);
    }, 150);
  };

  const handlePrev = () => {
    setIsFlipped(false);
    setTimeout(() => {
      setCurrentIndex((prev) => (prev - 1 + cardsToShow.length) % cardsToShow.length);
    }, 150);
  };

  const handleShuffle = () => {
    setCurrentIndex(Math.floor(Math.random() * cardsToShow.length));
    setIsFlipped(false);
  };

  const getStateLabel = (state: number) => {
    switch (state) {
      case State.New: return { label: 'New', variant: 'secondary' as const };
      case State.Learning: return { label: 'Learning', variant: 'default' as const };
      case State.Review: return { label: 'Review', variant: 'success' as const };
      case State.Relearning: return { label: 'Relearning', variant: 'destructive' as const };
      default: return { label: 'Unknown', variant: 'outline' as const };
    }
  };

  if (isLoading) {
    return (
      <div className="max-w-5xl mx-auto px-4 lg:px-8">
        <Skeleton className="h-12 w-48 mb-8" />
        <div className="grid lg:grid-cols-3 gap-8">
          <Skeleton className="h-64" />
          <Skeleton className="lg:col-span-2 h-96" />
        </div>
      </div>
    );
  }

  if (flashcards.length === 0) {
    return (
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-2xl mx-auto px-4 text-center py-20"
      >
        <motion.div variants={itemVariants}>
          <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
            <BookOpen className="w-10 h-10 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">No flashcards yet</h2>
          <p className="text-muted-foreground mb-8">
            Complete lessons to automatically generate flashcards, or create your own custom cards.
          </p>
          <Button size="lg" className="gap-2">
            <Plus className="w-5 h-5" />
            Create Flashcard
          </Button>
        </motion.div>
      </motion.div>
    );
  }

  if (dueCards.length === 0 && !showAllCards) {
    return (
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="max-w-2xl mx-auto px-4 text-center py-20"
      >
        <motion.div variants={itemVariants}>
          <div className="w-20 h-20 rounded-full bg-success/10 flex items-center justify-center mx-auto mb-6">
            <Sparkles className="w-10 h-10 text-success" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-3">All caught up!</h2>
          <p className="text-muted-foreground mb-8">
            No cards due for review. Come back later or browse all your cards.
          </p>
          <div className="flex gap-4 justify-center">
            <Button variant="outline" size="lg" onClick={() => setShowAllCards(true)}>
              Browse All Cards
            </Button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-5xl mx-auto px-4 lg:px-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl lg:text-4xl font-bold text-foreground">Flashcards</h1>
          <p className="text-muted-foreground text-base lg:text-lg mt-1">
            {showAllCards ? `Browsing all cards` : `${dueCards.length} cards due for review`}
          </p>
        </div>

        <div className="flex items-center gap-3">
          {showAllCards && (
            <Button variant="outline" size="default" onClick={() => { setShowAllCards(false); setCurrentIndex(0); }} className="gap-2 h-11">
              <Clock className="w-4 h-4" />
              Due Only
            </Button>
          )}
          <Button variant="outline" size="default" onClick={handleShuffle} className="gap-2 h-11">
            <Shuffle className="w-4 h-4" />
            Shuffle
          </Button>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Progress Sidebar */}
        <motion.div variants={itemVariants} className="lg:col-span-1 order-2 lg:order-1">
          <div className="lg:sticky lg:top-24 space-y-6">
            {/* Stats Card */}
            <Card className="bg-gradient-to-br from-card to-muted/30">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg text-foreground mb-4 flex items-center gap-2">
                  <Brain className="w-5 h-5 text-primary" />
                  FSRS Stats
                </h3>
                
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 rounded-xl bg-secondary/50">
                    <p className="text-2xl font-bold text-secondary-foreground">{stats.due}</p>
                    <p className="text-xs text-muted-foreground">Due Now</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-primary/10">
                    <p className="text-2xl font-bold text-primary">{stats.newCards}</p>
                    <p className="text-xs text-muted-foreground">New</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-orange-500/10">
                    <p className="text-2xl font-bold text-orange-500">{stats.learning}</p>
                    <p className="text-xs text-muted-foreground">Learning</p>
                  </div>
                  <div className="text-center p-3 rounded-xl bg-success/10">
                    <p className="text-2xl font-bold text-success">{stats.review}</p>
                    <p className="text-xs text-muted-foreground">Review</p>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-muted-foreground">Progress</span>
                    <span className="font-medium">{currentIndex + 1} / {cardsToShow.length}</span>
                  </div>
                  <Progress value={((currentIndex + 1) / cardsToShow.length) * 100} className="h-2" />
                </div>
              </CardContent>
            </Card>

            {/* Current Card Info */}
            {currentCard && (
              <Card>
                <CardContent className="p-6">
                  <h4 className="text-sm font-medium text-muted-foreground mb-3">Card Info</h4>
                  <div className="space-y-3 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">State</span>
                      <Badge variant={getStateLabel(currentCard.state).variant}>
                        {getStateLabel(currentCard.state).label}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Reviews</span>
                      <span className="font-medium">{currentCard.reps}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Lapses</span>
                      <span className="font-medium">{currentCard.lapses}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Stability</span>
                      <span className="font-medium">{currentCard.stability.toFixed(1)}d</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Difficulty</span>
                      <span className="font-medium">{(currentCard.difficulty * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </motion.div>

        {/* Flashcard Area */}
        <motion.div variants={itemVariants} className="lg:col-span-2 order-1 lg:order-2">
          {currentCard && (
            <>
              {/* Flashcard */}
              <div
                className="relative h-80 lg:h-[400px] cursor-pointer perspective-1000 mb-6"
                onClick={() => setIsFlipped(!isFlipped)}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${currentCard.id}-${isFlipped ? 'back' : 'front'}`}
                    initial={{ rotateY: isFlipped ? -90 : 90, opacity: 0 }}
                    animate={{ rotateY: 0, opacity: 1 }}
                    exit={{ rotateY: isFlipped ? 90 : -90, opacity: 0 }}
                    transition={{ duration: 0.3 }}
                    className="absolute inset-0"
                  >
                    <Card
                      variant="elevated"
                      className="h-full flex flex-col items-center justify-center p-8 lg:p-12 text-center"
                    >
                      <CardContent className="p-0">
                        {!isFlipped ? (
                          <>
                            {/* Front - Word */}
                            <p className="text-4xl lg:text-5xl font-bold text-foreground mb-4">
                              {currentCard.word}
                            </p>
                            {currentCard.phrase && (
                              <p className="text-xl lg:text-2xl text-muted-foreground mb-8">
                                {currentCard.phrase}
                              </p>
                            )}
                            <AudioPlayer text={currentCard.word} compact />
                            <p className="text-sm text-muted-foreground mt-8">
                              Tap to reveal answer
                            </p>
                          </>
                        ) : (
                          <>
                            {/* Back - Translation */}
                            <p className="text-2xl lg:text-3xl font-bold text-foreground mb-6">
                              {currentCard.translation}
                            </p>
                            {currentCard.example_sentence && (
                              <div className="bg-muted rounded-xl p-5 mb-6 max-w-md">
                                <p className="text-sm text-muted-foreground mb-2">Example:</p>
                                <p className="font-medium text-foreground text-base">
                                  {currentCard.example_sentence}
                                </p>
                              </div>
                            )}
                            <Badge variant={getStateLabel(currentCard.state).variant}>
                              {getStateLabel(currentCard.state).label}
                            </Badge>
                          </>
                        )}
                      </CardContent>
                    </Card>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Rating Buttons - Show when flipped */}
              {isFlipped && schedulingInfo && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="grid grid-cols-4 gap-3 mb-6"
                >
                  {([Rating.Again, Rating.Hard, Rating.Good, Rating.Easy] as Rating[]).map((rating) => {
                    const config = ratingConfig[rating];
                    const schedule = schedulingInfo[rating];
                    const interval = schedule ? formatInterval(schedule.card.scheduled_days) : '';
                    
                    return (
                      <Button
                        key={rating}
                        onClick={(e) => { e.stopPropagation(); handleRate(rating); }}
                        disabled={isReviewing}
                        className={cn('flex flex-col h-auto py-3 px-2', config.color)}
                      >
                        <span className="font-semibold text-sm">{config.label}</span>
                        <span className="text-xs opacity-80 mt-1">{interval}</span>
                      </Button>
                    );
                  })}
                </motion.div>
              )}

              {/* Navigation */}
              <div className="flex items-center justify-center gap-4">
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handlePrev}
                  className="w-14 h-14 rounded-full"
                  disabled={cardsToShow.length <= 1}
                >
                  <ChevronLeft className="w-7 h-7" />
                </Button>

                <div className="text-center min-w-[100px]">
                  <span className="text-sm text-muted-foreground">
                    {currentIndex + 1} / {cardsToShow.length}
                  </span>
                </div>

                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleNext}
                  className="w-14 h-14 rounded-full"
                  disabled={cardsToShow.length <= 1}
                >
                  <ChevronRight className="w-7 h-7" />
                </Button>
              </div>
            </>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
