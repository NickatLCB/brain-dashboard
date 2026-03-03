'use client';

import { useRouter } from 'next/navigation';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Pin } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import type { NoteMetadata } from '@/lib/types';

interface NoteListProps {
  notes: NoteMetadata[];
}

export function NoteList({ notes }: NoteListProps) {
  const router = useRouter();

  if (notes.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-muted-foreground">
        No notes found. Create one to get started.
      </p>
    );
  }

  return (
    <div className="grid gap-3">
      {notes.map((note) => {
        const encodedPath = note.brain_file_path
          .split('/')
          .map((segment) => encodeURIComponent(segment))
          .join('/');

        return (
          <Card
            key={note.id}
            className="cursor-pointer transition-colors hover:bg-muted/50"
            onClick={() => router.push(`/notes/${encodedPath}`)}
          >
            <CardHeader className="pb-2">
              <div className="flex items-start justify-between gap-2">
                <CardTitle className="text-base">{note.title}</CardTitle>
                {note.is_pinned && (
                  <Badge variant="secondary" className="shrink-0 gap-1">
                    <Pin className="h-3 w-3" />
                    Pinned
                  </Badge>
                )}
              </div>
              {note.summary && (
                <CardDescription className="line-clamp-2">{note.summary}</CardDescription>
              )}
            </CardHeader>
            <CardContent className="pt-0">
              <p className="text-xs text-muted-foreground">
                Synced {formatDistanceToNow(new Date(note.last_synced_at), { addSuffix: true })}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}
