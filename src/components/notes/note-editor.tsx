'use client';

import { useState } from 'react';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, Loader2 } from 'lucide-react';
import { NoteViewer } from './note-viewer';

interface NoteEditorProps {
  content: string;
  onSave: (content: string) => Promise<void>;
  isSaving?: boolean;
}

export function NoteEditor({ content, onSave, isSaving = false }: NoteEditorProps) {
  const [editContent, setEditContent] = useState(content);

  const handleSave = async () => {
    await onSave(editContent);
  };

  return (
    <div className="flex h-full flex-col gap-4">
      <div className="flex items-center justify-end">
        <Button onClick={handleSave} disabled={isSaving} size="sm">
          {isSaving ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Save className="mr-2 h-4 w-4" />
          )}
          Save
        </Button>
      </div>

      {/* Desktop: split pane */}
      <div className="hidden flex-1 gap-4 md:flex">
        <div className="flex-1 flex flex-col">
          <h4 className="mb-2 text-sm font-medium text-muted-foreground">Edit</h4>
          <Textarea
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            className="flex-1 resize-none font-mono text-sm"
            placeholder="Write your markdown here..."
          />
        </div>
        <div className="flex-1 flex flex-col overflow-hidden">
          <h4 className="mb-2 text-sm font-medium text-muted-foreground">Preview</h4>
          <div className="flex-1 overflow-y-auto rounded-md border p-4">
            <NoteViewer content={editContent} />
          </div>
        </div>
      </div>

      {/* Mobile: tabbed view */}
      <div className="flex-1 md:hidden">
        <Tabs defaultValue="edit" className="flex h-full flex-col">
          <TabsList className="w-full">
            <TabsTrigger value="edit" className="flex-1">
              Edit
            </TabsTrigger>
            <TabsTrigger value="preview" className="flex-1">
              Preview
            </TabsTrigger>
          </TabsList>
          <TabsContent value="edit" className="flex-1">
            <Textarea
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className="h-full min-h-[300px] resize-none font-mono text-sm"
              placeholder="Write your markdown here..."
            />
          </TabsContent>
          <TabsContent value="preview" className="flex-1 overflow-y-auto rounded-md border p-4">
            <NoteViewer content={editContent} />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
