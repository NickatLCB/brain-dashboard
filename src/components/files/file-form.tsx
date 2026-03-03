'use client';

import { useState } from 'react';
import type { FileRefCreate, FileType, FileSource } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

const FILE_TYPE_OPTIONS: { value: FileType; label: string }[] = [
  { value: 'pdf', label: 'PDF' },
  { value: 'image', label: 'Image' },
  { value: 'website', label: 'Website' },
  { value: 'video', label: 'Video' },
  { value: 'document', label: 'Document' },
  { value: 'other', label: 'Other' },
];

const SOURCE_OPTIONS: { value: FileSource; label: string }[] = [
  { value: 'manual', label: 'Manual' },
  { value: 'ai_assistant', label: 'AI Assistant' },
  { value: 'n8n', label: 'n8n' },
];

interface FileFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: FileRefCreate) => void;
  onCancel: () => void;
  initialData?: Partial<FileRefCreate>;
}

export function FileForm({ open, onOpenChange, onSubmit, onCancel, initialData }: FileFormProps) {
  const [name, setName] = useState(initialData?.name ?? '');
  const [fileType, setFileType] = useState<FileType>(initialData?.file_type ?? 'document');
  const [url, setUrl] = useState(initialData?.url ?? '');
  const [brainFilePath, setBrainFilePath] = useState(initialData?.brain_file_path ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [source, setSource] = useState<FileSource>(initialData?.source ?? 'manual');

  const isEditing = !!initialData;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      name: name.trim(),
      file_type: fileType,
      url: url.trim() || null,
      brain_file_path: brainFilePath.trim() || null,
      description: description.trim(),
      source,
    });
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{isEditing ? 'Edit File Reference' : 'New File Reference'}</DialogTitle>
          <DialogDescription>
            {isEditing
              ? 'Update the details of this file reference.'
              : 'Add a new file reference to your collection.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name</Label>
            <Input
              id="name"
              placeholder="Enter file name..."
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="file_type">File Type</Label>
              <Select value={fileType} onValueChange={(value) => setFileType(value as FileType)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {FILE_TYPE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="source">Source</Label>
              <Select value={source} onValueChange={(value) => setSource(value as FileSource)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select source" />
                </SelectTrigger>
                <SelectContent>
                  {SOURCE_OPTIONS.map((opt) => (
                    <SelectItem key={opt.value} value={opt.value}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {fileType === 'website' && (
            <div className="space-y-2">
              <Label htmlFor="url">URL</Label>
              <Input
                id="url"
                type="url"
                placeholder="https://example.com"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>
          )}

          {fileType !== 'website' && (
            <div className="space-y-2">
              <Label htmlFor="brain_file_path">File Path</Label>
              <Input
                id="brain_file_path"
                placeholder="path/to/file..."
                value={brainFilePath}
                onChange={(e) => setBrainFilePath(e.target.value)}
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              placeholder="Describe this file..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">{isEditing ? 'Save Changes' : 'Add File'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
