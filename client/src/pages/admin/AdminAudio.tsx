import { useState } from 'react';
import { Plus, Pencil, Trash2, Play, Pause } from 'lucide-react';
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
import { DataTable } from '@/components/admin/DataTable';
import {
  useAudioFiles,
  useLanguages,
  useLessonSections,
  useCreateAudioFile,
  useUpdateAudioFile,
  useDeleteAudioFile,
  AudioFile,
} from '@/hooks/useAdminData';

export default function AdminAudio() {
  const { data: audioFiles = [], isLoading } = useAudioFiles();
  const { data: languages = [] } = useLanguages();
  const { data: sections = [] } = useLessonSections();
  const createAudioFile = useCreateAudioFile();
  const updateAudioFile = useUpdateAudioFile();
  const deleteAudioFile = useDeleteAudioFile();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [editingAudio, setEditingAudio] = useState<AudioFile | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [playingId, setPlayingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    language_id: '',
    lesson_section_id: null as string | null,
    file_url: '',
    transcript: '',
    duration_seconds: 0,
  });

  const openCreate = () => {
    setEditingAudio(null);
    setFormData({
      language_id: languages[0]?.id || '',
      lesson_section_id: null,
      file_url: '',
      transcript: '',
      duration_seconds: 0,
    });
    setDialogOpen(true);
  };

  const openEdit = (audio: AudioFile) => {
    setEditingAudio(audio);
    setFormData({
      language_id: audio.language_id,
      lesson_section_id: audio.lesson_section_id,
      file_url: audio.file_url,
      transcript: audio.transcript || '',
      duration_seconds: audio.duration_seconds || 0,
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (editingAudio) {
      await updateAudioFile.mutateAsync({ id: editingAudio.id, ...formData });
    } else {
      await createAudioFile.mutateAsync(formData);
    }
    setDialogOpen(false);
  };

  const handleDelete = async () => {
    if (deletingId) {
      await deleteAudioFile.mutateAsync(deletingId);
      setDeleteDialogOpen(false);
      setDeletingId(null);
    }
  };

  const togglePlay = (audio: AudioFile) => {
    if (playingId === audio.id) {
      setPlayingId(null);
    } else {
      setPlayingId(audio.id);
      // In a real app, you'd play the audio here
      setTimeout(() => setPlayingId(null), 3000);
    }
  };

  const formatDuration = (seconds: number | null) => {
    if (!seconds) return '—';
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const columns = [
    {
      key: 'file_url',
      label: 'Audio',
      render: (audio: AudioFile) => (
        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8"
            onClick={() => togglePlay(audio)}
          >
            {playingId === audio.id ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4" />
            )}
          </Button>
          <span className="text-xs text-muted-foreground truncate max-w-[200px]">
            {audio.file_url}
          </span>
        </div>
      ),
    },
    {
      key: 'language_id',
      label: 'Language',
      render: (audio: AudioFile) => (
        <Badge variant="outline">{audio.languages?.name || '—'}</Badge>
      ),
    },
    {
      key: 'duration_seconds',
      label: 'Duration',
      render: (audio: AudioFile) => formatDuration(audio.duration_seconds),
    },
    {
      key: 'lesson_section_id',
      label: 'Linked Section',
      render: (audio: AudioFile) =>
        audio.lesson_sections ? (
          <span className="text-sm">{audio.lesson_sections.title}</span>
        ) : (
          <span className="text-muted-foreground">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-foreground">Audio Files</h1>
          <p className="text-muted-foreground text-sm mt-1">Manage audio content</p>
        </div>
        <Button onClick={openCreate} size="sm">
          <Plus className="h-4 w-4 mr-2" />
          Add Audio
        </Button>
      </div>

      <DataTable
        data={audioFiles}
        columns={columns}
        searchKeys={['file_url', 'transcript']}
        isLoading={isLoading}
        actions={(audio) => (
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" onClick={() => openEdit(audio)}>
              <Pencil className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => {
                setDeletingId(audio.id);
                setDeleteDialogOpen(true);
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        )}
      />

      {/* Create/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingAudio ? 'Edit Audio' : 'Add Audio'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Language</Label>
              <Select
                value={formData.language_id}
                onValueChange={(value) => setFormData({ ...formData, language_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select language" />
                </SelectTrigger>
                <SelectContent>
                  {languages.map((lang) => (
                    <SelectItem key={lang.id} value={lang.id}>
                      {lang.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="file_url">File URL</Label>
              <Input
                id="file_url"
                placeholder="https://example.com/audio.mp3"
                value={formData.file_url}
                onChange={(e) => setFormData({ ...formData, file_url: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label>Linked Section (optional)</Label>
              <Select
                value={formData.lesson_section_id || 'none'}
                onValueChange={(value) =>
                  setFormData({ ...formData, lesson_section_id: value === 'none' ? null : value })
                }
              >
                <SelectTrigger>
                  <SelectValue placeholder="No section" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">No section</SelectItem>
                  {sections.map((section) => (
                    <SelectItem key={section.id} value={section.id}>
                      {section.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="duration">Duration (seconds)</Label>
              <Input
                id="duration"
                type="number"
                min={0}
                value={formData.duration_seconds}
                onChange={(e) =>
                  setFormData({ ...formData, duration_seconds: parseInt(e.target.value) || 0 })
                }
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="transcript">Transcript</Label>
              <Textarea
                id="transcript"
                placeholder="Audio transcript..."
                value={formData.transcript}
                onChange={(e) => setFormData({ ...formData, transcript: e.target.value })}
                rows={4}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              disabled={createAudioFile.isPending || updateAudioFile.isPending}
            >
              {editingAudio ? 'Save' : 'Create'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Audio File</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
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
