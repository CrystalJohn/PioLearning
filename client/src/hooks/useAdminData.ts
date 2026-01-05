import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { toast } from 'sonner';
import { Json } from '@/integrations/supabase/types';

// Types
export interface Language {
  id: string;
  code: string;
  name: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  language_id: string;
  title: string;
  slug: string;
  level: string;
  short_description: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  languages?: Language;
}

export interface Lesson {
  id: string;
  course_id: string;
  title: string;
  order_index: number;
  estimated_minutes: number | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
  courses?: Course;
}

export interface LessonSection {
  id: string;
  lesson_id: string;
  section_type: 'dialogue' | 'vocab' | 'quiz' | 'practice';
  title: string;
  order_index: number;
  content_json: Json;
  created_at: string;
  updated_at: string;
}

export interface Exercise {
  id: string;
  lesson_section_id: string;
  exercise_type: 'multiple_choice' | 'fill_in' | 'speaking';
  prompt_text: string;
  correct_answer: string | null;
  metadata_json: Json;
  order_index: number;
  created_at: string;
  updated_at: string;
}

export interface AudioFile {
  id: string;
  lesson_section_id: string | null;
  language_id: string;
  file_url: string;
  transcript: string | null;
  duration_seconds: number | null;
  created_at: string;
  updated_at: string;
  languages?: Language;
  lesson_sections?: LessonSection;
}

// Languages hooks
export function useLanguages() {
  return useQuery({
    queryKey: ['languages'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('languages')
        .select('*')
        .order('name');
      if (error) throw error;
      return data as Language[];
    },
  });
}

