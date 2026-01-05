import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Sparkles, MessageCircle, BarChart3, BookOpen, Mic, Sun, Moon, Zap, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { HoverButton } from '@/components/ui/hover-button';
import DisplayCards from '@/components/ui/display-cards';
import { languageConfig } from '@/lib/data';
import { useTheme } from '@/contexts/ThemeContext';

const features = [
  {
    icon: MessageCircle,
    title: 'Real Conversations',
    description: 'Practice ordering at a café, asking for directions, or chatting with friends—in your target language.',
  },
  {
    icon: BookOpen,
    title: 'Structured Lessons',
    description: 'Follow curated paths from beginner to advanced with native audio and interactive exercises.',
  },
  {
    icon: BarChart3,
    title: 'Track Your Progress',
    description: 'See your streak, vocabulary count, and areas that need review with detailed analytics.',
  },
  {
    icon: Mic,
    title: 'Speak & Listen',
    description: 'Build confidence with pronunciation drills and listening exercises powered by AI.',
  },
  {
    icon: Zap,
    title: 'Instant Feedback',
    description: 'Get real-time corrections on grammar, vocabulary, and sentence structure as you practice.',
  },
  {
    icon: Globe,
    title: 'Multiple Languages',
    description: 'Learn Japanese, Chinese, Korean, English and more with native-quality content.',
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4 } },
};

