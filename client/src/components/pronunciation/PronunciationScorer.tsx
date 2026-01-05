import { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { AIVoiceInput } from "@/components/ui/ai-voice-input";
import { Volume2, Loader2, RefreshCw, Check, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface WordAnalysis {
  expected: string;
  spoken: string;
  correct: boolean;
  hint?: string;
}

interface PronunciationResult {
  score: number;
  accuracy: string;
  feedback: string;
  wordAnalysis: WordAnalysis[];
  overallComment: string;
}

interface PronunciationScorerProps {
  targetText: string;
  targetLanguage?: string;
  onComplete?: (score: number) => void;
}

export const PronunciationScorer = ({
  targetText,
  targetLanguage = "Japanese",
  onComplete,
}: PronunciationScorerProps) => {
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [result, setResult] = useState<PronunciationResult | null>(null);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Check if speech recognition is available
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      
      // Set language based on target
      const langMap: Record<string, string> = {
        Japanese: "ja-JP",
        Korean: "ko-KR",
        Chinese: "zh-CN",
        Spanish: "es-ES",
        French: "fr-FR",
        German: "de-DE",
      };
      recognitionRef.current.lang = langMap[targetLanguage] || "en-US";

      recognitionRef.current.onresult = (event) => {
        const current = event.resultIndex;
        const transcriptText = event.results[current][0].transcript;
        setTranscript(transcriptText);
      };

      recognitionRef.current.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current.onerror = (event) => {
        console.error("Speech recognition error:", event.error);
        setIsRecording(false);
        if (event.error === "not-allowed") {
          toast.error("Microphone access denied. Please enable it in your browser settings.");
        }
      };
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [targetLanguage]);

  const startRecording = async () => {
    if (!recognitionRef.current) {
      toast.error("Speech recognition is not supported in your browser");
      return;
    }

    try {
      // Request microphone permission
      await navigator.mediaDevices.getUserMedia({ audio: true });
      
      setTranscript("");
      setResult(null);
      setIsRecording(true);
      recognitionRef.current.start();
    } catch (error) {
      console.error("Error starting recording:", error);
      toast.error("Could not access microphone");
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const scorePronounciation = async () => {
    if (!transcript.trim()) {
      toast.error("No speech detected. Please try again.");
      return;
    }

    setIsProcessing(true);
    try {
      const { data, error } = await supabase.functions.invoke("score-pronunciation", {
        body: {
          expectedText: targetText,
          spokenText: transcript,
          targetLanguage,
        },
      });

      if (error) throw error;

      setResult(data);
      onComplete?.(data.score);

      if (data.score >= 80) {
        toast.success("Excellent pronunciation!");
      } else if (data.score >= 60) {
        toast.info("Good effort! Keep practicing.");
      }
    } catch (error: unknown) {
      console.error("Error scoring pronunciation:", error);
      toast.error("Failed to score pronunciation");
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setTranscript("");
    setResult(null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-500";
    if (score >= 60) return "text-yellow-500";
    return "text-red-500";
  };

  const getScoreBg = (score: number) => {
    if (score >= 80) return "bg-green-500";
    if (score >= 60) return "bg-yellow-500";
    return "bg-red-500";
  };

  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Volume2 className="h-5 w-5" />
          Pronunciation Practice
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Target Text */}
        <div className="p-4 rounded-lg bg-primary/10 border border-primary/20">
          <p className="text-sm text-muted-foreground mb-1">Say this:</p>
          <p className="text-xl font-medium text-foreground">{targetText}</p>
        </div>

        {/* Recording Controls */}
        <AIVoiceInput
          isRecording={isRecording}
          onToggle={isRecording ? stopRecording : startRecording}
          onStart={() => console.log("Recording started")}
          onStop={(duration) => console.log(`Recording stopped after ${duration}s`)}
          visualizerBars={32}
        />

        {/* Transcript */}
        {transcript && (
          <div className="p-4 rounded-lg bg-muted/50 border">
            <p className="text-sm text-muted-foreground mb-1">You said:</p>
            <p className="text-lg text-foreground">{transcript}</p>
          </div>
        )}

        {/* Score Button */}
        {transcript && !result && (
          <Button
            onClick={scorePronounciation}
            disabled={isProcessing}
            className="w-full gap-2"
          >
            {isProcessing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Analyzing...
              </>
            ) : (
              "Get Score"
            )}
          </Button>
        )}

        {/* Results */}
        {result && (
          <div className="space-y-4 animate-in fade-in">
            {/* Score Display */}
            <div className="text-center">
              <div className={cn("text-5xl font-bold", getScoreColor(result.score))}>
                {result.score}
              </div>
              <p className="text-muted-foreground">out of 100</p>
              <Progress value={result.score} className="mt-2" />
            </div>

            {/* Feedback */}
            <div className="p-4 rounded-lg bg-muted/30">
              <p className="text-foreground">{result.feedback}</p>
              <p className="text-sm text-muted-foreground mt-1">{result.overallComment}</p>
            </div>

            {/* Word Analysis */}
            {result.wordAnalysis.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-muted-foreground">Word Analysis:</p>
                <div className="flex flex-wrap gap-2">
                  {result.wordAnalysis.map((word, index) => (
                    <Badge
                      key={index}
                      variant={word.correct ? "default" : "destructive"}
                      className="gap-1"
                    >
                      {word.correct ? (
                        <Check className="h-3 w-3" />
                      ) : (
                        <X className="h-3 w-3" />
                      )}
                      {word.expected}
                      {word.hint && (
                        <span className="text-xs opacity-75">({word.hint})</span>
                      )}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Try Again */}
            <Button variant="outline" onClick={reset} className="w-full gap-2">
              <RefreshCw className="h-4 w-4" />
              Try Again
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
