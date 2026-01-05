export const languageConfig = {
  english: {
    name: 'English',
    nativeName: 'English',
    flag: '🇬🇧',
    fontClass: 'font-sans',
    accentClass: 'text-lang-english',
    bgClass: 'bg-lang-english',
    borderClass: 'border-lang-english',
  },
  japanese: {
    name: 'Japanese',
    nativeName: '日本語',
    flag: '🇯🇵',
    fontClass: 'font-japanese',
    accentClass: 'text-lang-japanese',
    bgClass: 'bg-lang-japanese',
    borderClass: 'border-lang-japanese',
  },
  chinese: {
    name: 'Chinese',
    nativeName: '中文',
    flag: '🇨🇳',
    fontClass: 'font-chinese',
    accentClass: 'text-lang-chinese',
    bgClass: 'bg-lang-chinese',
    borderClass: 'border-lang-chinese',
  },
  korean: {
    name: 'Korean',
    nativeName: '한국어',
    flag: '🇰🇷',
    fontClass: 'font-korean',
    accentClass: 'text-lang-korean',
    bgClass: 'bg-lang-korean',
    borderClass: 'border-lang-korean',
  },
} as const;

export const levelConfig = {
  A1: { name: 'Beginner', description: 'Basic phrases and expressions', color: 'bg-success/10 text-success' },
  A2: { name: 'Elementary', description: 'Simple conversations', color: 'bg-success/20 text-success' },
  B1: { name: 'Intermediate', description: 'Independent speaker', color: 'bg-warning/10 text-warning' },
  B2: { name: 'Upper Intermediate', description: 'Complex discussions', color: 'bg-warning/20 text-warning' },
  C1: { name: 'Advanced', description: 'Fluent expression', color: 'bg-primary/10 text-primary' },
} as const;

export const goalConfig = {
  'job-interview': {
    name: 'Job Interview',
    description: 'Prepare for professional interviews',
    icon: '💼',
  },
  travel: {
    name: 'Travel',
    description: 'Navigate conversations while traveling',
    icon: '✈️',
  },
  'casual-chat': {
    name: 'Casual Chat',
    description: 'Everyday conversations with friends',
    icon: '💬',
  },
  'ordering-food': {
    name: 'Ordering Food',
    description: 'Restaurant and food ordering',
    icon: '🍜',
  },
} as const;

export interface LessonLine {
  id: string;
  speaker: string;
  text: string;
  translation: string;
  audioUrl?: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  language: keyof typeof languageConfig;
  level: keyof typeof levelConfig;
  topic: string;
  duration: number; // in minutes
  lines: LessonLine[];
  completed: boolean;
  progress: number;
}

export interface Flashcard {
  id: string;
  lessonId: string;
  word: string;
  phrase: string;
  exampleSentence: string;
  translation: string;
  audioUrl?: string;
  mastered: boolean;
}

export interface WeakSentence {
  id: string;
  sentence: string;
  translation: string;
  lessonId: string;
  lessonTitle: string;
  errorType: string;
  timestamp: Date;
}

