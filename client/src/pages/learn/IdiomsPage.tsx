import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles, Check, ChevronRight, MessageCircle, Lightbulb } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

interface Idiom {
  id: string;
  idiom: string;
  meaning: string;
  meaningVi: string;
  origin?: string;
  example: { en: string; vi: string };
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const idioms: Idiom[] = [
  {
    id: 'id1',
    idiom: 'Break the ice',
    meaning: 'To initiate a conversation in a social setting',
    meaningVi: 'Phá vỡ sự ngại ngùng, bắt đầu cuộc trò chuyện',
    origin: 'Comes from breaking ice on ships to allow passage',
    example: {
      en: 'The host told a joke to break the ice at the party.',
      vi: 'Người chủ tiệc kể một câu chuyện cười để phá vỡ sự ngại ngùng.',
    },
    category: 'Social',
    difficulty: 'Easy',
  },
  {
    id: 'id2',
    idiom: 'Hit the nail on the head',
    meaning: 'To be exactly right about something',
    meaningVi: 'Nói trúng vấn đề, đúng điểm',
    example: {
      en: 'You hit the nail on the head with your analysis.',
      vi: 'Phân tích của bạn nói đúng vấn đề.',
    },
    category: 'Agreement',
    difficulty: 'Easy',
  },
  {
    id: 'id3',
    idiom: 'Bite the bullet',
    meaning: 'To endure a painful or difficult situation',
    meaningVi: 'Chấp nhận chịu đựng tình huống khó khăn',
    origin: 'From soldiers biting bullets during surgery without anesthesia',
    example: {
      en: 'I need to bite the bullet and tell her the truth.',
      vi: 'Tôi cần chấp nhận và nói sự thật với cô ấy.',
    },
    category: 'Courage',
    difficulty: 'Medium',
  },
  {
    id: 'id4',
    idiom: 'Cost an arm and a leg',
    meaning: 'Very expensive',
    meaningVi: 'Rất đắt đỏ',
    example: {
      en: 'This new phone costs an arm and a leg!',
      vi: 'Cái điện thoại mới này đắt kinh khủng!',
    },
    category: 'Money',
    difficulty: 'Easy',
  },
  {
    id: 'id5',
    idiom: 'Kill two birds with one stone',
    meaning: 'To accomplish two things with a single action',
    meaningVi: 'Một công đôi việc',
    example: {
      en: 'By biking to work, I kill two birds with one stone - exercise and commuting.',
      vi: 'Bằng việc đạp xe đi làm, tôi một công đôi việc - tập thể dục và đi lại.',
    },
    category: 'Efficiency',
    difficulty: 'Easy',
  },
  {
    id: 'id6',
    idiom: 'Spill the beans',
    meaning: 'To reveal a secret',
    meaningVi: 'Tiết lộ bí mật',
    example: {
      en: "Don't spill the beans about the surprise party!",
      vi: 'Đừng tiết lộ bí mật về bữa tiệc bất ngờ nhé!',
    },
    category: 'Secrets',
    difficulty: 'Easy',
  },
  {
    id: 'id7',
    idiom: 'Burn the midnight oil',
    meaning: 'To work late into the night',
    meaningVi: 'Thức khuya làm việc',
    origin: 'From the time when oil lamps were used for lighting',
    example: {
      en: 'Students often burn the midnight oil before exams.',
      vi: 'Học sinh thường thức khuya trước kỳ thi.',
    },
    category: 'Work',
    difficulty: 'Medium',
  },
  {
    id: 'id8',
    idiom: 'The ball is in your court',
    meaning: "It's your turn to take action or make a decision",
    meaningVi: 'Đến lượt bạn hành động/quyết định',
    example: {
      en: "I've done my part. The ball is in your court now.",
      vi: 'Tôi đã làm phần của mình. Giờ đến lượt bạn.',
    },
    category: 'Decisions',
    difficulty: 'Medium',
  },
  {
    id: 'id9',
    idiom: 'Piece of cake',
    meaning: 'Something very easy',
    meaningVi: 'Dễ như ăn bánh',
    example: {
      en: 'This test was a piece of cake!',
      vi: 'Bài kiểm tra này dễ như ăn bánh!',
    },
    category: 'Difficulty',
    difficulty: 'Easy',
  },
  {
    id: 'id10',
    idiom: 'Once in a blue moon',
    meaning: 'Very rarely',
    meaningVi: 'Rất hiếm khi, thỉnh thoảng',
    origin: 'A blue moon is a rare astronomical event',
    example: {
      en: 'He only visits his hometown once in a blue moon.',
      vi: 'Anh ấy chỉ về quê rất hiếm khi.',
    },
    category: 'Time',
    difficulty: 'Medium',
  },
  {
    id: 'id11',
    idiom: "Barking up the wrong tree",
    meaning: 'To pursue a mistaken or misguided course of action',
    meaningVi: 'Đi sai hướng, tìm sai chỗ',
    example: {
      en: "If you think I took your keys, you're barking up the wrong tree.",
      vi: 'Nếu bạn nghĩ tôi lấy chìa khóa của bạn thì bạn đã tìm sai người rồi.',
    },
    category: 'Mistakes',
    difficulty: 'Hard',
  },
  {
    id: 'id12',
    idiom: 'Under the weather',
    meaning: 'Feeling ill or unwell',
    meaningVi: 'Cảm thấy không khỏe',
    example: {
      en: "I'm feeling a bit under the weather today.",
      vi: 'Hôm nay tôi cảm thấy hơi mệt.',
    },
    category: 'Health',
    difficulty: 'Easy',
  },
];

const difficultyColors = {
  Easy: 'bg-success/10 text-success',
  Medium: 'bg-warning/10 text-warning',
  Hard: 'bg-destructive/10 text-destructive',
};

export default function IdiomsPage() {
  const [learnedIdioms, setLearnedIdioms] = useState<Set<string>>(new Set());
  const [expandedIdiom, setExpandedIdiom] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const categories = [...new Set(idioms.map((id) => id.category))];
  const filteredIdioms = filter === 'all' ? idioms : idioms.filter((id) => id.category === filter);
  const progress = Math.round((learnedIdioms.size / idioms.length) * 100);

  const markAsLearned = (id: string) => {
    const newLearned = new Set(learnedIdioms);
    if (newLearned.has(id)) {
      newLearned.delete(id);
    } else {
      newLearned.add(id);
      toast.success('Idiom learned! 🎉');
    }
    setLearnedIdioms(newLearned);
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-5xl mx-auto px-4 lg:px-8 space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <Link
          to="/lessons"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-4"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Lessons
        </Link>
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">
              English Idioms 💬
            </h1>
            <p className="text-muted-foreground text-lg">
              Learn common expressions to sound more natural in English
            </p>
          </div>
          <Badge variant="level" className="text-lg px-4 py-2">
            🇬🇧 English
          </Badge>
        </div>
      </motion.div>

      {/* Progress */}
      <motion.div variants={itemVariants} className="glass p-6">
        <div className="flex items-center justify-between mb-3">
          <span className="text-muted-foreground">Learning Progress</span>
          <span className="font-bold text-foreground">{learnedIdioms.size}/{idioms.length} mastered</span>
        </div>
        <Progress value={progress} />
      </motion.div>

      {/* Filter */}
      <motion.div variants={itemVariants} className="flex flex-wrap gap-2">
        <Button
          variant={filter === 'all' ? 'default' : 'outline'}
          size="sm"
          onClick={() => setFilter('all')}
        >
          All
        </Button>
        {categories.map((cat) => (
          <Button
            key={cat}
            variant={filter === cat ? 'default' : 'outline'}
            size="sm"
            onClick={() => setFilter(cat)}
          >
            {cat}
          </Button>
        ))}
      </motion.div>

      {/* Idioms List */}
      <motion.div variants={itemVariants} className="space-y-4">
        {filteredIdioms.map((idiom) => (
          <Card
            key={idiom.id}
            variant="interactive"
            className={cn(
              'transition-all',
              learnedIdioms.has(idiom.id) && 'border-success/50 bg-success/5'
            )}
          >
            <CardHeader
              className="cursor-pointer"
              onClick={() => setExpandedIdiom(expandedIdiom === idiom.id ? null : idiom.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/50 flex items-center justify-center">
                    <MessageCircle className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">"{idiom.idiom}"</CardTitle>
                    <p className="text-muted-foreground text-sm mt-1">{idiom.meaning}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge className={difficultyColors[idiom.difficulty]}>{idiom.difficulty}</Badge>
                  <Badge variant="secondary">{idiom.category}</Badge>
                  {learnedIdioms.has(idiom.id) && <Check className="w-5 h-5 text-success" />}
                  <ChevronRight
                    className={cn(
                      'w-5 h-5 text-muted-foreground transition-transform',
                      expandedIdiom === idiom.id && 'rotate-90'
                    )}
                  />
                </div>
              </div>
            </CardHeader>

            <AnimatePresence>
              {expandedIdiom === idiom.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <CardContent className="pt-0 space-y-4">
                    <div className="glass p-4">
                      <div className="flex items-center gap-2 text-primary mb-2">
                        <Lightbulb className="w-4 h-4" />
                        <span className="font-medium">Nghĩa tiếng Việt</span>
                      </div>
                      <p className="text-foreground">{idiom.meaningVi}</p>
                    </div>

                    {idiom.origin && (
                      <div className="glass-card p-4">
                        <div className="flex items-center gap-2 text-muted-foreground mb-2">
                          <Sparkles className="w-4 h-4" />
                          <span className="font-medium">Origin</span>
                        </div>
                        <p className="text-sm text-muted-foreground">{idiom.origin}</p>
                      </div>
                    )}

                    <div className="space-y-3">
                      <h4 className="font-semibold text-foreground">Example:</h4>
                      <div className="glass-intense p-4">
                        <p className="text-foreground font-medium mb-2">"{idiom.example.en}"</p>
                        <p className="text-muted-foreground">→ {idiom.example.vi}</p>
                      </div>
                    </div>

                    <Button
                      variant={learnedIdioms.has(idiom.id) ? 'outline' : 'success'}
                      className="w-full gap-2"
                      onClick={() => markAsLearned(idiom.id)}
                    >
                      <Check className="w-4 h-4" />
                      {learnedIdioms.has(idiom.id) ? 'Unmark' : 'Mark as Learned'}
                    </Button>
                  </CardContent>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        ))}
      </motion.div>
    </motion.div>
  );
}
