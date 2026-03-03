'use client';

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import type { WidgetProps } from '@/lib/types';

export default function QuickNoteWidget(_props: WidgetProps) {
  const [content, setContent] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!content.trim()) return;

    setIsSaving(true);
    try {
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
      const filename = `inbox/quick-note-${timestamp}.md`;

      await fetch('/api/brain', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          path: filename,
          content: content.trim(),
        }),
      });

      setContent('');
    } catch (error) {
      console.error('Failed to save quick note:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Quick Note</CardTitle>
      </CardHeader>
      <CardContent className="flex-1">
        <Textarea
          placeholder="Capture a quick thought..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="h-full min-h-[80px] resize-none"
        />
      </CardContent>
      <CardFooter className="pt-2">
        <Button
          size="sm"
          onClick={handleSave}
          disabled={!content.trim() || isSaving}
        >
          {isSaving ? 'Saving...' : 'Save'}
        </Button>
      </CardFooter>
    </Card>
  );
}
