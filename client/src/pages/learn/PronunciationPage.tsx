import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Volume2, Check, ChevronRight, Mic, Play, Pause, Waves } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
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

interface LinkingExample {
  id: string;
  phrase: string;
  linkedForm: string;
  ipa: string;
  explanation: string;
  explanationVi: string;
  type: 'consonant-vowel' | 'vowel-vowel' | 'consonant-consonant';
}

interface StressExample {
  id: string;
  sentence: string;
  stressedWords: string[];
  meaning: string;
  meaningVi: string;
  tip: string;
}

const linkingExamples: LinkingExample[] = [
  {
    id: 'l1',
    phrase: 'turn off',
    linkedForm: 'tur-noff',
    ipa: '/tɜːr nɒf/ → /tɜːr.nɒf/',
    explanation: 'The "n" at the end of "turn" links to the vowel "o" in "off"',
    explanationVi: 'Âm "n" cuối từ "turn" nối với nguyên âm "o" trong "off"',
    type: 'consonant-vowel',
  },
  {
    id: 'l2',
    phrase: 'check it out',
    linkedForm: 'che-ki-tout',
    ipa: '/tʃek ɪt aʊt/ → /tʃe.kɪ.taʊt/',
    explanation: '"k" links to "it", and "t" links to "out"',
    explanationVi: '"k" nối với "it", và "t" nối với "out"',
    type: 'consonant-vowel',
  },
  {
    id: 'l3',
    phrase: 'go away',
    linkedForm: 'go-waway',
    ipa: '/ɡəʊ əˈweɪ/ → /ɡəʊ.wə.weɪ/',
    explanation: 'A "w" sound is inserted between two vowels (go + away)',
    explanationVi: 'Âm "w" được thêm vào giữa hai nguyên âm (go + away)',
    type: 'vowel-vowel',
  },
  {
    id: 'l4',
    phrase: 'see it',
    linkedForm: 'see-yit',
    ipa: '/siː ɪt/ → /siː.jɪt/',
    explanation: 'A "y" sound is inserted when "ee" meets "i"',
    explanationVi: 'Âm "y" được thêm vào khi "ee" gặp "i"',
    type: 'vowel-vowel',
  },
  {
    id: 'l5',
    phrase: 'good day',
    linkedForm: 'goo-day',
    ipa: '/ɡʊd deɪ/ → /ɡʊ.deɪ/',
    explanation: 'The "d" sound at end of "good" blends into "day"',
    explanationVi: 'Âm "d" cuối "good" hòa vào "day"',
    type: 'consonant-consonant',
  },
  {
    id: 'l6',
    phrase: "What's up?",
    linkedForm: 'whut-sup',
    ipa: '/wɒts ʌp/ → /wɒt.sʌp/',
    explanation: 'The "s" links directly to the vowel "u"',
    explanationVi: 'Âm "s" nối trực tiếp với nguyên âm "u"',
    type: 'consonant-vowel',
  },
  {
    id: 'l7',
    phrase: 'an apple',
    linkedForm: 'a-napple',
    ipa: '/æn ˈæpl/ → /æ.næpl/',
    explanation: 'The "n" in "an" links to "apple"',
    explanationVi: 'Âm "n" trong "an" nối với "apple"',
    type: 'consonant-vowel',
  },
  {
    id: 'l8',
    phrase: 'keep up',
    linkedForm: 'kee-pup',
    ipa: '/kiːp ʌp/ → /kiː.pʌp/',
    explanation: 'The "p" links to the vowel "u"',
    explanationVi: 'Âm "p" nối với nguyên âm "u"',
    type: 'consonant-vowel',
  },
];

