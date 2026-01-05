import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useUser } from "@/contexts/UserContext";
import { toast } from "sonner";

interface GenerateFlashcardsButtonProps {
  lessonId: string;
  lessonTitle: string;
  lessonContent: string;
  targetLanguage?: string;
  onGenerated?: (count: number) => void;
}

interface GeneratedFlashcard {
  word: string;
  translation: string;
  phrase?: string;
  example_sentence?: string;
}

export const GenerateFlashcardsButton = ({
  lessonId,
  lessonTitle,
  lessonContent,
  targetLanguage,
  onGenerated,
}: GenerateFlashcardsButtonProps) => {
  const { user } = useUser();
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async () => {
    if (!user) {
      toast.error("Please login to generate flashcards");
      return;
    }

    if (!lessonContent.trim()) {
      toast.error("No lesson content available");
      return;
    }

    setIsGenerating(true);
    
    try {
      // Call edge function to generate flashcards
      const { data, error } = await supabase.functions.invoke("generate-flashcards", {
        body: { 
          lessonTitle, 
          lessonContent: lessonContent.substring(0, 5000), // Limit content size
          targetLanguage 
        },
      });

      if (error) {
        throw error;
      }

      if (!data?.flashcards || data.flashcards.length === 0) {
        toast.info("No flashcards could be generated from this lesson");
        return;
      }

      // Insert flashcards into database
      // Check if lessonId is a valid UUID format (mock lessons use simple ids like "1", "2")
      const isValidUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(lessonId);
      
      const flashcardsToInsert = data.flashcards.map((fc: GeneratedFlashcard) => ({
        user_id: user.id,
        lesson_id: isValidUUID ? lessonId : null, // Only use lessonId if it's a valid UUID
        word: fc.word,
        translation: fc.translation,
        phrase: fc.phrase || null,
        example_sentence: fc.example_sentence || null,
      }));

      const { error: insertError } = await supabase
        .from("flashcards")
        .insert(flashcardsToInsert);

      if (insertError) {
        throw insertError;
      }

      toast.success(`Created ${data.flashcards.length} flashcards!`);
      onGenerated?.(data.flashcards.length);
    } catch (error: any) {
      console.error("Error generating flashcards:", error);
      
      if (error.message?.includes("Rate limit")) {
        toast.error("Too many requests. Please wait a moment.");
      } else if (error.message?.includes("credits")) {
        toast.error("AI credits exhausted. Please add credits.");
      } else {
        toast.error("Failed to generate flashcards");
      }
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <Button
      onClick={handleGenerate}
      disabled={isGenerating || !lessonContent}
      variant="outline"
      className="gap-2"
    >
      {isGenerating ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          Generating...
        </>
      ) : (
        <>
          <Sparkles className="h-4 w-4" />
          Generate Flashcards
        </>
      )}
    </Button>
  );
};
