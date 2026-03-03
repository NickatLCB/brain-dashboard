'use client';

import { useState, useEffect, useMemo, useCallback } from 'react';
import { Plus } from 'lucide-react';
import type { FileRef, FileRefCreate, FileType } from '@/lib/types';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { FileForm } from '@/components/files/file-form';
import { FileBrowser } from '@/components/files/file-browser';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const FILE_TYPE_TABS: { value: string; label: string; types?: FileType[] }[] = [
  { value: 'all', label: 'All' },
  { value: 'pdf', label: 'PDF', types: ['pdf'] },
  { value: 'images', label: 'Images', types: ['image'] },
  { value: 'websites', label: 'Websites', types: ['website'] },
  { value: 'documents', label: 'Documents', types: ['document'] },
];

export default function FilesPage() {
  const [files, setFiles] = useState<FileRef[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [editingFile, setEditingFile] = useState<FileRef | null>(null);
  const [activeTab, setActiveTab] = useState('all');

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const res = await fetch('/api/file-refs');
        if (res.ok) {
          const data = await res.json();
          setFiles(data);
        }
      } catch (error) {
        console.error('Failed to fetch file refs:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchFiles();
  }, []);

  const filteredFiles = useMemo(() => {
    const tab = FILE_TYPE_TABS.find((t) => t.value === activeTab);
    if (!tab || !tab.types) return files;
    return files.filter((f) => tab.types!.includes(f.file_type));
  }, [files, activeTab]);

  const handleCreate = useCallback(async (data: FileRefCreate) => {
    try {
      const res = await fetch('/api/file-refs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (res.ok) {
        const newFile: FileRef = await res.json();
        setFiles((prev) => [...prev, newFile]);
        setFormOpen(false);
      }
    } catch (error) {
      console.error('Failed to create file ref:', error);
    }
  }, []);

  const handleUpdate = useCallback(
    async (data: FileRefCreate) => {
      if (!editingFile) return;
      try {
        const res = await fetch(`/api/file-refs/${editingFile.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        if (res.ok) {
          const updated: FileRef = await res.json();
          setFiles((prev) => prev.map((f) => (f.id === editingFile.id ? updated : f)));
          setEditingFile(null);
        }
      } catch (error) {
        console.error('Failed to update file ref:', error);
      }
    },
    [editingFile]
  );

  const handleDelete = useCallback(async (id: string) => {
    try {
      const res = await fetch(`/api/file-refs/${id}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setFiles((prev) => prev.filter((f) => f.id !== id));
      }
    } catch (error) {
      console.error('Failed to delete file ref:', error);
    }
  }, []);

  const handleCancel = () => {
    setFormOpen(false);
    setEditingFile(null);
  };

  if (!isLoaded) {
    return (
      <DashboardShell>
        <div className="flex items-center justify-center py-16">
          <p className="text-muted-foreground">Loading files...</p>
        </div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Files</h1>
            <p className="text-muted-foreground">Manage your file references and bookmarks.</p>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add File
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            {FILE_TYPE_TABS.map((tab) => (
              <TabsTrigger key={tab.value} value={tab.value}>
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            <FileBrowser
              files={filteredFiles}
              onEdit={setEditingFile}
              onDelete={handleDelete}
            />
          </TabsContent>
        </Tabs>

        <FileForm
          open={formOpen}
          onOpenChange={setFormOpen}
          onSubmit={handleCreate}
          onCancel={handleCancel}
        />

        <FileForm
          open={!!editingFile}
          onOpenChange={(open) => {
            if (!open) setEditingFile(null);
          }}
          onSubmit={handleUpdate}
          onCancel={handleCancel}
          initialData={
            editingFile
              ? {
                  name: editingFile.name,
                  file_type: editingFile.file_type,
                  url: editingFile.url,
                  brain_file_path: editingFile.brain_file_path,
                  description: editingFile.description,
                  source: editingFile.source,
                }
              : undefined
          }
        />
      </div>
    </DashboardShell>
  );
}