// Mock lessons data
export const mockLessons: Lesson[] = [
  {
    id: '1',
    title: 'Greeting a Colleague',
    description: 'Learn how to greet colleagues in a professional setting.',
    language: 'japanese',
    level: 'A1',
    topic: 'Business',
    duration: 5,
    completed: true,
    progress: 100,
    lines: [
      { id: '1-1', speaker: 'Tanaka', text: 'おはようございます。', translation: 'Good morning.', audioUrl: '' },
      { id: '1-2', speaker: 'You', text: 'おはようございます、田中さん。', translation: 'Good morning, Mr. Tanaka.', audioUrl: '' },
      { id: '1-3', speaker: 'Tanaka', text: '今日はいい天気ですね。', translation: 'Nice weather today, isn\'t it?', audioUrl: '' },
      { id: '1-4', speaker: 'You', text: 'はい、そうですね。', translation: 'Yes, it is.', audioUrl: '' },
    ],
  },
  {
    id: '2',
    title: 'Ordering at a Restaurant',
    description: 'Practice ordering food at a traditional restaurant.',
    language: 'japanese',
    level: 'A2',
    topic: 'Food',
    duration: 8,
    completed: false,
    progress: 50,
    lines: [
      { id: '2-1', speaker: 'Waiter', text: 'いらっしゃいませ！', translation: 'Welcome!', audioUrl: '' },
      { id: '2-2', speaker: 'You', text: 'メニューをお願いします。', translation: 'May I have the menu, please?', audioUrl: '' },
      { id: '2-3', speaker: 'Waiter', text: 'はい、どうぞ。', translation: 'Here you go.', audioUrl: '' },
      { id: '2-4', speaker: 'You', text: 'ラーメンをください。', translation: 'I\'ll have the ramen, please.', audioUrl: '' },
    ],
  },
  {
    id: '3',
    title: 'Asking for Directions',
    description: 'Navigate the city with confidence.',
    language: 'korean',
    level: 'A1',
    topic: 'Travel',
    duration: 6,
    completed: false,
    progress: 0,
    lines: [
      { id: '3-1', speaker: 'You', text: '실례합니다.', translation: 'Excuse me.', audioUrl: '' },
      { id: '3-2', speaker: 'Local', text: '네, 무슨 일이세요?', translation: 'Yes, what is it?', audioUrl: '' },
      { id: '3-3', speaker: 'You', text: '지하철역이 어디에 있어요?', translation: 'Where is the subway station?', audioUrl: '' },
      { id: '3-4', speaker: 'Local', text: '직진하세요. 오른쪽에 있어요.', translation: 'Go straight. It\'s on the right.', audioUrl: '' },
    ],
  },
  {
    id: '4',
    title: 'Job Interview Practice',
    description: 'Prepare for technical interviews in English.',
    language: 'english',
    level: 'B2',
    topic: 'Business',
    duration: 15,
    completed: false,
    progress: 25,
    lines: [
      { id: '4-1', speaker: 'Interviewer', text: 'Tell me about your experience with React.', translation: 'Tell me about your experience with React.', audioUrl: '' },
      { id: '4-2', speaker: 'You', text: 'I have three years of experience building web applications with React.', translation: 'I have three years of experience building web applications with React.', audioUrl: '' },
      { id: '4-3', speaker: 'Interviewer', text: 'Can you describe a challenging project you worked on?', translation: 'Can you describe a challenging project you worked on?', audioUrl: '' },
    ],
  },
  {
    id: '5',
    title: 'Shopping at a Market',
    description: 'Learn to bargain and buy at local markets.',
    language: 'chinese',
    level: 'A2',
    topic: 'Shopping',
    duration: 10,
    completed: false,
    progress: 0,
    lines: [
      { id: '5-1', speaker: 'Vendor', text: '欢迎光临！', translation: 'Welcome!', audioUrl: '' },
      { id: '5-2', speaker: 'You', text: '这个多少钱？', translation: 'How much is this?', audioUrl: '' },
      { id: '5-3', speaker: 'Vendor', text: '五十块。', translation: 'Fifty yuan.', audioUrl: '' },
      { id: '5-4', speaker: 'You', text: '太贵了，便宜一点吧。', translation: 'Too expensive, can you lower the price?', audioUrl: '' },
    ],
  },
];

export const mockFlashcards: Flashcard[] = [
  {
    id: 'f1',
    lessonId: '1',
    word: 'おはよう',
    phrase: 'おはようございます',
    exampleSentence: '毎朝、おはようございますと言います。',
    translation: 'Good morning (polite)',
    mastered: true,
  },
  {
    id: 'f2',
    lessonId: '1',
    word: '天気',
    phrase: 'いい天気',
    exampleSentence: '今日はいい天気ですね。',
    translation: 'Weather / Nice weather',
    mastered: false,
  },
  {
    id: 'f3',
    lessonId: '2',
    word: 'メニュー',
    phrase: 'メニューをお願いします',
    exampleSentence: 'すみません、メニューをお願いします。',
    translation: 'Menu / May I have the menu',
    mastered: false,
  },
];

export const mockWeakSentences: WeakSentence[] = [
  {
    id: 'w1',
    sentence: 'ラーメンをください',
    translation: 'I\'ll have the ramen, please',
    lessonId: '2',
    lessonTitle: 'Ordering at a Restaurant',
    errorType: 'Pronunciation',
    timestamp: new Date(),
  },
  {
    id: 'w2',
    sentence: '지하철역이 어디에 있어요?',
    translation: 'Where is the subway station?',
    lessonId: '3',
    lessonTitle: 'Asking for Directions',
    errorType: 'Grammar',
    timestamp: new Date(),
  },
];
