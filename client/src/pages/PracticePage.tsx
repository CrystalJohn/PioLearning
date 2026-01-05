import { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, Mic, Bot, User, Sparkles, Volume2, Languages, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { useUser } from '@/contexts/UserContext';
import { languageConfig, goalConfig } from '@/lib/data';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  translation?: string;
  feedback?: {
    grammar: number;
    vocabulary: number;
    fluency: number;
    suggestion?: string;
    cefrLevel?: string;
  };
}

const scenarios = [
  { id: 'interview', name: 'Job Interview', goal: 'job-interview', icon: '💼' },
  { id: 'restaurant', name: 'Ordering Food', goal: 'ordering-food', icon: '🍜' },
  { id: 'travel', name: 'Asking Directions', goal: 'travel', icon: '🗺️' },
  { id: 'casual', name: 'Casual Conversation', goal: 'casual-chat', icon: '💬' },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
};

const messageVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { duration: 0.4 } 
  },
  exit: { opacity: 0, scale: 0.95, transition: { duration: 0.2 } }
};

const ScoreRing = ({ value, label, color }: { value: number; label: string; color: string }) => {
  const circumference = 2 * Math.PI * 16;
  const strokeDashoffset = circumference - (value / 100) * circumference;
  
  return (
    <div className="flex flex-col items-center gap-1">
      <div className="relative w-10 h-10">
        <svg className="w-10 h-10 -rotate-90">
          <circle
            cx="20"
            cy="20"
            r="16"
            fill="none"
            stroke="currentColor"
            strokeWidth="3"
            className="text-muted/30"
          />
          <motion.circle
            cx="20"
            cy="20"
            r="16"
            fill="none"
            stroke={color}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset }}
            transition={{ duration: 1, ease: "easeOut", delay: 0.3 }}
          />
        </svg>
        <span className="absolute inset-0 flex items-center justify-center text-xs font-semibold text-foreground">
          {value}
        </span>
      </div>
      <span className="text-[10px] text-muted-foreground uppercase tracking-wider">{label}</span>
    </div>
  );
};

