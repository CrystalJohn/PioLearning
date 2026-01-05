import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, Check, ChevronRight, Lightbulb, BookOpen } from 'lucide-react';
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

interface PhrasalVerb {
  id: string;
  verb: string;
  meaning: string;
  meaningVi: string;
  examples: { en: string; vi: string }[];
  category: string;
}

const phrasalVerbs: PhrasalVerb[] = [
  {
    id: 'pv1',
    verb: 'break down',
    meaning: 'to stop functioning / to analyze into parts',
    meaningVi: 'hỏng, ngừng hoạt động / phân tích thành các phần',
    examples: [
      { en: 'My car broke down on the highway.', vi: 'Xe tôi bị hỏng trên đường cao tốc.' },
      { en: "Let's break down the problem into smaller parts.", vi: 'Hãy chia nhỏ vấn đề thành các phần.' },
    ],
    category: 'Common',
  },
  {
    id: 'pv2',
    verb: 'bring up',
    meaning: 'to mention / to raise (children)',
    meaningVi: 'đề cập đến / nuôi dạy (con cái)',
    examples: [
      { en: "Don't bring up politics at dinner.", vi: 'Đừng đề cập đến chính trị trong bữa tối.' },
      { en: 'She was brought up in a small village.', vi: 'Cô ấy được nuôi dạy ở một ngôi làng nhỏ.' },
    ],
    category: 'Common',
  },
  {
    id: 'pv3',
    verb: 'carry out',
    meaning: 'to complete or accomplish',
    meaningVi: 'thực hiện, hoàn thành',
    examples: [
      { en: 'The team carried out the experiment successfully.', vi: 'Đội đã thực hiện thí nghiệm thành công.' },
      { en: 'Please carry out the instructions carefully.', vi: 'Vui lòng thực hiện hướng dẫn cẩn thận.' },
    ],
    category: 'Business',
  },
  {
    id: 'pv4',
    verb: 'come across',
    meaning: 'to find by chance / to appear or seem',
    meaningVi: 'tình cờ gặp / có vẻ như',
    examples: [
      { en: 'I came across an old photo in the attic.', vi: 'Tôi tình cờ tìm thấy một bức ảnh cũ trên gác mái.' },
      { en: 'He comes across as very confident.', vi: 'Anh ấy có vẻ rất tự tin.' },
    ],
    category: 'Common',
  },
  {
    id: 'pv5',
    verb: 'figure out',
    meaning: 'to understand or solve',
    meaningVi: 'hiểu ra, giải quyết',
    examples: [
      { en: "I can't figure out this math problem.", vi: 'Tôi không hiểu bài toán này.' },
      { en: 'We need to figure out a solution.', vi: 'Chúng ta cần tìm ra giải pháp.' },
    ],
    category: 'Common',
  },
  {
    id: 'pv6',
    verb: 'get along (with)',
    meaning: 'to have a good relationship',
    meaningVi: 'hòa thuận, hợp nhau',
    examples: [
      { en: 'Do you get along with your coworkers?', vi: 'Bạn có hòa thuận với đồng nghiệp không?' },
      { en: 'They get along really well.', vi: 'Họ rất hợp nhau.' },
    ],
    category: 'Relationships',
  },
  {
    id: 'pv7',
    verb: 'give up',
    meaning: 'to stop trying / to surrender',
    meaningVi: 'từ bỏ, bỏ cuộc',
    examples: [
      { en: "Don't give up on your dreams!", vi: 'Đừng từ bỏ ước mơ của bạn!' },
      { en: 'He gave up smoking last year.', vi: 'Anh ấy đã bỏ hút thuốc năm ngoái.' },
    ],
    category: 'Common',
  },
  {
    id: 'pv8',
    verb: 'look forward to',
    meaning: 'to be excited about something in the future',
    meaningVi: 'mong chờ, háo hức',
    examples: [
      { en: "I'm looking forward to the weekend.", vi: 'Tôi đang mong chờ cuối tuần.' },
      { en: 'We look forward to hearing from you.', vi: 'Chúng tôi mong nhận được hồi âm từ bạn.' },
    ],
    category: 'Business',
  },
  {
    id: 'pv9',
    verb: 'put off',
    meaning: 'to postpone / to make someone dislike',
    meaningVi: 'hoãn lại / làm ai đó không thích',
    examples: [
      { en: "Don't put off your homework until tomorrow.", vi: 'Đừng hoãn bài tập về nhà đến ngày mai.' },
      { en: 'His attitude really puts me off.', vi: 'Thái độ của anh ấy thực sự làm tôi khó chịu.' },
    ],
    category: 'Common',
  },
  {
    id: 'pv10',
    verb: 'turn down',
    meaning: 'to refuse / to lower volume',
    meaningVi: 'từ chối / giảm âm lượng',
    examples: [
      { en: 'She turned down the job offer.', vi: 'Cô ấy từ chối lời mời làm việc.' },
      { en: 'Can you turn down the music?', vi: 'Bạn có thể giảm âm lượng nhạc được không?' },
    ],
    category: 'Common',
  },
];

