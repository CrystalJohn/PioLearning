import { motion } from 'framer-motion';
import { Languages, BookOpen, FileText, Users, Clock, TrendingUp, PieChart, Bot, DollarSign, Zap, BarChart3, Trophy, AlertTriangle, Plus } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useNavigate } from 'react-router-dom';
import { 
  useAdminStats, 
  useRecentActivity, 
  useUserProgressStats, 
  useCoursesByLanguage, 
  useLessonsCompletionStats,
  useAIUsageStats,
  useAIUsageByDate,
  useAIUsageByType,
  usePopularLessons,
  useUserAccessByHour,
  useLessonsPerLanguage,
} from '@/hooks/useAdminData';
import { formatDistanceToNow } from 'date-fns';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  Legend,
  LineChart,
  Line,
} from 'recharts';

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--warning))', 'hsl(var(--destructive))'];
const LANG_COLORS = ['hsl(var(--lang-japanese))', 'hsl(var(--lang-chinese))', 'hsl(var(--lang-korean))', 'hsl(var(--lang-english))'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { data: stats, isLoading: statsLoading } = useAdminStats();
  const { data: activity, isLoading: activityLoading } = useRecentActivity();
  const { data: progressStats, isLoading: progressLoading } = useUserProgressStats();
  const { data: coursesByLanguage, isLoading: coursesLoading } = useCoursesByLanguage();
  const { data: lessonsStats, isLoading: lessonsStatsLoading } = useLessonsCompletionStats();
  const { data: aiStats, isLoading: aiStatsLoading } = useAIUsageStats();
  const { data: aiUsageByDate, isLoading: aiUsageByDateLoading } = useAIUsageByDate(30);
  const { data: aiUsageByType, isLoading: aiUsageByTypeLoading } = useAIUsageByType();
  const { data: popularLessons, isLoading: popularLessonsLoading } = usePopularLessons();
  const { data: userAccessByHour, isLoading: userAccessLoading } = useUserAccessByHour();
  const { data: lessonsPerLanguage, isLoading: lessonsPerLanguageLoading } = useLessonsPerLanguage();

  // Find languages with few lessons (less than 5)
  const languagesNeedingLessons = (lessonsPerLanguage || []).filter(l => l.lesson_count < 5);
  
  // Find peak access hour
  const peakHour = (userAccessByHour || []).reduce((max, current) => 
    current.access_count > max.access_count ? current : max, 
    { hour: 0, label: '00:00', access_count: 0 }
  );

  const mainStatCards = [
    { label: 'Total Users', value: stats?.userCount || 0, icon: Users, color: 'text-primary', bgColor: 'bg-primary/10' },
    { label: 'Languages', value: stats?.languageCount || 0, icon: Languages, color: 'text-lang-japanese', bgColor: 'bg-lang-japanese/10' },
    { label: 'Courses', value: stats?.courseCount || 0, icon: BookOpen, color: 'text-lang-english', bgColor: 'bg-lang-english/10' },
    { label: 'Lessons', value: stats?.lessonCount || 0, icon: FileText, color: 'text-lang-korean', bgColor: 'bg-lang-korean/10' },
  ];

  const aiStatCards = [
    { 
      label: 'AI Requests', 
      value: aiStats?.total_requests || 0, 
      subValue: `${aiStats?.requests_today || 0} today`,
      icon: Bot, 
      color: 'text-secondary',
      bgColor: 'bg-secondary/10',
    },
    { 
      label: 'Total Tokens', 
      value: `${(((aiStats?.total_tokens_input || 0) + (aiStats?.total_tokens_output || 0)) / 1000).toFixed(1)}K`, 
      subValue: `In: ${((aiStats?.total_tokens_input || 0) / 1000).toFixed(1)}K / Out: ${((aiStats?.total_tokens_output || 0) / 1000).toFixed(1)}K`,
      icon: Zap, 
      color: 'text-warning',
      bgColor: 'bg-warning/10',
    },
    { 
      label: 'Total Cost', 
      value: `$${Number(aiStats?.total_cost_usd || 0).toFixed(2)}`, 
      subValue: `$${Number(aiStats?.cost_today || 0).toFixed(2)} today`,
      icon: DollarSign, 
      color: 'text-success',
      bgColor: 'bg-success/10',
    },
  ];

  const lessonStatusData = lessonsStats ? [
    { name: 'Published', value: lessonsStats.published },
    { name: 'Draft', value: lessonsStats.unpublished },
    { name: 'Completed', value: lessonsStats.completed },
  ] : [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-foreground">Dashboard</h1>
        <p className="text-muted-foreground text-sm mt-1">Overview of your language learning platform</p>
      </div>

      {/* Lesson Reminder Alert */}
      {languagesNeedingLessons.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <Card className="border-warning/50 bg-warning/5">
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="p-2 rounded-lg bg-warning/20 text-warning">
                  <AlertTriangle className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium text-foreground">Thêm bài học</h3>
                  <p className="text-sm text-muted-foreground mt-1">
                    Các ngôn ngữ sau cần thêm bài học:
                  </p>
                  <div className="flex flex-wrap gap-2 mt-3">
                    {languagesNeedingLessons.map((lang) => (
                      <Badge 
                        key={lang.language_id} 
                        variant="outline" 
                        className="flex items-center gap-1.5 border-warning/50 text-warning"
                      >
                        {lang.language_name}
                        <span className="text-xs opacity-70">({lang.lesson_count} bài học)</span>
                      </Badge>
                    ))}
                  </div>
                  <Button 
                    size="sm" 
                    className="mt-3"
                    onClick={() => navigate('/admin/lessons')}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Thêm bài học
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {mainStatCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="glass-card border-border/30 hover:border-border/50 transition-colors">
              <CardContent className="p-5">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                    <p className="text-3xl font-bold text-foreground mt-1">
                      {statsLoading ? '—' : stat.value.toLocaleString()}
                    </p>
                  </div>
                  <div className={`p-3 rounded-xl ${stat.bgColor} ${stat.color}`}>
                    <stat.icon className="h-6 w-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* AI Usage Stats */}
      <div>
        <h2 className="text-lg font-semibold text-foreground mb-4 flex items-center gap-2">
          <Bot className="h-5 w-5 text-secondary" />
          AI Usage Overview
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {aiStatCards.map((stat, index) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
            >
              <Card className="glass-card border-border/30 hover:border-border/50 transition-colors">
                <CardContent className="p-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">{stat.label}</p>
                      <p className="text-2xl font-bold text-foreground mt-1">
                        {aiStatsLoading ? '—' : stat.value}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{stat.subValue}</p>
                    </div>
                    <div className={`p-3 rounded-xl ${stat.bgColor} ${stat.color}`}>
                      <stat.icon className="h-5 w-5" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* AI Usage Over Time */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <BarChart3 className="h-4 w-4 text-secondary" />
                AI Usage (Last 30 Days)
              </CardTitle>
            </CardHeader>
            <CardContent>
              {aiUsageByDateLoading ? (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  Loading...
                </div>
              ) : !aiUsageByDate || aiUsageByDate.length === 0 ? (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  No AI usage data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={aiUsageByDate}>
                    <defs>
                      <linearGradient id="colorRequests" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--secondary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--secondary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="requests" 
                      stroke="hsl(var(--secondary))" 
                      fillOpacity={1} 
                      fill="url(#colorRequests)" 
                      name="Requests"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* AI Usage by Type */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.35 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <PieChart className="h-4 w-4 text-warning" />
                AI Usage by Type
              </CardTitle>
            </CardHeader>
            <CardContent>
              {aiUsageByTypeLoading ? (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  Loading...
                </div>
              ) : !aiUsageByType || aiUsageByType.length === 0 ? (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  No usage data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <RechartsPieChart>
                    <Pie
                      data={aiUsageByType}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={90}
                      paddingAngle={5}
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                      labelLine={false}
                    >
                      {aiUsageByType.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                      formatter={(value: any, name: string, props: any) => [
                        `${value} requests ($${props.payload.cost?.toFixed(2) || '0.00'})`,
                        name
                      ]}
                    />
                  </RechartsPieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* User Access by Hour Chart */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.38 }}
      >
        <Card className="glass-card border-border/30">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                Thời gian truy cập (30 ngày qua)
              </CardTitle>
              {peakHour.access_count > 0 && (
                <Badge variant="secondary" className="text-xs">
                  Cao điểm: {peakHour.label} ({peakHour.access_count} lượt)
                </Badge>
              )}
            </div>
          </CardHeader>
          <CardContent>
            {userAccessLoading ? (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                Loading...
              </div>
            ) : !userAccessByHour || userAccessByHour.every(h => h.access_count === 0) ? (
              <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                Chưa có dữ liệu truy cập
              </div>
            ) : (
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={userAccessByHour}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                  <XAxis 
                    dataKey="label" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={10} 
                    tickLine={false}
                    interval={2}
                  />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'hsl(var(--card))', 
                      border: '1px solid hsl(var(--border))',
                      borderRadius: '8px',
                    }}
                    formatter={(value: number) => [`${value} lượt truy cập`, 'Số lượng']}
                  />
                  <Bar 
                    dataKey="access_count" 
                    radius={[4, 4, 0, 0]}
                    fill="hsl(var(--primary))"
                  />
                </BarChart>
              </ResponsiveContainer>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Popular Lessons & User Progress Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Popular Lessons */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Trophy className="h-4 w-4 text-warning" />
                Most Popular Lessons
              </CardTitle>
            </CardHeader>
            <CardContent>
              {popularLessonsLoading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : !popularLessons || popularLessons.length === 0 ? (
                <p className="text-sm text-muted-foreground">No lesson data yet</p>
              ) : (
                <div className="space-y-3">
                  {popularLessons.slice(0, 5).map((lesson: any, index: number) => (
                    <div
                      key={lesson.id}
                      className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold
                          ${index === 0 ? 'bg-warning/20 text-warning' : 
                            index === 1 ? 'bg-muted text-muted-foreground' : 
                            index === 2 ? 'bg-orange-500/20 text-orange-500' : 'bg-muted/50 text-muted-foreground'}`}
                        >
                          {index + 1}
                        </div>
                        <div>
                          <p className="text-sm font-medium text-foreground">{lesson.title}</p>
                          <p className="text-xs text-muted-foreground">{lesson.course_title} • {lesson.language_name}</p>
                        </div>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {lesson.completion_count} completions
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* User Progress Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-primary" />
                User Progress Over Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              {progressLoading ? (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  Loading...
                </div>
              ) : !progressStats || progressStats.length === 0 ? (
                <div className="h-[250px] flex items-center justify-center text-muted-foreground">
                  No progress data yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={250}>
                  <AreaChart data={progressStats}>
                    <defs>
                      <linearGradient id="colorXp" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="date" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} />
                    <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Area 
                      type="monotone" 
                      dataKey="xp" 
                      stroke="hsl(var(--primary))" 
                      fillOpacity={1} 
                      fill="url(#colorXp)" 
                      name="XP Earned"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Bottom Row */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Courses by Language */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <PieChart className="h-4 w-4 text-lang-english" />
                Courses by Language
              </CardTitle>
            </CardHeader>
            <CardContent>
              {coursesLoading ? (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  Loading...
                </div>
              ) : !coursesByLanguage || coursesByLanguage.length === 0 ? (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  No courses yet
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <RechartsPieChart>
                    <Pie
                      data={coursesByLanguage}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {coursesByLanguage.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={LANG_COLORS[index % LANG_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Legend />
                  </RechartsPieChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Lessons Overview */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.55 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <FileText className="h-4 w-4 text-lang-korean" />
                Lessons Overview
              </CardTitle>
            </CardHeader>
            <CardContent>
              {lessonsStatsLoading ? (
                <div className="h-[200px] flex items-center justify-center text-muted-foreground">
                  Loading...
                </div>
              ) : (
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={lessonStatusData} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                    <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                    <Tooltip 
                      contentStyle={{ 
                        backgroundColor: 'hsl(var(--card))', 
                        border: '1px solid hsl(var(--border))',
                        borderRadius: '8px',
                      }}
                    />
                    <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                      {lessonStatusData.map((_, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={index === 0 ? 'hsl(var(--success))' : index === 1 ? 'hsl(var(--warning))' : 'hsl(var(--primary))'}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6 }}
        >
          <Card className="glass-card border-border/30">
            <CardHeader className="pb-3">
              <CardTitle className="text-base font-medium flex items-center gap-2">
                <Clock className="h-4 w-4 text-muted-foreground" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="max-h-[232px] overflow-y-auto">
              {activityLoading ? (
                <p className="text-sm text-muted-foreground">Loading...</p>
              ) : activity?.length === 0 ? (
                <p className="text-sm text-muted-foreground">No recent activity</p>
              ) : (
                <div className="space-y-2">
                  {activity?.slice(0, 6).map((item) => (
                    <div
                      key={`${item.type}-${item.id}`}
                      className="flex items-center justify-between py-2 border-b border-border/30 last:border-0"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`p-1.5 rounded ${item.type === 'course' ? 'bg-lang-english/10 text-lang-english' : 'bg-lang-korean/10 text-lang-korean'}`}>
                          {item.type === 'course' ? <BookOpen className="h-3 w-3" /> : <FileText className="h-3 w-3" />}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-foreground truncate max-w-[120px]">{item.title}</p>
                          <p className="text-[10px] text-muted-foreground capitalize">{item.type}</p>
                        </div>
                      </div>
                      <p className="text-[10px] text-muted-foreground">
                        {formatDistanceToNow(new Date(item.updated_at), { addSuffix: true })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  );
}
