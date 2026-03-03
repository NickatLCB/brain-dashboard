'use client';

import { useState, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { BrainFileTree } from '@/components/notes/brain-file-tree';
import { NoteList } from '@/components/notes/note-list';
import { useNotes } from '@/lib/context/note-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Plus, Search, Loader2 } from 'lucide-react';

export default function NotesPage() {
  const { notes, isLoaded } = useNotes();
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newPath, setNewPath] = useState('');
  const [creating, setCreating] = useState(false);

  const filteredNotes = useMemo(() => {
    if (!search.trim()) return notes;
    const query = search.toLowerCase();
    return notes.filter(
      (note) =>
        note.title.toLowerCase().includes(query) ||
        note.summary.toLowerCase().includes(query)
    );
  }, [notes, search]);

  const handleCreateNote = async () => {
    if (!newTitle.trim() || !newPath.trim()) return;

    setCreating(true);
    try {
      const filePath = newPath.endsWith('.md') ? newPath : `${newPath}.md`;
      const content = `# ${newTitle}\n\n`;

      await fetch('/api/brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ path: filePath, content }),
      });

      setDialogOpen(false);
      setNewTitle('');
      setNewPath('');
    } catch (error) {
      console.error('Failed to create note:', error);
    } finally {
      setCreating(false);
    }
  };

  return (
    <DashboardShell>
      <div className="flex h-full gap-6">
        {/* Sidebar: file tree (hidden on mobile) */}
        <aside className="hidden w-72 shrink-0 overflow-hidden rounded-lg border bg-card lg:block">
          <BrainFileTree />
        </aside>

        {/* Main content */}
        <div className="flex flex-1 flex-col gap-4 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between gap-4">
            <h1 className="text-2xl font-bold tracking-tight">Notes</h1>
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button size="sm">
                  <Plus className="mr-2 h-4 w-4" />
                  New Note
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Note</DialogTitle>
                  <DialogDescription>
                    Create a new markdown file in your brain directory.
                  </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                  <div className="grid gap-2">
                    <Label htmlFor="note-title">Title</Label>
                    <Input
                      id="note-title"
                      value={newTitle}
                      onChange={(e) => setNewTitle(e.target.value)}
                      placeholder="My New Note"
                    />
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="note-path">File Path</Label>
                    <Input
                      id="note-path"
                      value={newPath}
                      onChange={(e) => setNewPath(e.target.value)}
                      placeholder="notes/my-new-note.md"
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button
                    onClick={handleCreateNote}
                    disabled={creating || !newTitle.trim() || !newPath.trim()}
                  >
                    {creating && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search notes..."
              className="pl-9"
            />
          </div>

          {/* Note list */}
          <div className="flex-1 overflow-y-auto">
            {!isLoaded ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
              </div>
            ) : (
              <NoteList notes={filteredNotes} />
            )}
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
