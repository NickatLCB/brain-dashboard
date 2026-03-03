'use client';

import { useState, useMemo } from 'react';
import { FolderOpen, Search } from 'lucide-react';
import type { FileRef } from '@/lib/types';
import { FileCard } from './file-card';
import { Input } from '@/components/ui/input';

interface FileBrowserProps {
  files: FileRef[];
  onEdit: (file: FileRef) => void;
  onDelete: (id: string) => void;
}

export function FileBrowser({ files, onEdit, onDelete }: FileBrowserProps) {
  const [search, setSearch] = useState('');

  const filtered = useMemo(() => {
    if (!search.trim()) return files;
    const q = search.toLowerCase();
    return files.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.description.toLowerCase().includes(q) ||
        (f.url && f.url.toLowerCase().includes(q))
    );
  }, [files, search]);

  return (
    <div className="space-y-4">
      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search files..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <FolderOpen className="h-12 w-12 text-muted-foreground/50 mb-4" />
          <h3 className="text-lg font-medium text-muted-foreground">No files found</h3>
          <p className="text-sm text-muted-foreground/70 mt-1">
            {search.trim()
              ? 'Try adjusting your search query.'
              : 'Add a file reference to get started.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((file) => (
            <FileCard key={file.id} file={file} onEdit={onEdit} onDelete={onDelete} />
          ))}
        </div>
      )}
    </div>
  );
}