export default function LandingPage() {
  const { theme, toggleTheme } = useTheme();

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 glass-panel border-b border-border/30">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 bg-primary rounded-xl flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">L</span>
            </div>
            <span className="font-semibold text-lg text-foreground tracking-tight">Lingua</span>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              className="h-10 w-10"
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            >
              {theme === 'dark' ? (
                <Sun className="h-5 w-5 text-muted-foreground" />
              ) : (
                <Moon className="h-5 w-5 text-muted-foreground" />
              )}
            </Button>
            <Link to="/auth?mode=login">
              <Button variant="ghost" size="default" className="text-sm font-medium">
                Log In
              </Button>
            </Link>
            <Link to="/auth?mode=signup">
              <Button size="default" className="text-sm font-medium px-6">
                Get Started
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 lg:pt-40 pb-20 lg:pb-28 px-6 lg:px-8 relative overflow-hidden">
        {/* Subtle radial gradient */}
        <div className="absolute inset-0 gradient-hero" />
        
        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate="visible"
          className="max-w-7xl mx-auto relative"
        >
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
            {/* Left: Text Content */}
            <div className="text-center lg:text-left">
              <motion.div variants={itemVariants} className="mb-6">
                <span className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium border border-primary/20">
                  <Sparkles className="w-4 h-4" />
                  AI-Powered Learning
                </span>
              </motion.div>

              <motion.h1
                variants={itemVariants}
                className="text-4xl md:text-5xl lg:text-6xl xl:text-7xl font-bold text-foreground mb-6 leading-[1.1] tracking-tight"
              >
                Learn languages through
                <br />
                <span className="text-primary">real conversations</span>
              </motion.h1>

              <motion.p
                variants={itemVariants}
                className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-xl mx-auto lg:mx-0 leading-relaxed"
              >
                Practice with AI in real-world scenarios. Get instant feedback 
                on grammar, vocabulary, and pronunciation.
              </motion.p>

              <motion.div variants={itemVariants} className="flex flex-wrap justify-center lg:justify-start gap-4 mb-12">
                <Link to="/auth?mode=signup">
                  <HoverButton className="text-base px-8 py-4">
                    Start Learning Free
                    <ArrowRight className="w-5 h-5 ml-2 inline-block" />
                  </HoverButton>
                </Link>
                <Link to="/auth?mode=login">
                  <Button variant="outline" size="lg" className="text-base px-8 py-4 h-auto">
                    I Have an Account
                  </Button>
                </Link>
              </motion.div>

              {/* Language Cards - Using DisplayCards */}
              <motion.div variants={itemVariants} className="flex justify-center lg:justify-start">
                <DisplayCards
                  cards={[
                    {
                      icon: <span className="text-lg">🇬🇧</span>,
                      title: "English",
                      description: "English",
                      date: "GB",
                      iconClassName: "bg-transparent",
                      titleClassName: "text-foreground",
                      className: "[grid-area:stack] hover:-translate-y-10 before:absolute before:w-[100%] before:outline-1 before:rounded-xl before:outline-border before:h-[100%] before:content-[''] before:bg-blend-overlay before:bg-background/50 grayscale-[100%] hover:before:opacity-0 before:transition-opacity before:duration-700 hover:grayscale-0 before:left-0 before:top-0",
                    },
                    {
                      icon: <span className="text-lg">🇯🇵</span>,
                      title: "Japanese",
                      description: "日本語",
                      date: "JP",
                      iconClassName: "bg-transparent",
                      titleClassName: "text-foreground",
                      className: "[grid-area:stack] translate-x-12 translate-y-10 hover:-translate-y-1 before:absolute before:w-[100%] before:outline-1 before:rounded-xl before:outline-border before:h-[100%] before:content-[''] before:bg-blend-overlay before:bg-background/50 grayscale-[100%] hover:before:opacity-0 before:transition-opacity before:duration-700 hover:grayscale-0 before:left-0 before:top-0",
                    },
                    {
                      icon: <span className="text-lg">🇨🇳</span>,
                      title: "Chinese",
                      description: "中文",
                      date: "CN",
                      iconClassName: "bg-transparent",
                      titleClassName: "text-foreground",
                      className: "[grid-area:stack] translate-x-24 translate-y-20 hover:translate-y-10 before:absolute before:w-[100%] before:outline-1 before:rounded-xl before:outline-border before:h-[100%] before:content-[''] before:bg-blend-overlay before:bg-background/50 grayscale-[100%] hover:before:opacity-0 before:transition-opacity before:duration-700 hover:grayscale-0 before:left-0 before:top-0",
                    },
                    {
                      icon: <span className="text-lg">🇰🇷</span>,
                      title: "Korean",
                      description: "한국어",
                      date: "KR",
                      iconClassName: "bg-transparent",
                      titleClassName: "text-foreground",
                      className: "[grid-area:stack] translate-x-36 translate-y-[7.5rem] hover:translate-y-[5rem]",
                    },
                  ]}
                />
              </motion.div>
            </div>

            {/* Right: Chat Demo */}
            <motion.div
              variants={itemVariants}
              className="hidden lg:block"
            >
              <div className="glass-card rounded-3xl p-8 shadow-lg">
                <div className="flex items-center gap-3 mb-6 pb-4 border-b border-border/30">
                  <div className="w-10 h-10 rounded-full bg-lang-japanese/20 flex items-center justify-center">
                    <span className="text-lg">🇯🇵</span>
                  </div>
                  <div>
                    <p className="font-medium text-foreground">Japanese Tutor</p>
                    <p className="text-xs text-muted-foreground">Online • Beginner level</p>
                  </div>
                </div>
                
                <div className="space-y-5">
                  {/* AI Message */}
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-lang-japanese/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm">🇯🇵</span>
                    </div>
                    <div className="glass-bubble px-5 py-4 max-w-[85%]">
                      <p className="text-base text-foreground font-japanese">こんにちは！今日はお元気ですか？</p>
                      <p className="text-sm text-muted-foreground mt-2">Hello! How are you today?</p>
                    </div>
                  </div>

                  {/* User Message */}
                  <div className="flex gap-3 justify-end">
                    <div className="bg-primary/10 border border-primary/20 rounded-2xl px-5 py-4 max-w-[85%]">
                      <p className="text-base text-foreground font-japanese">はい、元気です！ありがとう。</p>
                      <p className="text-sm text-muted-foreground mt-2">Yes, I'm fine! Thank you.</p>
                    </div>
                  </div>

                  {/* AI Message with feedback */}
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-lang-japanese/20 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm">🇯🇵</span>
                    </div>
                    <div className="glass-bubble px-5 py-4 max-w-[85%]">
                      <p className="text-sm text-primary font-medium mb-2">✓ Great response!</p>
                      <p className="text-base text-foreground font-japanese">いいですね！天気がいいから、散歩しましょうか？</p>
                      <p className="text-sm text-muted-foreground mt-2">Nice! Since the weather is good, shall we take a walk?</p>
                    </div>
                  </div>

                  {/* Typing indicator */}
                  <div className="flex gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <span className="text-sm">👤</span>
                    </div>
                    <div className="glass-bubble px-5 py-4">
                      <div className="flex gap-1.5">
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                        <div className="typing-dot" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* Mobile Chat Demo - Only visible on mobile/tablet */}
      <section className="lg:hidden py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-8"
          >
            <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-3 tracking-tight">
              Learn through conversation
            </h2>
            <p className="text-muted-foreground text-base">
              Practice real dialogues with AI tutors
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="glass-card rounded-2xl p-6"
          >
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-lang-japanese/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">🇯🇵</span>
                </div>
                <div className="glass-bubble px-4 py-3 max-w-[80%]">
                  <p className="text-sm text-foreground font-japanese">こんにちは！今日はお元気ですか？</p>
                  <p className="text-xs text-muted-foreground mt-1">Hello! How are you today?</p>
                </div>
              </div>

              <div className="flex gap-3 justify-end">
                <div className="bg-primary/10 border border-primary/20 rounded-2xl px-4 py-3 max-w-[80%]">
                  <p className="text-sm text-foreground font-japanese">はい、元気です！ありがとう。</p>
                  <p className="text-xs text-muted-foreground mt-1">Yes, I'm fine! Thank you.</p>
                </div>
              </div>

              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-full bg-lang-japanese/20 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm">🇯🇵</span>
                </div>
                <div className="glass-bubble px-4 py-3 max-w-[80%]">
                  <p className="text-xs text-primary font-medium mb-1">✓ Great response!</p>
                  <p className="text-sm text-foreground font-japanese">いいですね！</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 lg:py-32 px-6 lg:px-8 bg-muted/30">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Everything you need to learn
            </h2>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Build real skills with structured practice and AI-powered feedback
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.08 }}
              >
                <div className="group h-full glass-feature-card p-8">
                  <div className="flex flex-col">
                    <div className="w-14 h-14 rounded-2xl glass flex items-center justify-center mb-6 group-hover:bg-primary/15 transition-colors">
                      <feature.icon className="w-7 h-7 text-primary" />
                    </div>
                    <h3 className="font-semibold text-xl text-foreground mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-muted-foreground text-base leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 lg:py-24 px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12"
          >
            {[
              { value: '50K+', label: 'Active Learners' },
              { value: '4', label: 'Languages' },
              { value: '500+', label: 'Lessons' },
              { value: '98%', label: 'Success Rate' },
            ].map((stat, index) => (
              <div key={stat.label} className="text-center">
                <p className="text-4xl lg:text-5xl font-bold text-primary mb-2">{stat.value}</p>
                <p className="text-muted-foreground text-sm lg:text-base">{stat.label}</p>
              </div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 lg:py-28 px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="max-w-4xl mx-auto text-center"
        >
          <div className="glass-hero p-10 lg:p-16">
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4 tracking-tight">
              Ready to start learning?
            </h2>
            <p className="text-muted-foreground text-lg lg:text-xl mb-10 max-w-xl mx-auto">
              Join thousands of learners mastering new languages with AI-powered conversations.
            </p>
            <Link to="/auth?mode=signup">
              <HoverButton className="text-lg px-10 py-5">
                Get Started for Free
                <ArrowRight className="w-5 h-5 ml-3 inline-block" />
              </HoverButton>
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="py-10 lg:py-12 px-6 lg:px-8 border-t border-border/30">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">L</span>
            </div>
            <span className="font-medium text-foreground">Lingua</span>
          </div>
          <p className="text-muted-foreground text-sm">
            © 2024 Lingua. Master languages with AI.
          </p>
          <div className="flex items-center gap-6 text-sm text-muted-foreground">
            <Link to="#" className="hover:text-foreground transition-colors">Privacy</Link>
            <Link to="#" className="hover:text-foreground transition-colors">Terms</Link>
            <Link to="#" className="hover:text-foreground transition-colors">Contact</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
