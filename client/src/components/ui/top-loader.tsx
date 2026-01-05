import { motion } from 'framer-motion';

interface TopLoaderProps {
  isLoading: boolean;
}

export function TopLoader({ isLoading }: TopLoaderProps) {
  if (!isLoading) return null;

  return (
    <div className="fixed top-0 left-0 right-0 z-[100] h-1 bg-muted overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-primary via-primary/80 to-primary"
        initial={{ x: '-100%' }}
        animate={{ x: '100%' }}
        transition={{
          repeat: Infinity,
          duration: 1.2,
          ease: 'easeInOut',
        }}
        style={{ width: '40%' }}
      />
    </div>
  );
}
