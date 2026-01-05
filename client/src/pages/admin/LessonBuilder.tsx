import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Pencil, Trash2, GripVertical, ChevronDown, ChevronRight } from 'lucide-react';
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
import { Textarea } from '@/components/ui/textarea';
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from '@/components/ui/collapsible';
import {
  useLesson,
  useLessonSections,
  useExercises,
  useCreateLessonSection,
  useUpdateLessonSection,
  useDeleteLessonSection,
  useCreateExercise,
  useUpdateExercise,
  useDeleteExercise,
  LessonSection,
  Exercise,
} from '@/hooks/useAdminData';

const sectionTypes = ['dialogue', 'vocab', 'quiz', 'practice'] as const;
const exerciseTypes = ['multiple_choice', 'fill_in', 'speaking'] as const;

export default function LessonBuilder() {
  const { lessonId } = useParams<{ lessonId: string }>();
  const navigate = useNavigate();

  const { data: lesson, isLoading: lessonLoading } = useLesson(lessonId || '');
  const { data: sections = [], isLoading: sectionsLoading } = useLessonSections(lessonId);

  const createSection = useCreateLessonSection();
  const updateSection = useUpdateLessonSection();
  const deleteSection = useDeleteLessonSection();
  const createExercise = useCreateExercise();
  const updateExercise = useUpdateExercise();
  const deleteExercise = useDeleteExercise();

  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set());
  const [sectionDialogOpen, setSectionDialogOpen] = useState(false);
  const [exerciseDialogOpen, setExerciseDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);

  const [editingSection, setEditingSection] = useState<LessonSection | null>(null);
  const [editingExercise, setEditingExercise] = useState<Exercise | null>(null);
  const [currentSectionId, setCurrentSectionId] = useState<string | null>(null);
  const [deletingItem, setDeletingItem] = useState<{ type: 'section' | 'exercise'; id: string } | null>(null);

  const [sectionForm, setSectionForm] = useState({
    section_type: 'dialogue' as LessonSection['section_type'],
    title: '',
    order_index: 0,
    content_json: {},
  });

  const [exerciseForm, setExerciseForm] = useState({
    exercise_type: 'multiple_choice' as Exercise['exercise_type'],
    prompt_text: '',
    correct_answer: '',
    order_index: 0,
    metadata_json: {},
  });

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const openCreateSection = () => {
    setEditingSection(null);
    const maxOrder = Math.max(0, ...sections.map((s) => s.order_index));
    setSectionForm({
      section_type: 'dialogue',
      title: '',
      order_index: maxOrder + 1,
      content_json: {},
    });
    setSectionDialogOpen(true);
  };

  const openEditSection = (section: LessonSection) => {
    setEditingSection(section);
    setSectionForm({
      section_type: section.section_type,
      title: section.title,
      order_index: section.order_index,
      content_json: section.content_json,
    });
    setSectionDialogOpen(true);
  };

  const openCreateExercise = (sectionId: string, exercises: Exercise[]) => {
    setEditingExercise(null);
    setCurrentSectionId(sectionId);
    const maxOrder = Math.max(0, ...exercises.map((e) => e.order_index));
    setExerciseForm({
      exercise_type: 'multiple_choice',
      prompt_text: '',
      correct_answer: '',
      order_index: maxOrder + 1,
      metadata_json: {},
    });
    setExerciseDialogOpen(true);
  };

  const openEditExercise = (exercise: Exercise) => {
    setEditingExercise(exercise);
    setCurrentSectionId(exercise.lesson_section_id);
    setExerciseForm({
      exercise_type: exercise.exercise_type,
      prompt_text: exercise.prompt_text,
      correct_answer: exercise.correct_answer || '',
      order_index: exercise.order_index,
      metadata_json: exercise.metadata_json,
    });
    setExerciseDialogOpen(true);
  };

  const handleSectionSubmit = async () => {
    if (editingSection) {
      await updateSection.mutateAsync({ id: editingSection.id, ...sectionForm });
    } else {
      await createSection.mutateAsync({ lesson_id: lessonId!, ...sectionForm });
    }
    setSectionDialogOpen(false);
  };

  const handleExerciseSubmit = async () => {
    if (editingExercise) {
      await updateExercise.mutateAsync({ id: editingExercise.id, ...exerciseForm });
    } else {
      await createExercise.mutateAsync({ lesson_section_id: currentSectionId!, ...exerciseForm });
    }
    setExerciseDialogOpen(false);
  };

  const handleDelete = async () => {
    if (!deletingItem) return;
    if (deletingItem.type === 'section') {
      await deleteSection.mutateAsync(deletingItem.id);
    } else {
      await deleteExercise.mutateAsync(deletingItem.id);
    }
    setDeleteDialogOpen(false);
    setDeletingItem(null);
  };

  if (lessonLoading || sectionsLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Loading...</p>
      </div>
    );
  }

  if (!lesson) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-muted-foreground">Lesson not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate(-1)}>
          <ArrowLeft className="h-4 w-4" />
        </Button>
        <div className="flex-1">
          <h1 className="text-2xl font-semibold text-foreground">{lesson.title}</h1>
          <p className="text-muted-foreground text-sm">Lesson Builder</p>
        </div>
        <Button onClick={openCreateSection} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Section
        </Button>
      </div>

      {/* Sections */}
      <div className="space-y-3">
        {sections.length === 0 ? (
          <div className="rounded-lg border border-dashed border-border/50 p-8 text-center">
            <p className="text-muted-foreground">No sections yet. Add your first section to get started.</p>
          </div>
        ) : (
          sections.map((section) => (
            <SectionCard
              key={section.id}
              section={section}
              isExpanded={expandedSections.has(section.id)}
              onToggle={() => toggleSection(section.id)}
              onEdit={() => openEditSection(section)}
              onDelete={() => {
                setDeletingItem({ type: 'section', id: section.id });
                setDeleteDialogOpen(true);
              }}
              onAddExercise={(exercises) => openCreateExercise(section.id, exercises)}
              onEditExercise={openEditExercise}
              onDeleteExercise={(id) => {
                setDeletingItem({ type: 'exercise', id });
                setDeleteDialogOpen(true);
              }}
            />
          ))
        )}
      </div>

      {/* Section Dialog */}
      <Dialog open={sectionDialogOpen} onOpenChange={setSectionDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSection ? 'Edit Section' : 'Add Section'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={sectionForm.section_type}
                onValueChange={(value) =>
                  setSectionForm({ ...sectionForm, section_type: value as LessonSection['section_type'] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {sectionTypes.map((type) => (
                    <SelectItem key={type} value={type} className="capitalize">
                      {type}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="sectionTitle">Title</Label>
              <Input
                id="sectionTitle"
                placeholder="Section title"
                value={sectionForm.title}
                onChange={(e) => setSectionForm({ ...sectionForm, title: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setSectionDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleSectionSubmit} disabled={createSection.isPending || updateSection.isPending}>
              {editingSection ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Exercise Dialog */}
      <Dialog open={exerciseDialogOpen} onOpenChange={setExerciseDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingExercise ? 'Edit Exercise' : 'Add Exercise'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={exerciseForm.exercise_type}
                onValueChange={(value) =>
                  setExerciseForm({ ...exerciseForm, exercise_type: value as Exercise['exercise_type'] })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {exerciseTypes.map((type) => (
                    <SelectItem key={type} value={type}>
                      {type.replace('_', ' ')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="prompt">Prompt</Label>
              <Textarea
                id="prompt"
                placeholder="Enter the question or prompt..."
                value={exerciseForm.prompt_text}
                onChange={(e) => setExerciseForm({ ...exerciseForm, prompt_text: e.target.value })}
                rows={3}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="answer">Correct Answer</Label>
              <Input
                id="answer"
                placeholder="Correct answer"
                value={exerciseForm.correct_answer}
                onChange={(e) => setExerciseForm({ ...exerciseForm, correct_answer: e.target.value })}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setExerciseDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleExerciseSubmit} disabled={createExercise.isPending || updateExercise.isPending}>
              {editingExercise ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              Delete {deletingItem?.type === 'section' ? 'Section' : 'Exercise'}
            </AlertDialogTitle>
            <AlertDialogDescription>
              {deletingItem?.type === 'section'
                ? 'This will delete the section and all its exercises.'
                : 'This action cannot be undone.'}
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

// Section Card Component
interface SectionCardProps {
  section: LessonSection;
  isExpanded: boolean;
  onToggle: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onAddExercise: (exercises: Exercise[]) => void;
  onEditExercise: (exercise: Exercise) => void;
  onDeleteExercise: (id: string) => void;
}

function SectionCard({
  section,
  isExpanded,
  onToggle,
  onEdit,
  onDelete,
  onAddExercise,
  onEditExercise,
  onDeleteExercise,
}: SectionCardProps) {
  const { data: exercises = [] } = useExercises(section.id);

  const typeColors: Record<string, string> = {
    dialogue: 'bg-english/10 text-english',
    vocab: 'bg-japanese/10 text-japanese',
    quiz: 'bg-korean/10 text-korean',
    practice: 'bg-chinese/10 text-chinese',
  };

  return (
    <Collapsible open={isExpanded} onOpenChange={onToggle}>
      <div className="rounded-lg border border-border/50 bg-card/50 overflow-hidden">
        <CollapsibleTrigger asChild>
          <div className="flex items-center gap-3 p-4 cursor-pointer hover:bg-muted/30 transition-colors">
            <GripVertical className="h-4 w-4 text-muted-foreground" />
            {isExpanded ? (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronRight className="h-4 w-4 text-muted-foreground" />
            )}
            <Badge className={typeColors[section.section_type]} variant="outline">
              {section.section_type}
            </Badge>
            <span className="font-medium text-foreground flex-1">{section.title}</span>
            <span className="text-xs text-muted-foreground">{exercises.length} exercises</span>
            <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onEdit}>
                <Pencil className="h-3.5 w-3.5" />
              </Button>
              <Button variant="ghost" size="icon" className="h-8 w-8" onClick={onDelete}>
                <Trash2 className="h-3.5 w-3.5 text-destructive" />
              </Button>
            </div>
          </div>
        </CollapsibleTrigger>

        <CollapsibleContent>
          <div className="border-t border-border/50 p-4 space-y-2 bg-muted/10">
            {exercises.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-2">No exercises yet</p>
            ) : (
              exercises.map((exercise) => (
                <div
                  key={exercise.id}
                  className="flex items-center gap-3 p-3 rounded-lg border border-border/30 bg-background/50"
                >
                  <Badge variant="outline" className="text-[10px] capitalize">
                    {exercise.exercise_type.replace('_', ' ')}
                  </Badge>
                  <span className="text-sm flex-1 truncate">{exercise.prompt_text}</span>
                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onEditExercise(exercise)}
                    >
                      <Pencil className="h-3 w-3" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-7 w-7"
                      onClick={() => onDeleteExercise(exercise.id)}
                    >
                      <Trash2 className="h-3 w-3 text-destructive" />
                    </Button>
                  </div>
                </div>
              ))
            )}
            <Button
              variant="outline"
              size="sm"
              className="w-full mt-2"
              onClick={() => onAddExercise(exercises)}
            >
              <Plus className="h-3.5 w-3.5 mr-2" />
              Add Exercise
            </Button>
          </div>
        </CollapsibleContent>
      </div>
    </Collapsible>
  );
}
