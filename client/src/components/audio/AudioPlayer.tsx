import { useRef, useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Gauge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface AudioPlayerProps {
  audioUrl?: string;
  text?: string; // For TTS fallback
  className?: string;
  compact?: boolean;
}

export function AudioPlayer({ audioUrl, text, className, compact = false }: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (audioUrl) {
      audioRef.current = new Audio(audioUrl);
      audioRef.current.playbackRate = playbackRate;
      
      audioRef.current.onended = () => setIsPlaying(false);
      audioRef.current.onloadstart = () => setIsLoading(true);
      audioRef.current.oncanplay = () => setIsLoading(false);
    }

    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
    };
  }, [audioUrl]);

  const handlePlayPause = async () => {
    if (!audioRef.current && !text) return;

    if (isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    } else {
      // If no audio URL but has text, we could use TTS here
      if (!audioUrl && text) {
        // Placeholder for ElevenLabs TTS integration
        console.log('TTS would generate audio for:', text);
        return;
      }
      
      await audioRef.current?.play();
      setIsPlaying(true);
    }
  };

  const handleReplay = () => {
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play();
      setIsPlaying(true);
    }
  };

  const toggleSpeed = () => {
    const newRate = playbackRate === 1 ? 0.75 : 1;
    setPlaybackRate(newRate);
    if (audioRef.current) {
      audioRef.current.playbackRate = newRate;
    }
  };

  if (compact) {
    return (
      <Button
        variant="ghost"
        size="icon"
        onClick={handlePlayPause}
        disabled={!audioUrl && !text}
        className={cn('h-8 w-8', className)}
      >
        {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
      </Button>
    );
  }

  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button
        variant="ghost"
        size="icon"
        onClick={handlePlayPause}
        disabled={isLoading || (!audioUrl && !text)}
        className="h-9 w-9"
      >
        {isLoading ? (
          <div className="w-4 h-4 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        ) : isPlaying ? (
          <Pause className="w-4 h-4" />
        ) : (
          <Play className="w-4 h-4" />
        )}
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={handleReplay}
        disabled={!audioUrl}
        className="h-9 w-9"
      >
        <RotateCcw className="w-4 h-4" />
      </Button>

      <Button
        variant={playbackRate === 0.75 ? 'secondary' : 'ghost'}
        size="sm"
        onClick={toggleSpeed}
        className="h-9 px-3 gap-1.5"
      >
        <Gauge className="w-4 h-4" />
        <span className="text-xs">{playbackRate}x</span>
      </Button>
    </div>
  );
}