export default function PhrasalVerbsPage() {
  const [learnedVerbs, setLearnedVerbs] = useState<Set<string>>(new Set());
  const [expandedVerb, setExpandedVerb] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>('all');

  const categories = [...new Set(phrasalVerbs.map((pv) => pv.category))];
  const filteredVerbs = filter === 'all' ? phrasalVerbs : phrasalVerbs.filter((pv) => pv.category === filter);
  const progress = Math.round((learnedVerbs.size / phrasalVerbs.length) * 100);

  const markAsLearned = (id: string) => {
    const newLearned = new Set(learnedVerbs);
    if (newLearned.has(id)) {
      newLearned.delete(id);
    } else {
      newLearned.add(id);
      toast.success('Marked as learned!');
    }
    setLearnedVerbs(newLearned);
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
              Phrasal Verbs 📚
            </h1>
            <p className="text-muted-foreground text-lg">
              Master common English phrasal verbs with examples and translations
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
          <span className="font-bold text-foreground">{learnedVerbs.size}/{phrasalVerbs.length} learned</span>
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

      {/* Phrasal Verbs List */}
      <motion.div variants={itemVariants} className="space-y-4">
        {filteredVerbs.map((pv) => (
          <Card
            key={pv.id}
            variant="interactive"
            className={cn(
              'transition-all',
              learnedVerbs.has(pv.id) && 'border-success/50 bg-success/5'
            )}
          >
            <CardHeader
              className="cursor-pointer"
              onClick={() => setExpandedVerb(expandedVerb === pv.id ? null : pv.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BookOpen className="w-6 h-6 text-primary" />
                  </div>
                  <div>
                    <CardTitle className="text-xl">{pv.verb}</CardTitle>
                    <p className="text-muted-foreground text-sm mt-1">{pv.meaning}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">{pv.category}</Badge>
                  {learnedVerbs.has(pv.id) && <Check className="w-5 h-5 text-success" />}
                  <ChevronRight
                    className={cn(
                      'w-5 h-5 text-muted-foreground transition-transform',
                      expandedVerb === pv.id && 'rotate-90'
                    )}
                  />
                </div>
              </div>
            </CardHeader>

            <AnimatePresence>
              {expandedVerb === pv.id && (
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
                        <span className="font-medium">Vietnamese</span>
                      </div>
                      <p className="text-foreground">{pv.meaningVi}</p>
                    </div>

                    <div className="space-y-3">
                      <h4 className="font-semibold text-foreground">Examples:</h4>
                      {pv.examples.map((ex, idx) => (
                        <div key={idx} className="glass-card p-4">
                          <p className="text-foreground font-medium mb-1">"{ex.en}"</p>
                          <p className="text-muted-foreground text-sm">→ {ex.vi}</p>
                        </div>
                      ))}
                    </div>

                    <Button
                      variant={learnedVerbs.has(pv.id) ? 'outline' : 'success'}
                      className="w-full gap-2"
                      onClick={() => markAsLearned(pv.id)}
                    >
                      <Check className="w-4 h-4" />
                      {learnedVerbs.has(pv.id) ? 'Unmark' : 'Mark as Learned'}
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
