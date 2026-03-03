'use client';

import { useState, useEffect, useCallback, use } from 'react';
import { useRouter } from 'next/navigation';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { NoteEditor } from '@/components/notes/note-editor';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function NoteDetailPage({
  params,
}: {
  params: Promise<{ path: string[] }>;
}) {
  const { path } = use(params);
  const router = useRouter();
  const [content, setContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const filePath = path.map((segment) => decodeURIComponent(segment)).join('/');

  const fetchContent = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/brain/${path.join('/')}`);
      if (!res.ok) {
        throw new Error(`Failed to fetch file: ${res.statusText}`);
      }
      const data = await res.json();
      setContent(data.content ?? '');
    } catch (err) {
      console.error('Failed to fetch note content:', err);
      setError(err instanceof Error ? err.message : 'Failed to load note');
    } finally {
      setLoading(false);
    }
  }, [path]);

  useEffect(() => {
    fetchContent();
  }, [fetchContent]);

  const handleSave = async (newContent: string) => {
    setSaving(true);
    try {
      const res = await fetch(`/api/brain/${path.join('/')}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: newContent }),
      });
      if (!res.ok) {
        throw new Error(`Failed to save file: ${res.statusText}`);
      }
      setContent(newContent);
    } catch (err) {
      console.error('Failed to save note:', err);
      throw err;
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardShell>
      <div className="flex h-full flex-col gap-4">
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" onClick={() => router.push('/notes')}>
            <ArrowLeft className="h-4 w-4" />
          </Button>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-lg font-semibold">{filePath}</h1>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-hidden">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center gap-4 py-12">
              <p className="text-sm text-destructive">{error}</p>
              <Button variant="outline" size="sm" onClick={fetchContent}>
                Retry
              </Button>
            </div>
          ) : (
            <NoteEditor content={content ?? ''} onSave={handleSave} isSaving={saving} />
          )}
        </div>
      </div>
    </DashboardShell>
  );
}
