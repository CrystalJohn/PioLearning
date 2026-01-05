import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Plus, Pencil, Trash2, GripVertical, Settings } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  useLessons,
  useCourses,
  useCreateLesson,
  useUpdateLesson,
  useDeleteLesson,
  useReorderLessons,
  Lesson,
} from '@/hooks/useAdminData';

export default function AdminLessons() {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const selectedCourseId = searchParams.get('course') || '';

  const { data: courses = [] } = useCourses();
  const { data: lessons = [], isLoading } = useLessons(selectedCourseId || undefined);
  const createLesson = useCreateLesson();
  const updateLesson = useUpdateLesson();
  const deleteLesson = useDeleteLesson();
  const reorderLessons = useReorderLessons();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<Lesson | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    course_id: '',
    title: '',
    order_index: 0,
    estimated_minutes: 15,
    is_published: false,
  });

  const filteredLessons = selectedCourseId
    ? lessons.filter((l) => l.course_id === selectedCourseId)
    : lessons;

  const openCreate = () => {
    setEditingLesson(null);
    const maxOrder = Math.max(0, ...filteredLessons.map((l) => l.order_index));
    setFormData({
      course_id: selectedCourseId || courses[0]?.id || '',
      title: '',
      order_index: maxOrder + 1,
      estimated_minutes: 15,
      is_published: false,
    });
    setDialogOpen(true);
  };

  const openEdit = (lesson: Lesson) => {
    setEditingLesson(lesson);
    setFormData({
      course_id: lesson.course_id,
      title: lesson.title,
      order_index: lesson.order_index,
      estimated_minutes: lesson.estimated_minutes || 15,
      is_published: lesson.is_published,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (editingLesson) {
      await updateLesson.mutateAsync({ id: editingLesson.id, ...formData });
    } else {
      await createLesson.mutateAsync(formData);
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (deletingId) {
      await deleteLesson.mutateAsync(deletingId);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const moveLesson = async (index: number, direction: 'up' | 'down') => {
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    if (newIndex < 0 || newIndex >= filteredLessons.length) return;

    const reordered = [...filteredLessons];
    [reordered[index], reordered[newIndex]] = [reordered[newIndex], reordered[index]];

    await reorderLessons.mutateAsync(
      reordered.map((lesson, i) => ({ id: lesson.id, order_index: i }))
    );
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Lessons</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage lessons for each course</p>
        </div>
        <Button onClick={openCreate} size="sm" disabled={courses.length === 0}>
          <Plus className="h-4 w-4 mr-2" />
          Add Lesson
        </Button>
      </div>

      {/* Course Filter */}
      <div className="flex items-center gap-4">
        <div className="w-64">
          <Select
            value={selectedCourseId}
            onValueChange={(value) => {
              if (value === 'all') {
                setSearchParams({});
              } else {
                setSearchParams({ course: value });
              }
            }}
          >
            <SelectTrigger>
              <SelectValue placeholder="All courses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All courses</SelectItem>
              {courses.map((course) => (
                <SelectItem key={course.id} value={course.id}>
                  {course.title}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Lessons List */}
      <div className="rounded-lg border border-border/50 overflow-hidden">
        {isLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading...</div>
        ) : filteredLessons.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground">
            {selectedCourseId ? 'No lessons in this course' : 'Select a course to view lessons'}
          </div>
        ) : (
          <div className="divide-y divide-border/50">
            {filteredLessons.map((lesson, index) => (
              <div
                key={lesson.id}
                className="flex items-center gap-4 p-4 bg-card/50 hover:bg-muted/30 transition-colors"
              >
                <div className="flex flex-col gap-0.5">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={() => moveLesson(index, 'up')}
                    disabled={index === 0}
                  >
                    <GripVertical className="h-3 w-3 rotate-180" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-5 w-5"
                    onClick={() => moveLesson(index, 'down')}
                    disabled={index === filteredLessons.length - 1}
                  >
                    <GripVertical className="h-3 w-3" />
                  </Button>
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground font-mono">
                      #{lesson.order_index + 1}
                    </span>
                    <h3 className="font-medium text-foreground truncate">{lesson.title}</h3>
                    <Badge variant={lesson.is_published ? 'default' : 'secondary'} className="text-[10px]">
                      {lesson.is_published ? 'Published' : 'Draft'}
                    </Badge>
                  </div>
                  {lesson.estimated_minutes && (
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {lesson.estimated_minutes} min
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => navigate(`/admin/lessons/${lesson.id}/builder`)}
                  >
                    <Settings className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" onClick={() => openEdit(lesson)}>
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => {
                      setDeletingId(lesson.id);
                      setDeleteDialogOpen(true);
                    }}
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingLesson ? 'Edit Lesson' : 'Add Lesson'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Course</Label>
              <Select
                value={formData.course_id}
                onValueChange={(value) => setFormData({ ...formData, course_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select course" />
                </SelectTrigger>
                <SelectContent>
                  {courses.map((course) => (
                    <SelectItem key={course.id} value={course.id}>
                      {course.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="Lesson title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="minutes">Estimated Minutes</Label>
              <Input
                id="minutes"
                type="number"
                min={1}
                value={formData.estimated_minutes}
                onChange={(e) =>
                  setFormData({ ...formData, estimated_minutes: parseInt(e.target.value) || 15 })
                }
              />
            </div>
            <div className="flex items-center justify-between">
              <Label htmlFor="published">Published</Label>
              <Switch
                id="published"
                checked={formData.is_published}
                onCheckedChange={(checked) => setFormData({ ...formData, is_published: checked })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createLesson.isPending || updateLesson.isPending}
            >
              {editingLesson ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Lesson</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently delete this lesson and all its sections and exercises.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
