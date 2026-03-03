'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { FileText } from 'lucide-react';
import { useNotes } from '@/lib/context/note-context';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { WidgetProps } from '@/lib/types';

export default function NotesWidget(_props: WidgetProps) {
  const { notes, isLoaded } = useNotes();

  const recentNotes = useMemo(() => {
    return [...notes]
      .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
      .slice(0, 8);
  }, [notes]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Recent Notes</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {!isLoaded ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : recentNotes.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notes yet.</p>
        ) : (
          <ScrollArea className="h-full">
            <ul className="space-y-2">
              {recentNotes.map((note) => (
                <li key={note.id} className="flex items-start gap-2">
                  <FileText className="size-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm leading-tight truncate">{note.title}</p>
                    <p className="text-xs text-muted-foreground">{formatDate(note.updated_at)}</p>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </CardContent>
      <CardFooter className="pt-2">
        <Link href="/notes" className="text-xs text-muted-foreground hover:text-foreground">
          View All
        </Link>
      </CardFooter>
    </Card>
  );
}