const stressExamples: StressExample[] = [
  {
    id: 's1',
    sentence: 'I LOVE learning English.',
    stressedWords: ['LOVE'],
    meaning: 'Emphasizes your feeling about learning',
    meaningVi: 'Nhấn mạnh cảm xúc về việc học',
    tip: 'Content words (verbs, nouns, adjectives) are usually stressed',
  },
  {
    id: 's2',
    sentence: 'I love LEARNING English.',
    stressedWords: ['LEARNING'],
    meaning: 'Emphasizes the action of learning (not teaching)',
    meaningVi: 'Nhấn mạnh hành động học (không phải dạy)',
    tip: 'Stress changes meaning focus',
  },
  {
    id: 's3',
    sentence: 'I love learning ENGLISH.',
    stressedWords: ['ENGLISH'],
    meaning: 'Emphasizes English (not other languages)',
    meaningVi: 'Nhấn mạnh tiếng Anh (không phải ngôn ngữ khác)',
    tip: 'Final word stress for contrast',
  },
  {
    id: 's4',
    sentence: "I DIDN'T say he stole the money.",
    stressedWords: ["DIDN'T"],
    meaning: 'Denying that you said it',
    meaningVi: 'Phủ nhận rằng bạn đã nói điều đó',
    tip: 'Negative words get stress for emphasis',
  },
  {
    id: 's5',
    sentence: "I didn't say HE stole the money.",
    stressedWords: ['HE'],
    meaning: 'Someone else stole it, not him',
    meaningVi: 'Người khác ăn cắp, không phải anh ấy',
    tip: 'Stress on pronouns for contrast',
  },
  {
    id: 's6',
    sentence: "I didn't say he STOLE the money.",
    stressedWords: ['STOLE'],
    meaning: 'He did something else with the money (borrowed, found)',
    meaningVi: 'Anh ấy làm gì khác với tiền (mượn, tìm thấy)',
    tip: 'Verb stress for action contrast',
  },
  {
    id: 's7',
    sentence: 'The TEACHER gave the STUDENTS their BOOKS.',
    stressedWords: ['TEACHER', 'STUDENTS', 'BOOKS'],
    meaning: 'Normal sentence stress on content words',
    meaningVi: 'Trọng âm câu bình thường trên từ nội dung',
    tip: 'Function words (the, their) are unstressed',
  },
  {
    id: 's8',
    sentence: "Can you HELP me?",
    stressedWords: ['HELP'],
    meaning: 'Polite request emphasizing the action needed',
    meaningVi: 'Yêu cầu lịch sự nhấn mạnh hành động cần thiết',
    tip: 'Main verb carries the stress in questions',
  },
];

const typeColors = {
  'consonant-vowel': 'bg-primary/10 text-primary',
  'vowel-vowel': 'bg-accent/50 text-accent-foreground',
  'consonant-consonant': 'bg-secondary text-secondary-foreground',
};

