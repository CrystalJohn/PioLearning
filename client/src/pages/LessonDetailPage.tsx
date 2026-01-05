import { useState, useRef, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Play, Pause, User, Check, ChevronRight, Mic, Trophy, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { AudioPlayer } from '@/components/audio/AudioPlayer';
import { GenerateFlashcardsButton } from '@/components/flashcards/GenerateFlashcardsButton';
import { PronunciationScorer } from '@/components/pronunciation/PronunciationScorer';
import { RatingInteraction } from '@/components/ui/emoji-rating';
import { cn } from '@/lib/utils';
import { mockLessons, languageConfig, levelConfig } from '@/lib/data';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function LessonDetailPage() {
  const { lessonId } = useParams();
  const [currentLineIndex, setCurrentLineIndex] = useState<number | null>(null);
  const [completedLines, setCompletedLines] = useState<Set<string>>(new Set());
  const [practicingLine, setPracticingLine] = useState<string | null>(null);
  const [showRating, setShowRating] = useState(false);
  const [hasRated, setHasRated] = useState(false);
  const [isPlayingAll, setIsPlayingAll] = useState(false);
  const [playingLineIndex, setPlayingLineIndex] = useState<number | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const lesson = mockLessons.find((l) => l.id === lessonId);

  if (!lesson) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-semibold text-foreground mb-2">Lesson not found</h2>
        <Link to="/lessons">
          <Button variant="outline">Back to Lessons</Button>
        </Link>
      </div>
    );
  }

  const langConfig = languageConfig[lesson.language];
  const levelConf = levelConfig[lesson.level];

  const handleLineComplete = (lineId: string) => {
    const newCompleted = new Set([...completedLines, lineId]);
    setCompletedLines(newCompleted);
    
    // Show rating dialog when lesson is complete
    if (newCompleted.size === lesson.lines.length && !hasRated) {
      setTimeout(() => setShowRating(true), 500);
    }
  };

  const handleRating = (rating: number) => {
    setHasRated(true);
    toast.success(`Thanks for your feedback! You rated this lesson ${rating}/5`);
    setTimeout(() => setShowRating(false), 1000);
  };

  const playLine = useCallback((index: number) => {
    if (!lesson || index >= lesson.lines.length) {
      setIsPlayingAll(false);
      setPlayingLineIndex(null);
      return;
    }

    const line = lesson.lines[index];
    setPlayingLineIndex(index);
    setCurrentLineIndex(index);

    if (line.audioUrl) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      
      audioRef.current = new Audio(line.audioUrl);
      audioRef.current.onended = () => {
        handleLineComplete(line.id);
        // Play next line after a short delay
        setTimeout(() => {
          playLine(index + 1);
        }, 800);
      };
      audioRef.current.onerror = () => {
        // Skip to next on error
        setTimeout(() => playLine(index + 1), 500);
      };
      audioRef.current.play().catch(() => {
        // If autoplay fails, continue to next
        setTimeout(() => playLine(index + 1), 1000);
      });
    } else {
      // No audio, just highlight and move to next
      handleLineComplete(line.id);
      setTimeout(() => playLine(index + 1), 1500);
    }
  }, [lesson]);

  const handlePlayAll = () => {
    if (isPlayingAll) {
      // Stop playing
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      setIsPlayingAll(false);
      setPlayingLineIndex(null);
    } else {
      // Start playing from beginning
      setIsPlayingAll(true);
      playLine(0);
    }
  };

  const progress = Math.round((completedLines.size / lesson.lines.length) * 100);
  const isComplete = completedLines.size === lesson.lines.length;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-6xl mx-auto px-4 lg:px-8"
    >
      {/* Back Button */}
      <motion.div variants={itemVariants} className="mb-8">
        <Link
          to="/lessons"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors text-base"
        >
          <ArrowLeft className="w-5 h-5" />
          Back to Lessons
        </Link>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Sidebar - Lesson Info */}
        <motion.div variants={itemVariants} className="lg:col-span-1">
          <div className="lg:sticky lg:top-24 space-y-6">
            <div className="glass-intense p-6 lg:p-8">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 lg:w-20 lg:h-20 rounded-2xl glass flex items-center justify-center text-4xl lg:text-5xl">
                  {langConfig.flag}
                </div>
                <div className="flex-1">
                  <h1 className="text-xl lg:text-2xl font-bold text-foreground mb-1">{lesson.title}</h1>
                  <p className="text-muted-foreground text-sm">{lesson.description}</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 mb-6">
                <Badge variant="level" className="text-sm">{lesson.level} - {levelConf.name}</Badge>
                <Badge variant="secondary" className="text-sm">{lesson.topic}</Badge>
                <Badge variant="primary" className="text-sm">{langConfig.name}</Badge>
              </div>

              <div className="mb-6">
                <div className="flex items-center justify-between text-sm mb-2">
                  <span className="text-muted-foreground">Progress</span>
                  <span className="font-semibold text-foreground">{progress}%</span>
                </div>
                <Progress value={progress} />
              </div>

              <div className="flex flex-col gap-3">
                <Button 
                  variant="accent" 
                  className="w-full gap-2 h-12 text-base"
                  onClick={handlePlayAll}
                >
                  {isPlayingAll ? (
                    <>
                      <Pause className="w-5 h-5" />
                      Stop
                    </>
                  ) : (
                    <>
                      <Play className="w-5 h-5" />
                      Play All
                    </>
                  )}
                </Button>
                
                <Button 
                  variant="success" 
                  className="w-full gap-2 h-12 text-base"
                  onClick={() => {
                    // Mark all lines as complete
                    const allLineIds = new Set(lesson.lines.map(l => l.id));
                    setCompletedLines(allLineIds);
                    toast.success('Lesson completed! Great job!');
                  }}
                  disabled={isComplete}
                >
                  <Check className="w-5 h-5" />
                  {isComplete ? 'Completed' : 'Done'}
                </Button>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="hidden lg:flex flex-col gap-3">
              <GenerateFlashcardsButton
                lessonId={lesson.id}
                lessonTitle={lesson.title}
                lessonContent={lesson.lines.map(l => `${l.speaker}: ${l.text} (${l.translation})`).join('\n')}
                targetLanguage={langConfig.name}
                onGenerated={(count) => toast.success(`Generated ${count} flashcards`)}
              />
              <Link to="/practice">
                <Button variant="outline" className="w-full justify-start gap-3 h-12 glass-card border-border/40">
                  Practice This Scenario
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </Button>
              </Link>
              <Link to="/flashcards">
                <Button variant="ghost" className="w-full justify-start gap-3 h-12 glass border-border/30">
                  View Flashcards
                  <ChevronRight className="w-4 h-4 ml-auto" />
                </Button>
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Main Content - Dialogue Lines */}
        <motion.div variants={itemVariants} className="lg:col-span-2 space-y-4">
          <h2 className="text-xl lg:text-2xl font-bold text-foreground mb-6">Dialogue</h2>
          
          {lesson.lines.map((line, index) => {
            const isYou = line.speaker === 'You';
            const isCompleted = completedLines.has(line.id);
            const isActive = currentLineIndex === index;
            const isCurrentlyPlaying = playingLineIndex === index;

            return (
              <motion.div
                key={line.id}
                variants={itemVariants}
                className={cn(
                  'relative',
                  isYou ? 'ml-8 lg:ml-16' : 'mr-8 lg:mr-16'
                )}
              >
                <div
                  className={cn(
                    'transition-all p-5 lg:p-6',
                    isActive || isCurrentlyPlaying
                      ? 'glass-intense border-primary/50 shadow-glow' 
                      : 'glass-card',
                    isCompleted && !isCurrentlyPlaying && 'opacity-70',
                    isCurrentlyPlaying && 'ring-2 ring-primary/50 animate-pulse'
                  )}
                >
                  <div className="flex items-start gap-4">
                    {/* Speaker Avatar */}
                    <div
                      className={cn(
                        'w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0',
                        isYou ? 'gradient-primary' : 'glass'
                      )}
                      >
                        {isYou ? (
                          <span className="text-primary-foreground font-medium text-sm">You</span>
                        ) : (
                          <User className="w-5 h-5 text-muted-foreground" />
                        )}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-semibold text-foreground">{line.speaker}</span>
                          {isCompleted && (
                            <Check className="w-4 h-4 text-success" />
                          )}
                        </div>

                        {/* Target Language Text */}
                        <p className={cn('text-lg lg:text-xl font-medium text-foreground mb-2', langConfig.fontClass)}>
                          {line.text}
                        </p>

                        {/* Translation */}
                        <p className="text-sm lg:text-base text-muted-foreground">{line.translation}</p>
                      </div>

                      {/* Audio Controls */}
                      <div className="flex-shrink-0">
                        <AudioPlayer
                          audioUrl={line.audioUrl}
                          text={line.text}
                          compact
                        />
                      </div>
                    </div>

                  {/* Action buttons when active */}
                  {isActive && !practicingLine && (
                    <div className="mt-4 pt-4 border-t border-border/30 flex items-center gap-3">
                      <Button
                        size="default"
                        variant="success"
                        onClick={() => handleLineComplete(line.id)}
                        className="gap-2"
                      >
                        <Check className="w-4 h-4" />
                        Mark Complete
                      </Button>
                      <Button 
                        size="default" 
                        variant="outline" 
                        className="glass gap-2"
                        onClick={() => setPracticingLine(line.id)}
                      >
                        <Mic className="w-4 h-4" />
                        Practice Speaking
                      </Button>
                    </div>
                  )}

                  {/* Pronunciation Practice */}
                  {practicingLine === line.id && (
                    <div className="mt-4 pt-4 border-t border-border/30">
                      <PronunciationScorer
                        targetText={line.text}
                        targetLanguage={langConfig.name}
                        onComplete={(score) => {
                          if (score >= 70) {
                            handleLineComplete(line.id);
                          }
                        }}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        className="mt-2"
                        onClick={() => setPracticingLine(null)}
                      >
                        Close Practice
                      </Button>
                    </div>
                  )}
                </div>

                {/* Click to activate */}
                <button
                  className="absolute inset-0 w-full h-full"
                  onClick={() => setCurrentLineIndex(isActive ? null : index)}
                />
              </motion.div>
            );
          })}

          {/* Lesson Complete Section */}
          <AnimatePresence>
            {isComplete && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="mt-8"
              >
                <div className="glass-intense p-8 text-center">
                  <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-gradient-to-br from-primary to-primary/60 flex items-center justify-center">
                    <Trophy className="w-10 h-10 text-primary-foreground" />
                  </div>
                  <h3 className="text-2xl font-bold text-foreground mb-2">
                    Lesson Complete!
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    You've completed all {lesson.lines.length} dialogue lines. Great job!
                  </p>
                  
                  {!hasRated ? (
                    <div className="py-4">
                      <p className="text-sm font-medium text-muted-foreground mb-4">
                        How was this lesson?
                      </p>
                      <RatingInteraction onChange={handleRating} />
                    </div>
                  ) : (
                    <div className="flex items-center justify-center gap-2 text-primary">
                      <Sparkles className="w-5 h-5" />
                      <span className="font-medium">Thanks for your feedback!</span>
                    </div>
                  )}
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-center mt-8">
                    <Link to="/lessons">
                      <Button variant="outline" className="w-full sm:w-auto gap-2">
                        <ArrowLeft className="w-4 h-4" />
                        Back to Lessons
                      </Button>
                    </Link>
                    <Link to="/practice">
                      <Button className="w-full sm:w-auto gap-2">
                        Practice More
                        <ChevronRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Actions */}
          <motion.div variants={itemVariants} className="lg:hidden mt-8 flex flex-col gap-3">
            <Link to="/practice">
              <Button variant="outline" className="w-full justify-center gap-2 h-12">
                Practice This Scenario
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/flashcards">
              <Button variant="ghost" className="w-full justify-center gap-2 h-12">
                View Flashcards
                <ChevronRight className="w-4 h-4" />
              </Button>
            </Link>
          </motion.div>
        </motion.div>
      </div>
    </motion.div>
  );
}
