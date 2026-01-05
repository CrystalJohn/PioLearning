import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import {
  Flame,
  Zap,
  Clock,
  BookCheck,
  TrendingUp,
  ChevronRight,
  AlertCircle,
  Target,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useUser } from '@/contexts/UserContext';
import { mockLessons, mockWeakSentences, languageConfig, levelConfig } from '@/lib/data';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3 } },
};

export default function DashboardPage() {
  const { user } = useUser();

  const stats = {
    xp: user?.xp || 0,
    streak: user?.streak || 0,
    minutesStudied: user?.minutesStudied || 0,
    lessonsCompleted: user?.lessonsCompleted || 0,
  };

  const recommendedLessons = mockLessons.filter((l) => l.progress < 100).slice(0, 4);
  const inProgressLessons = mockLessons.filter((l) => l.progress > 0 && l.progress < 100);

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-8 max-w-7xl mx-auto px-4 lg:px-8"
    >
      {/* Header */}
      <motion.div variants={itemVariants} className="space-y-2">
        <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-foreground">
          Welcome back, {user?.name?.split(' ')[0] || 'Learner'}
        </h1>
        <p className="text-muted-foreground text-base lg:text-lg">
          You're on a {stats.streak}-day streak. Keep it going!
        </p>
      </motion.div>

      {/* Stats Grid */}
      <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        {/* XP Card */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 lg:p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-primary/15 backdrop-blur-sm flex items-center justify-center">
              <Zap className="w-6 h-6 lg:w-7 lg:h-7 text-primary" />
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
                {stats.xp.toLocaleString()}
              </p>
              <p className="text-xs lg:text-sm text-muted-foreground uppercase tracking-wide">Total XP</p>
            </div>
          </div>
        </div>

        {/* Streak Card - Featured */}
        <div className="glass-card glass-card-hover rounded-2xl relative overflow-hidden p-5 lg:p-6">
          <div className="absolute inset-0 bg-gradient-to-br from-warning/10 to-transparent" />
          <div className="relative flex items-center gap-4">
            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-warning/15 backdrop-blur-sm flex items-center justify-center">
              <Flame className="w-6 h-6 lg:w-7 lg:h-7 text-warning" />
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
                {stats.streak}
              </p>
              <p className="text-xs lg:text-sm text-muted-foreground uppercase tracking-wide">Day Streak</p>
            </div>
          </div>
        </div>

        {/* Minutes Card */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 lg:p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-secondary/15 backdrop-blur-sm flex items-center justify-center">
              <Clock className="w-6 h-6 lg:w-7 lg:h-7 text-secondary" />
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
                {stats.minutesStudied}
              </p>
              <p className="text-xs lg:text-sm text-muted-foreground uppercase tracking-wide">Minutes</p>
            </div>
          </div>
        </div>

        {/* Lessons Card */}
        <div className="glass-card glass-card-hover rounded-2xl p-5 lg:p-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-success/15 backdrop-blur-sm flex items-center justify-center">
              <BookCheck className="w-6 h-6 lg:w-7 lg:h-7 text-success" />
            </div>
            <div>
              <p className="text-2xl lg:text-3xl font-bold text-foreground tracking-tight">
                {stats.lessonsCompleted}
              </p>
              <p className="text-xs lg:text-sm text-muted-foreground uppercase tracking-wide">Lessons</p>
            </div>
          </div>
        </div>
      </motion.div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Continue Learning - Takes more space */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <div className="glass-card rounded-2xl overflow-hidden h-full">
            <div className="flex items-center justify-between p-5 lg:p-6 border-b border-border/30">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-primary" />
                <h2 className="font-semibold text-lg text-foreground">Continue Learning</h2>
              </div>
              <Link to="/lessons">
                <Button variant="ghost" size="sm" className="text-sm gap-1">
                  View All
                  <ChevronRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
            <div className="p-4 lg:p-5">
              {inProgressLessons.length > 0 ? (
                <div className="space-y-2">
                  {inProgressLessons.map((lesson) => {
                    const langConfig = languageConfig[lesson.language];
                    return (
                      <Link key={lesson.id} to={`/lessons/${lesson.id}`}>
                        <div className="flex items-center gap-4 p-4 rounded-xl hover:bg-muted/30 transition-colors group">
                          <div className={`w-12 h-12 lg:w-14 lg:h-14 rounded-xl bg-muted/50 flex items-center justify-center text-2xl border-l-2 ${langConfig.borderClass}`}>
                            {langConfig.flag}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className={`text-base font-medium text-foreground truncate group-hover:${langConfig.accentClass} transition-colors`}>
                              {lesson.title}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-xs text-muted-foreground">
                                {levelConfig[lesson.level].name}
                              </span>
                              <span className="text-muted-foreground/30">·</span>
                              <span className="text-xs text-muted-foreground">
                                {lesson.duration} min
                              </span>
                            </div>
                          </div>
                          <div className="w-24 text-right">
                            <span className="text-sm font-medium text-foreground">
                              {lesson.progress}%
                            </span>
                            <Progress value={lesson.progress} size="sm" className="mt-2" />
                          </div>
                        </div>
                      </Link>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-16 text-muted-foreground">
                  <BookCheck className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p className="text-base">No lessons in progress</p>
                </div>
              )}
            </div>
          </div>
        </motion.div>

        {/* Recommended - Sidebar */}
        <motion.div variants={itemVariants}>
          <div className="glass-card rounded-2xl overflow-hidden h-full">
            <div className="flex items-center gap-3 p-5 lg:p-6 border-b border-border/30">
              <Target className="w-5 h-5 text-secondary" />
              <h2 className="font-semibold text-lg text-foreground">Recommended</h2>
            </div>
            <div className="p-4 lg:p-5">
              <div className="space-y-2">
                {recommendedLessons.map((lesson) => {
                  const langConfig = languageConfig[lesson.language];
                  return (
                    <Link key={lesson.id} to={`/lessons/${lesson.id}`}>
                      <div className="flex items-center gap-3 p-3 rounded-xl hover:bg-muted/30 transition-colors group">
                        <span className="text-2xl">{langConfig.flag}</span>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-foreground truncate group-hover:text-primary transition-colors">
                            {lesson.title}
                          </p>
                          <p className="text-xs text-muted-foreground">{lesson.topic}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground/50 group-hover:text-primary transition-colors" />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Weak Sentences - Sleek timeline style */}
      {mockWeakSentences.length > 0 && (
        <motion.div variants={itemVariants}>
          <div className="glass-card rounded-2xl overflow-hidden">
            <div className="flex items-center justify-between p-5 lg:p-6 border-b border-border/30">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-destructive" />
                <h2 className="font-semibold text-lg text-foreground">Practice These</h2>
              </div>
              <Badge variant="outline" className="text-xs border-destructive/30 text-destructive">
                {mockWeakSentences.length} weak
              </Badge>
            </div>
            <div className="p-5 lg:p-6">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockWeakSentences.map((item) => (
                  <Link key={item.id} to={`/lessons/${item.lessonId}`}>
                    <div className="group p-4 rounded-xl border border-border/50 hover:border-destructive/40 hover:bg-muted/20 transition-all">
                      <p className="text-base font-medium text-foreground group-hover:text-destructive transition-colors mb-1">
                        {item.sentence}
                      </p>
                      <p className="text-sm text-muted-foreground mb-3">{item.translation}</p>
                      <div className="flex items-center gap-2">
                        <Badge variant="outline" className="text-xs">
                          {item.errorType}
                        </Badge>
                        <span className="text-xs text-muted-foreground">{item.lessonTitle}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