export default function PronunciationPage() {
  const [learnedItems, setLearnedItems] = useState<Set<string>>(new Set());
  const [expandedItem, setExpandedItem] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState('linking');

  const totalItems = linkingExamples.length + stressExamples.length;
  const progress = Math.round((learnedItems.size / totalItems) * 100);

  const markAsLearned = (id: string) => {
    const newLearned = new Set(learnedItems);
    if (newLearned.has(id)) {
      newLearned.delete(id);
    } else {
      newLearned.add(id);
      toast.success('Marked as learned! 🎯');
    }
    setLearnedItems(newLearned);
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
              Pronunciation Guide 🎤
            </h1>
            <p className="text-muted-foreground text-lg">
              Master linking sounds & sentence stress to sound more natural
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
          <span className="font-bold text-foreground">{learnedItems.size}/{totalItems} mastered</span>
        </div>
        <Progress value={progress} />
      </motion.div>

      {/* Tabs */}
      <motion.div variants={itemVariants}>
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-14">
            <TabsTrigger value="linking" className="text-base gap-2">
              <Waves className="w-4 h-4" />
              Linking Sounds (Liên âm)
            </TabsTrigger>
            <TabsTrigger value="stress" className="text-base gap-2">
              <Volume2 className="w-4 h-4" />
              Sentence Stress (Trọng âm)
            </TabsTrigger>
          </TabsList>

          {/* Linking Sounds */}
          <TabsContent value="linking" className="mt-6 space-y-4">
            <div className="glass p-4 mb-6">
              <h3 className="font-semibold text-foreground mb-2">💡 What is Linking?</h3>
              <p className="text-muted-foreground">
                Linking (liên âm) is when the end of one word connects smoothly to the beginning of the next word. 
                Native speakers do this naturally to speak more fluently.
              </p>
            </div>

            {linkingExamples.map((example) => (
              <Card
                key={example.id}
                variant="interactive"
                className={cn(
                  'transition-all',
                  learnedItems.has(example.id) && 'border-success/50 bg-success/5'
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedItem(expandedItem === example.id ? null : example.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
                        <Waves className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-normal">
                          "{example.phrase}" → <span className="font-bold text-primary">{example.linkedForm}</span>
                        </CardTitle>
                        <p className="text-muted-foreground text-sm mt-1 font-mono">{example.ipa}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={typeColors[example.type]}>
                        {example.type.replace('-', ' → ')}
                      </Badge>
                      {learnedItems.has(example.id) && <Check className="w-5 h-5 text-success" />}
                      <ChevronRight
                        className={cn(
                          'w-5 h-5 text-muted-foreground transition-transform',
                          expandedItem === example.id && 'rotate-90'
                        )}
                      />
                    </div>
                  </div>
                </CardHeader>

                <AnimatePresence>
                  {expandedItem === example.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <CardContent className="pt-0 space-y-4">
                        <div className="glass p-4">
                          <p className="text-foreground mb-2">{example.explanation}</p>
                          <p className="text-muted-foreground text-sm">🇻🇳 {example.explanationVi}</p>
                        </div>

                        <Button
                          variant={learnedItems.has(example.id) ? 'outline' : 'success'}
                          className="w-full gap-2"
                          onClick={() => markAsLearned(example.id)}
                        >
                          <Check className="w-4 h-4" />
                          {learnedItems.has(example.id) ? 'Unmark' : 'Mark as Learned'}
                        </Button>
                      </CardContent>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </TabsContent>

          {/* Sentence Stress */}
          <TabsContent value="stress" className="mt-6 space-y-4">
            <div className="glass p-4 mb-6">
              <h3 className="font-semibold text-foreground mb-2">💡 What is Sentence Stress?</h3>
              <p className="text-muted-foreground">
                Sentence stress (trọng âm câu) is emphasizing certain words in a sentence. 
                Changing which word you stress can completely change the meaning!
              </p>
            </div>

            {stressExamples.map((example) => (
              <Card
                key={example.id}
                variant="interactive"
                className={cn(
                  'transition-all',
                  learnedItems.has(example.id) && 'border-success/50 bg-success/5'
                )}
              >
                <CardHeader
                  className="cursor-pointer"
                  onClick={() => setExpandedItem(expandedItem === example.id ? null : example.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-xl bg-accent/50 flex items-center justify-center">
                        <Volume2 className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <CardTitle className="text-xl font-normal">
                          {example.sentence.split(' ').map((word, idx) => (
                            <span
                              key={idx}
                              className={cn(
                                example.stressedWords.includes(word) && 'font-bold text-primary underline decoration-2'
                              )}
                            >
                              {word}{' '}
                            </span>
                          ))}
                        </CardTitle>
                        <p className="text-muted-foreground text-sm mt-1">{example.meaning}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {learnedItems.has(example.id) && <Check className="w-5 h-5 text-success" />}
                      <ChevronRight
                        className={cn(
                          'w-5 h-5 text-muted-foreground transition-transform',
                          expandedItem === example.id && 'rotate-90'
                        )}
                      />
                    </div>
                  </div>
                </CardHeader>

                <AnimatePresence>
                  {expandedItem === example.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2 }}
                    >
                      <CardContent className="pt-0 space-y-4">
                        <div className="glass p-4">
                          <p className="text-muted-foreground text-sm">🇻🇳 {example.meaningVi}</p>
                        </div>

                        <div className="glass-card p-4">
                          <p className="text-sm text-primary font-medium">💡 Tip: {example.tip}</p>
                        </div>

                        <Button
                          variant={learnedItems.has(example.id) ? 'outline' : 'success'}
                          className="w-full gap-2"
                          onClick={() => markAsLearned(example.id)}
                        >
                          <Check className="w-4 h-4" />
                          {learnedItems.has(example.id) ? 'Unmark' : 'Mark as Learned'}
                        </Button>
                      </CardContent>
                    </motion.div>
                  )}
                </AnimatePresence>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </motion.div>
    </motion.div>
  );
}
