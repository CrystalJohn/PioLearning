import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowRight, 
  Languages, 
  Mic, 
  Brain, 
  MessageSquare, 
  Sparkles,
  BookOpen,
  Target,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const features = [
  {
    id: 'multilingual',
    icon: Languages,
    title: 'Học đa ngôn ngữ',
    subtitle: 'Một nền tảng, nhiều ngôn ngữ',
    description: 'Học tiếng Nhật, Hàn, Trung và Anh trên cùng một nền tảng. Chuyển đổi linh hoạt giữa các ngôn ngữ và theo dõi tiến trình riêng cho từng ngôn ngữ.',
    gradient: 'from-blue-500 to-cyan-500',
    flags: ['🇯🇵', '🇰🇷', '🇨🇳', '🇬🇧'],
  },
  {
    id: 'pronunciation',
    icon: Mic,
    title: 'Luyện phát âm AI',
    subtitle: 'Phản hồi tức thì',
    description: 'Ghi âm giọng nói của bạn và nhận đánh giá chi tiết từ AI. Cải thiện phát âm với feedback theo thời gian thực về ngữ điệu, nhịp điệu và độ chính xác.',
    gradient: 'from-purple-500 to-pink-500',
  },
  {
    id: 'flashcards',
    icon: Brain,
    title: 'Flashcards thông minh',
    subtitle: 'Thuật toán FSRS',
    description: 'Hệ thống lặp lại cách quãng thông minh tự động lên lịch ôn tập dựa trên trí nhớ của bạn. Học ít hơn, nhớ lâu hơn.',
    gradient: 'from-amber-500 to-orange-500',
  },
  {
    id: 'practice',
    icon: MessageSquare,
    title: 'Thực hành hội thoại',
    subtitle: 'Chat với AI',
    description: 'Luyện tập giao tiếp với AI trong các tình huống thực tế như đặt món ăn, hỏi đường, phỏng vấn xin việc và nhiều hơn nữa.',
    gradient: 'from-emerald-500 to-teal-500',
  },
];

export default function WelcomePage() {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  
  const currentFeature = features[currentIndex];
  const isLastFeature = currentIndex === features.length - 1;

  const handleNext = () => {
    if (isLastFeature) {
      navigate('/dashboard');
    } else {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handleSkip = () => {
    navigate('/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col gradient-hero">
      {/* Header */}
      <header className="flex items-center justify-between p-6">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 gradient-primary rounded-xl flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-lg">L</span>
          </div>
          <span className="font-bold text-xl text-foreground">Lingua</span>
        </div>
        <Button variant="ghost" onClick={handleSkip} className="text-muted-foreground">
          Bỏ qua
        </Button>
      </header>

      {/* Progress dots */}
      <div className="flex justify-center gap-2 py-4">
        {features.map((_, index) => (
          <button
            key={index}
            onClick={() => setCurrentIndex(index)}
            className={cn(
              'w-2 h-2 rounded-full transition-all duration-300',
              index === currentIndex 
                ? 'w-8 bg-primary' 
                : index < currentIndex 
                  ? 'bg-primary/50' 
                  : 'bg-muted-foreground/30'
            )}
          />
        ))}
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center px-6 py-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentFeature.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4 }}
            className="max-w-2xl w-full text-center"
          >
            {/* Icon */}
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.1, type: 'spring', stiffness: 200 }}
              className="relative mx-auto mb-8"
            >
              <div className={cn(
                'w-28 h-28 lg:w-32 lg:h-32 rounded-3xl bg-gradient-to-br flex items-center justify-center mx-auto shadow-2xl',
                currentFeature.gradient
              )}>
                <currentFeature.icon className="w-14 h-14 lg:w-16 lg:h-16 text-white" />
              </div>
              
              {/* Floating elements for multilingual */}
              {currentFeature.flags && (
                <div className="absolute inset-0">
                  {currentFeature.flags.map((flag, i) => (
                    <motion.span
                      key={flag}
                      initial={{ opacity: 0, scale: 0 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.3 + i * 0.1 }}
                      className="absolute text-3xl"
                      style={{
                        top: `${20 + Math.sin(i * 1.5) * 30}%`,
                        left: `${i * 25 + 5}%`,
                      }}
                    >
                      {flag}
                    </motion.span>
                  ))}
                </div>
              )}
              
              {/* Sparkle effect */}
              <motion.div
                animate={{ 
                  rotate: 360,
                  scale: [1, 1.1, 1],
                }}
                transition={{ 
                  rotate: { duration: 20, repeat: Infinity, ease: 'linear' },
                  scale: { duration: 2, repeat: Infinity },
                }}
                className="absolute -top-4 -right-4"
              >
                <Sparkles className="w-8 h-8 text-primary/60" />
              </motion.div>
            </motion.div>

            {/* Text content */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <span className="text-sm font-medium text-primary uppercase tracking-wider">
                {currentFeature.subtitle}
              </span>
              <h1 className="text-3xl lg:text-4xl font-bold text-foreground mt-2 mb-4">
                {currentFeature.title}
              </h1>
              <p className="text-muted-foreground text-lg leading-relaxed max-w-lg mx-auto">
                {currentFeature.description}
              </p>
            </motion.div>

            {/* Feature highlights */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="flex justify-center gap-6 mt-8"
            >
              {currentIndex === 0 && (
                <>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BookOpen className="w-4 h-4 text-primary" />
                    <span>Bài học tương tác</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Target className="w-4 h-4 text-primary" />
                    <span>Mục tiêu cá nhân</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Zap className="w-4 h-4 text-primary" />
                    <span>Streak hàng ngày</span>
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Footer navigation */}
      <div className="p-6 flex justify-center">
        <Button 
          size="lg" 
          onClick={handleNext}
          className="gap-2 h-14 px-10 text-base font-semibold rounded-2xl"
        >
          {isLastFeature ? 'Bắt đầu học' : 'Tiếp tục'}
          <ArrowRight className="w-5 h-5" />
        </Button>
      </div>
    </div>
  );
}
