import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Search, Filter, Clock, Check, ChevronRight } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { mockLessons, languageConfig, levelConfig } from '@/lib/data';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0 },
};

export default function LessonsPage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [languageFilter, setLanguageFilter] = useState<string>('all');
  const [levelFilter, setLevelFilter] = useState<string>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');

  const topics = useMemo(() => {
    const allTopics = [...new Set(mockLessons.map((l) => l.topic))];
    return allTopics;
  }, []);

  const filteredLessons = useMemo(() => {
    return mockLessons.filter((lesson) => {
      const matchesSearch =
        lesson.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lesson.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLanguage = languageFilter === 'all' || lesson.language === languageFilter;
      const matchesLevel = levelFilter === 'all' || lesson.level === levelFilter;
      const matchesTopic = topicFilter === 'all' || lesson.topic === topicFilter;
      return matchesSearch && matchesLanguage && matchesLevel && matchesTopic;
    });
  }, [searchQuery, languageFilter, levelFilter, topicFilter]);

  const completedCount = filteredLessons.filter((l) => l.completed).length;

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="max-w-7xl mx-auto px-4 lg:px-8 space-y-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants}>
        <h1 className="text-3xl lg:text-4xl font-bold text-foreground mb-2">Lessons</h1>
        <p className="text-muted-foreground text-base lg:text-lg">
          {completedCount} of {filteredLessons.length} lessons completed
        </p>
      </motion.div>

      {/* English Learning Quick Access */}
      <motion.div variants={itemVariants}>
        <h2 className="text-lg font-semibold text-foreground mb-4">🇬🇧 English Special Topics</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Link to="/learn/phrasal-verbs">
            <Card variant="interactive" className="h-full group hover:border-primary/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-2xl">
                    📚
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      Phrasal Verbs
                    </h3>
                    <p className="text-sm text-muted-foreground">Cụm động từ thông dụng</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto group-hover:text-primary transition-colors" />
                </div>
              </CardContent>
            </Card>
          </Link>
          
          <Link to="/learn/idioms">
            <Card variant="interactive" className="h-full group hover:border-primary/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-accent/50 flex items-center justify-center text-2xl">
                    💬
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      Idioms
                    </h3>
                    <p className="text-sm text-muted-foreground">Thành ngữ tiếng Anh</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto group-hover:text-primary transition-colors" />
                </div>
              </CardContent>
            </Card>
          </Link>
          
          <Link to="/learn/pronunciation">
            <Card variant="interactive" className="h-full group hover:border-primary/50">
              <CardContent className="p-5">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl bg-secondary flex items-center justify-center text-2xl">
                    🎤
                  </div>
                  <div>
                    <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                      Pronunciation
                    </h3>
                    <p className="text-sm text-muted-foreground">Liên âm & Trọng âm</p>
                  </div>
                  <ChevronRight className="w-5 h-5 text-muted-foreground ml-auto group-hover:text-primary transition-colors" />
                </div>
              </CardContent>
            </Card>
          </Link>
        </div>
      </motion.div>

      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-wrap gap-4">
        <div className="relative flex-1 min-w-[250px] max-w-lg">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
          <Input
            placeholder="Search lessons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-base"
          />
        </div>

        <Select value={languageFilter} onValueChange={setLanguageFilter}>
          <SelectTrigger className="w-[160px] h-12">
            <SelectValue placeholder="Language" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Languages</SelectItem>
            {Object.entries(languageConfig).map(([key, lang]) => (
              <SelectItem key={key} value={key}>
                {lang.flag} {lang.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={levelFilter} onValueChange={setLevelFilter}>
          <SelectTrigger className="w-[150px] h-12">
            <SelectValue placeholder="Level" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Levels</SelectItem>
            {Object.entries(levelConfig).map(([key, level]) => (
              <SelectItem key={key} value={key}>
                {key} - {level.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select value={topicFilter} onValueChange={setTopicFilter}>
          <SelectTrigger className="w-[150px] h-12">
            <SelectValue placeholder="Topic" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Topics</SelectItem>
            {topics.map((topic) => (
              <SelectItem key={topic} value={topic}>
                {topic}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </motion.div>

      {/* Lessons Grid */}
      <motion.div variants={itemVariants} className="grid md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredLessons.map((lesson) => (
          <Link key={lesson.id} to={`/lessons/${lesson.id}`}>
            <Card variant="interactive" className="h-full group">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <span className="text-4xl">{languageConfig[lesson.language].flag}</span>
                  {lesson.completed && (
                    <div className="w-8 h-8 rounded-full bg-success/10 flex items-center justify-center">
                      <Check className="w-5 h-5 text-success" />
                    </div>
                  )}
                </div>

                <h3 className="font-semibold text-lg text-foreground mb-2 line-clamp-1 group-hover:text-primary transition-colors">
                  {lesson.title}
                </h3>
                <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
                  {lesson.description}
                </p>

                <div className="flex flex-wrap items-center gap-2 mb-5">
                  <Badge variant="level" className="text-xs">
                    {lesson.level}
                  </Badge>
                  <Badge variant="secondary" className="text-xs">
                    {lesson.topic}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Clock className="w-3.5 h-3.5" />
                    {lesson.duration} min
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex-1 mr-4">
                    <Progress value={lesson.progress} size="sm" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">{lesson.progress}%</span>
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </motion.div>

      {filteredLessons.length === 0 && (
        <motion.div variants={itemVariants} className="text-center py-20">
          <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
            <Filter className="w-10 h-10 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-semibold text-foreground mb-2">No lessons found</h3>
          <p className="text-muted-foreground text-base">Try adjusting your filters</p>
        </motion.div>
      )}
    </motion.div>
  );
}