export default function PracticePage() {
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [selectedScenario, setSelectedScenario] = useState(scenarios[0].id);
  const [selectedLanguage, setSelectedLanguage] = useState<string>(user?.targetLanguage || 'japanese');
  const [isFocused, setIsFocused] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial AI message
  useEffect(() => {
    setMessages([
      {
        id: '0',
        role: 'assistant',
        content: getInitialMessage(selectedScenario, selectedLanguage),
        translation: 'Welcome! I\'ll be playing the role of a native speaker. Let\'s practice!',
      },
    ]);
  }, [selectedScenario, selectedLanguage]);

  const getInitialMessage = (scenario: string, language: string) => {
    const greetings: Record<string, Record<string, string>> = {
      japanese: {
        interview: 'こんにちは。面接を始めましょう。自己紹介をお願いします。',
        restaurant: 'いらっしゃいませ！何名様ですか？',
        travel: 'すみません、何かお手伝いしましょうか？',
        casual: 'こんにちは！元気ですか？',
      },
      korean: {
        interview: '안녕하세요. 면접을 시작하겠습니다. 자기소개 부탁드립니다.',
        restaurant: '어서 오세요! 몇 분이세요?',
        travel: '실례합니다, 뭔가 도와드릴까요?',
        casual: '안녕! 잘 지내?',
      },
      chinese: {
        interview: '你好。面试开始了。请先自我介绍一下。',
        restaurant: '欢迎光临！请问几位？',
        travel: '您好，需要帮忙吗？',
        casual: '你好！最近怎么样？',
      },
      english: {
        interview: 'Hello! Let\'s begin the interview. Please tell me about yourself.',
        restaurant: 'Welcome! How many in your party?',
        travel: 'Excuse me, can I help you with something?',
        casual: 'Hey! How are you doing?',
      },
    };

    return greetings[language]?.[scenario] || greetings.english[scenario];
  };

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: getAIResponse(selectedScenario, selectedLanguage, messages.length),
        translation: 'AI response translation here',
        feedback: {
          grammar: Math.floor(Math.random() * 30) + 70,
          vocabulary: Math.floor(Math.random() * 30) + 70,
          fluency: Math.floor(Math.random() * 30) + 70,
          suggestion: 'Great job! Try using more formal language in this context.',
          cefrLevel: 'B1',
        },
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsLoading(false);
    }, 1500);
  };

  const getAIResponse = (scenario: string, language: string, messageCount: number) => {
    const responses: Record<string, string[]> = {
      japanese: [
        'それは面白いですね。もう少し詳しく教えてください。',
        'なるほど、よく分かりました。他に質問はありますか？',
        'ありがとうございます。素晴らしいですね！',
      ],
      korean: [
        '그거 흥미롭네요. 좀 더 자세히 말해주세요.',
        '네, 잘 알겠습니다. 다른 질문 있으세요?',
        '감사합니다. 훌륭해요!',
      ],
      chinese: [
        '这很有趣。请再详细说明一下。',
        '我明白了。还有其他问题吗？',
        '谢谢。很棒！',
      ],
      english: [
        'That\'s interesting. Could you tell me more about that?',
        'I understand. Do you have any other questions?',
        'Thank you. That\'s excellent!',
      ],
    };

    const langResponses = responses[language] || responses.english;
    return langResponses[messageCount % langResponses.length];
  };

  const langConfig = languageConfig[selectedLanguage as keyof typeof languageConfig];
  const currentScenario = scenarios.find(s => s.id === selectedScenario);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="h-[calc(100vh-6rem)] max-w-6xl mx-auto px-4 lg:px-8 flex flex-col"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 mb-6">
        <div className="flex items-center gap-4">
          <motion.div 
            className="w-14 h-14 rounded-2xl bg-gradient-to-br from-primary/20 via-primary/10 to-transparent flex items-center justify-center"
            whileHover={{ scale: 1.05, rotate: 5 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            <Sparkles className="w-7 h-7 text-primary" />
          </motion.div>
          <div>
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
              Practice Chat
            </h1>
            <p className="text-muted-foreground text-sm lg:text-base">
              Immersive AI conversations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
            <SelectTrigger className="w-[150px] h-11 glass-card border-border/40 hover:border-border/60 transition-colors">
              <div className="flex items-center gap-2">
                <Languages className="w-4 h-4 text-muted-foreground" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="glass-intense">
              {Object.entries(languageConfig).map(([key, lang]) => (
                <SelectItem key={key} value={key} className="hover:bg-muted/50">
                  <span className="flex items-center gap-2">
                    <span>{lang.flag}</span>
                    <span>{lang.name}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Select value={selectedScenario} onValueChange={setSelectedScenario}>
            <SelectTrigger className="w-[180px] h-11 glass-card border-border/40 hover:border-border/60 transition-colors">
              <div className="flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-muted-foreground" />
                <SelectValue />
              </div>
            </SelectTrigger>
            <SelectContent className="glass-intense">
              {scenarios.map((scenario) => (
                <SelectItem key={scenario.id} value={scenario.id} className="hover:bg-muted/50">
                  <span className="flex items-center gap-2">
                    <span>{scenario.icon}</span>
                    <span>{scenario.name}</span>
                  </span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </motion.div>

      {/* Chat Container */}
      <motion.div variants={itemVariants} className="flex-1 min-h-0 relative">
        {/* Background gradient */}
        <div className="absolute inset-0 rounded-3xl overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/[0.03] via-transparent to-secondary/[0.03]" />
          <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <div className="relative h-full glass-chat flex flex-col overflow-hidden">
          {/* Chat Header */}
          <div className="px-6 py-4 border-b border-border/20 flex items-center gap-3">
            <div className="relative">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center">
                <span className="text-lg">{langConfig.flag}</span>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-background" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-foreground text-sm">{langConfig.name} Tutor</p>
              <p className="text-xs text-muted-foreground flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                {currentScenario?.name}
              </p>
            </div>
            <Button variant="ghost" size="icon" className="h-9 w-9 rounded-xl hover:bg-muted/50">
              <Volume2 className="w-4 h-4 text-muted-foreground" />
            </Button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
            <AnimatePresence mode="popLayout">
              {messages.map((message, index) => (
                <motion.div
                  key={message.id}
                  variants={messageVariants}
                  initial="hidden"
                  animate="visible"
                  exit="exit"
                  layout
                  className={cn(
                    'flex gap-3',
                    message.role === 'user' ? 'justify-end' : 'justify-start'
                  )}
                >
                  {message.role === 'assistant' && (
                    <motion.div 
                      className="w-10 h-10 rounded-xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center flex-shrink-0 shadow-sm"
                      whileHover={{ scale: 1.05 }}
                    >
                      <Bot className="w-5 h-5 text-primary" />
                    </motion.div>
                  )}

                  <motion.div
                    className={cn(
                      'max-w-[80%] lg:max-w-[65%]',
                      message.role === 'user'
                        ? 'rounded-2xl rounded-br-md bg-gradient-to-br from-primary to-primary/90 text-primary-foreground shadow-lg shadow-primary/20'
                        : 'rounded-2xl rounded-bl-md glass-message shadow-sm'
                    )}
                    whileHover={{ scale: 1.01 }}
                    transition={{ type: "spring", stiffness: 400 }}
                  >
                    <div className="p-4 lg:p-5">
                      <p className={cn(
                        'text-base lg:text-lg leading-relaxed',
                        message.role === 'user' ? 'text-primary-foreground' : 'text-foreground',
                        langConfig.fontClass
                      )}>
                        {message.content}
                      </p>
                      
                      {message.translation && message.role === 'assistant' && (
                        <p className="text-sm text-muted-foreground mt-2 pt-2 border-t border-border/20">
                          {message.translation}
                        </p>
                      )}

                      {message.feedback && (
                        <motion.div 
                          className="mt-4 pt-4 border-t border-border/20"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.2 }}
                        >
                          <div className="flex items-center justify-center gap-6 mb-4">
                            <ScoreRing value={message.feedback.grammar} label="Grammar" color="hsl(var(--primary))" />
                            <ScoreRing value={message.feedback.vocabulary} label="Vocab" color="hsl(var(--secondary))" />
                            <ScoreRing value={message.feedback.fluency} label="Fluency" color="hsl(var(--warning))" />
                          </div>
                          
                          {message.feedback.suggestion && (
                            <div className="glass rounded-xl p-3 mt-3">
                              <p className="text-sm text-muted-foreground flex items-start gap-2">
                                <Sparkles className="w-4 h-4 text-primary flex-shrink-0 mt-0.5" />
                                {message.feedback.suggestion}
                              </p>
                            </div>
                          )}
                          
                          {message.feedback.cefrLevel && (
                            <div className="flex justify-center mt-3">
                              <Badge variant="level" className="text-xs px-3 py-1">
                                CEFR {message.feedback.cefrLevel}
                              </Badge>
                            </div>
                          )}
                        </motion.div>
                      )}
                    </div>
                  </motion.div>

                  {message.role === 'user' && (
                    <motion.div 
                      className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center flex-shrink-0 shadow-lg shadow-primary/20"
                      whileHover={{ scale: 1.05 }}
                    >
                      <User className="w-5 h-5 text-primary-foreground" />
                    </motion.div>
                  )}
                </motion.div>
              ))}
            </AnimatePresence>

            {/* Loading indicator */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="flex gap-3"
                >
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-muted to-muted/50 flex items-center justify-center">
                    <Bot className="w-5 h-5 text-primary" />
                  </div>
                  <div className="glass-message rounded-2xl rounded-bl-md px-5 py-4">
                    <div className="flex gap-1.5">
                      {[0, 1, 2].map((i) => (
                        <motion.span
                          key={i}
                          className="w-2 h-2 bg-primary/60 rounded-full"
                          animate={{ 
                            y: [0, -6, 0],
                            opacity: [0.5, 1, 0.5]
                          }}
                          transition={{
                            duration: 0.8,
                            repeat: Infinity,
                            delay: i * 0.15,
                            ease: "easeInOut"
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-4 lg:p-5 border-t border-border/20">
            <motion.form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className={cn(
                "flex items-center gap-3 p-2 rounded-2xl transition-all duration-300",
                isFocused 
                  ? "glass-intense ring-2 ring-primary/20 shadow-lg shadow-primary/5" 
                  : "glass-card"
              )}
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onFocus={() => setIsFocused(true)}
                onBlur={() => setIsFocused(false)}
                placeholder={`Type in ${langConfig.name}...`}
                className={cn(
                  'flex-1 h-12 text-base border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0 placeholder:text-muted-foreground/60',
                  langConfig.fontClass
                )}
                disabled={isLoading}
              />
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  type="button" 
                  variant="ghost" 
                  size="icon" 
                  className="h-11 w-11 rounded-xl hover:bg-muted/50"
                >
                  <Mic className="w-5 h-5 text-muted-foreground" />
                </Button>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                <Button 
                  type="submit" 
                  disabled={!input.trim() || isLoading} 
                  className="h-11 w-11 rounded-xl shadow-lg shadow-primary/25"
                >
                  <Send className="w-5 h-5" />
                </Button>
              </motion.div>
            </motion.form>
            
            <p className="text-center text-xs text-muted-foreground/60 mt-3">
              Press Enter to send • AI responses are for practice only
            </p>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
