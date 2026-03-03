'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronDown, FileText, Folder, Loader2 } from 'lucide-react';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import type { BrainFileNode } from '@/lib/types';

interface BrainFileTreeProps {
  onFileSelect?: (path: string) => void;
}

function TreeNode({
  node,
  onFileSelect,
}: {
  node: BrainFileNode;
  onFileSelect: (path: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (node.isDirectory) {
    return (
      <div>
        <button
          className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-sm hover:bg-muted transition-colors"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? (
            <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground" />
          ) : (
            <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground" />
          )}
          <Folder className="h-4 w-4 shrink-0 text-blue-500" />
          <span className="truncate">{node.name}</span>
        </button>
        {expanded && node.children && (
          <div className="ml-4 border-l pl-1">
            {node.children.map((child) => (
              <TreeNode key={child.path} node={child} onFileSelect={onFileSelect} />
            ))}
          </div>
        )}
      </div>
    );
  }

  if (!node.name.endsWith('.md')) return null;

  return (
    <button
      className="flex w-full items-center gap-1.5 rounded px-2 py-1 text-sm hover:bg-muted transition-colors"
      onClick={() => onFileSelect(node.path)}
    >
      <span className="w-4 shrink-0" />
      <FileText className="h-4 w-4 shrink-0 text-muted-foreground" />
      <span className="truncate">{node.name}</span>
    </button>
  );
}

export function BrainFileTree({ onFileSelect }: BrainFileTreeProps) {
  const router = useRouter();
  const [tree, setTree] = useState<BrainFileNode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showShared, setShowShared] = useState(false);

  const fetchTree = useCallback(async () => {
    setLoading(true);
    try {
      const scope = showShared ? '&scope=shared' : '';
      const res = await fetch(`/api/brain?path=.&recursive=true${scope}`);
      if (res.ok) {
        const data = await res.json();
        setTree(Array.isArray(data) ? data : data.children ?? []);
      }
    } catch (error) {
      console.error('Failed to fetch brain file tree:', error);
    } finally {
      setLoading(false);
    }
  }, [showShared]);

  useEffect(() => {
    fetchTree();
  }, [fetchTree]);

  const handleFileSelect = (path: string) => {
    if (onFileSelect) {
      onFileSelect(path);
    }
    const encodedPath = path
      .split('/')
      .map((segment) => encodeURIComponent(segment))
      .join('/');
    router.push(`/notes/${encodedPath}`);
  };

  return (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b px-3 py-2">
        <h3 className="text-sm font-semibold">Brain Files</h3>
        <div className="flex items-center gap-2">
          <Label htmlFor="show-shared" className="text-xs text-muted-foreground">
            Shared
          </Label>
          <Switch
            id="show-shared"
            checked={showShared}
            onCheckedChange={setShowShared}
            className="scale-75"
          />
        </div>
      </div>
      <ScrollArea className="flex-1 p-2">
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
          </div>
        ) : tree.length === 0 ? (
          <p className="py-4 text-center text-sm text-muted-foreground">No files found</p>
        ) : (
          tree.map((node) => (
            <TreeNode key={node.path} node={node} onFileSelect={handleFileSelect} />
          ))
        )}
      </ScrollArea>
    </div>
  );
}