export function useCreateLanguage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (language: Omit<Language, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('languages')
        .insert(language)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success('Language created');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateLanguage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Language> & { id: string }) => {
      const { data, error } = await supabase
        .from('languages')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success('Language updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteLanguage() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('languages').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['languages'] });
      toast.success('Language deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

// Courses hooks
export function useCourses(languageId?: string) {
  return useQuery({
    queryKey: ['courses', languageId],
    queryFn: async () => {
      let query = supabase
        .from('courses')
        .select('*, languages(*)')
        .order('title');
      if (languageId) query = query.eq('language_id', languageId);
      const { data, error } = await query;
      if (error) throw error;
      return data as Course[];
    },
  });
}

export function useCourse(id: string) {
  return useQuery({
    queryKey: ['course', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('*, languages(*)')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data as Course | null;
    },
    enabled: !!id,
  });
}

export function useCreateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (course: Omit<Course, 'id' | 'created_at' | 'updated_at' | 'languages'>) => {
      const { data, error } = await supabase
        .from('courses')
        .insert(course)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course created');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Course> & { id: string }) => {
      const { languages, ...cleanUpdates } = updates;
      const { data, error } = await supabase
        .from('courses')
        .update(cleanUpdates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      queryClient.invalidateQueries({ queryKey: ['course'] });
      toast.success('Course updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteCourse() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('courses').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['courses'] });
      toast.success('Course deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

// Lessons hooks
export function useLessons(courseId?: string) {
  return useQuery({
    queryKey: ['lessons', courseId],
    queryFn: async () => {
      let query = supabase
        .from('lessons')
        .select('*, courses(*, languages(*))')
        .order('order_index');
      if (courseId) query = query.eq('course_id', courseId);
      const { data, error } = await query;
      if (error) throw error;
      return data as Lesson[];
    },
  });
}

export function useLesson(id: string) {
  return useQuery({
    queryKey: ['lesson', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('lessons')
        .select('*, courses(*, languages(*))')
        .eq('id', id)
        .maybeSingle();
      if (error) throw error;
      return data as Lesson | null;
    },
    enabled: !!id,
  });
}

export function useCreateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lesson: Omit<Lesson, 'id' | 'created_at' | 'updated_at' | 'courses'>) => {
      const { data, error } = await supabase
        .from('lessons')
        .insert(lesson)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
      toast.success('Lesson created');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Lesson> & { id: string }) => {
      const { courses, ...cleanUpdates } = updates;
      const { data, error } = await supabase
        .from('lessons')
        .update(cleanUpdates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
      queryClient.invalidateQueries({ queryKey: ['lesson'] });
      toast.success('Lesson updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteLesson() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lessons').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
      toast.success('Lesson deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useReorderLessons() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (lessons: { id: string; order_index: number }[]) => {
      const promises = lessons.map(({ id, order_index }) =>
        supabase.from('lessons').update({ order_index }).eq('id', id)
      );
      await Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lessons'] });
      toast.success('Lessons reordered');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

// Lesson Sections hooks
export function useLessonSections(lessonId?: string) {
  return useQuery({
    queryKey: ['lesson_sections', lessonId],
    queryFn: async () => {
      let query = supabase
        .from('lesson_sections')
        .select('*')
        .order('order_index');
      if (lessonId) query = query.eq('lesson_id', lessonId);
      const { data, error } = await query;
      if (error) throw error;
      return data as LessonSection[];
    },
    enabled: !!lessonId,
  });
}

export function useCreateLessonSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (section: Omit<LessonSection, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('lesson_sections')
        .insert(section)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson_sections'] });
      toast.success('Section created');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateLessonSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<LessonSection> & { id: string }) => {
      const { data, error } = await supabase
        .from('lesson_sections')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson_sections'] });
      toast.success('Section updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteLessonSection() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('lesson_sections').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['lesson_sections'] });
      toast.success('Section deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

// Exercises hooks
export function useExercises(sectionId?: string) {
  return useQuery({
    queryKey: ['exercises', sectionId],
    queryFn: async () => {
      let query = supabase
        .from('exercises')
        .select('*')
        .order('order_index');
      if (sectionId) query = query.eq('lesson_section_id', sectionId);
      const { data, error } = await query;
      if (error) throw error;
      return data as Exercise[];
    },
    enabled: !!sectionId,
  });
}

export function useCreateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (exercise: Omit<Exercise, 'id' | 'created_at' | 'updated_at'>) => {
      const { data, error } = await supabase
        .from('exercises')
        .insert(exercise)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      toast.success('Exercise created');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<Exercise> & { id: string }) => {
      const { data, error } = await supabase
        .from('exercises')
        .update(updates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      toast.success('Exercise updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteExercise() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('exercises').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['exercises'] });
      toast.success('Exercise deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

// Audio Files hooks
export function useAudioFiles(languageId?: string) {
  return useQuery({
    queryKey: ['audio_files', languageId],
    queryFn: async () => {
      let query = supabase
        .from('audio_files')
        .select('*, languages(*), lesson_sections(*)')
        .order('created_at', { ascending: false });
      if (languageId) query = query.eq('language_id', languageId);
      const { data, error } = await query;
      if (error) throw error;
      return data as AudioFile[];
    },
  });
}

export function useCreateAudioFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (audioFile: Omit<AudioFile, 'id' | 'created_at' | 'updated_at' | 'languages' | 'lesson_sections'>) => {
      const { data, error } = await supabase
        .from('audio_files')
        .insert(audioFile)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audio_files'] });
      toast.success('Audio file created');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useUpdateAudioFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, ...updates }: Partial<AudioFile> & { id: string }) => {
      const { languages, lesson_sections, ...cleanUpdates } = updates;
      const { data, error } = await supabase
        .from('audio_files')
        .update(cleanUpdates)
        .eq('id', id)
        .select()
        .single();
      if (error) throw error;
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audio_files'] });
      toast.success('Audio file updated');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useDeleteAudioFile() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('audio_files').delete().eq('id', id);
      if (error) throw error;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['audio_files'] });
      toast.success('Audio file deleted');
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

// Admin stats
export function useAdminStats() {
  return useQuery({
    queryKey: ['admin_stats'],
    queryFn: async () => {
      const [languages, courses, lessons, profiles] = await Promise.all([
        supabase.from('languages').select('id', { count: 'exact' }),
        supabase.from('courses').select('id', { count: 'exact' }),
        supabase.from('lessons').select('id', { count: 'exact' }),
        supabase.from('profiles').select('id', { count: 'exact' }),
      ]);

      return {
        languageCount: languages.count || 0,
        courseCount: courses.count || 0,
        lessonCount: lessons.count || 0,
        userCount: profiles.count || 0,
      };
    },
  });
}

export function useRecentActivity() {
  return useQuery({
    queryKey: ['recent_activity'],
    queryFn: async () => {
      const [courses, lessons] = await Promise.all([
        supabase
          .from('courses')
          .select('id, title, updated_at')
          .order('updated_at', { ascending: false })
          .limit(5),
        supabase
          .from('lessons')
          .select('id, title, updated_at')
          .order('updated_at', { ascending: false })
          .limit(5),
      ]);

      const items = [
        ...(courses.data || []).map(c => ({ ...c, type: 'course' as const })),
        ...(lessons.data || []).map(l => ({ ...l, type: 'lesson' as const })),
      ];

      return items.sort((a, b) => 
        new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()
      ).slice(0, 10);
    },
  });
}

// User progress stats for charts
export function useUserProgressStats() {
  return useQuery({
    queryKey: ['user_progress_stats'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('user_progress')
        .select('completed_at, xp_earned, lesson_id')
        .order('completed_at', { ascending: true });
      
      if (error) throw error;
      
      // Group by date for chart
      const dailyStats: Record<string, { lessons: number; xp: number }> = {};
      
      (data || []).forEach(progress => {
        const date = new Date(progress.completed_at).toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric' 
        });
        if (!dailyStats[date]) {
          dailyStats[date] = { lessons: 0, xp: 0 };
        }
        dailyStats[date].lessons += 1;
        dailyStats[date].xp += progress.xp_earned;
      });
      
      return Object.entries(dailyStats).map(([date, stats]) => ({
        date,
        lessons: stats.lessons,
        xp: stats.xp,
      }));
    },
  });
}

// Courses by language for pie chart
export function useCoursesByLanguage() {
  return useQuery({
    queryKey: ['courses_by_language'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('courses')
        .select('language_id, languages(name)');
      
      if (error) throw error;
      
      const languageCounts: Record<string, number> = {};
      
      (data || []).forEach(course => {
        const langName = (course.languages as any)?.name || 'Unknown';
        languageCounts[langName] = (languageCounts[langName] || 0) + 1;
      });
      
      return Object.entries(languageCounts).map(([name, value]) => ({
        name,
        value,
      }));
    },
  });
}

// Lessons completion stats
export function useLessonsCompletionStats() {
  return useQuery({
    queryKey: ['lessons_completion_stats'],
    queryFn: async () => {
      const [published, unpublished, totalProgress] = await Promise.all([
        supabase.from('lessons').select('id', { count: 'exact' }).eq('is_published', true),
        supabase.from('lessons').select('id', { count: 'exact' }).eq('is_published', false),
        supabase.from('user_progress').select('lesson_id'),
      ]);
      
      const uniqueCompletedLessons = new Set((totalProgress.data || []).map(p => p.lesson_id)).size;
      
      return {
        published: published.count || 0,
        unpublished: unpublished.count || 0,
        completed: uniqueCompletedLessons,
      };
    },
  });
}

// AI Usage Stats
export function useAIUsageStats() {
  return useQuery({
    queryKey: ['ai_usage_stats'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_ai_usage_stats');
      if (error) throw error;
      return data?.[0] || {
        total_requests: 0,
        total_tokens_input: 0,
        total_tokens_output: 0,
        total_cost_usd: 0,
        requests_today: 0,
        cost_today: 0,
      };
    },
  });
}

// AI Usage by Date for charts
export function useAIUsageByDate(daysAgo: number = 30) {
  return useQuery({
    queryKey: ['ai_usage_by_date', daysAgo],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_ai_usage_by_date', { days_ago: daysAgo });
      if (error) throw error;
      return (data || []).map((item: any) => ({
        date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        requests: Number(item.requests) || 0,
        tokens: Number(item.tokens) || 0,
        cost: Number(item.cost) || 0,
      }));
    },
  });
}

// AI Usage by Session Type
export function useAIUsageByType() {
  return useQuery({
    queryKey: ['ai_usage_by_type'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_ai_usage_by_type');
      if (error) throw error;
      return (data || []).map((item: any) => ({
        name: item.session_type || 'Unknown',
        value: Number(item.request_count) || 0,
        cost: Number(item.total_cost) || 0,
      }));
    },
  });
}

// Popular Lessons
export function usePopularLessons() {
  return useQuery({
    queryKey: ['popular_lessons'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_popular_lessons');
      if (error) throw error;
      return data || [];
    },
  });
}

// User Access by Hour
export function useUserAccessByHour() {
  return useQuery({
    queryKey: ['user_access_by_hour'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_user_access_by_hour');
      if (error) throw error;
      // Fill in missing hours with 0
      const hourlyData = Array.from({ length: 24 }, (_, hour) => ({
        hour,
        label: `${hour.toString().padStart(2, '0')}:00`,
        access_count: 0,
      }));
      (data || []).forEach((item: any) => {
        if (item.hour >= 0 && item.hour < 24) {
          hourlyData[item.hour].access_count = Number(item.access_count) || 0;
        }
      });
      return hourlyData;
    },
  });
}

// Lessons per Language (for reminder alerts)
export function useLessonsPerLanguage() {
  return useQuery({
    queryKey: ['lessons_per_language'],
    queryFn: async () => {
      const { data, error } = await supabase.rpc('get_lessons_per_language');
      if (error) throw error;
      return (data || []).map((item: any) => ({
        language_id: item.language_id,
        language_name: item.language_name,
        lesson_count: Number(item.lesson_count) || 0,
      }));
    },
  });
}
