'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Tag, TagCreate } from '@/lib/types';

interface TagContextType {
  tags: Tag[];
  isLoaded: boolean;
  addTag: (data: TagCreate) => Promise<void>;
  updateTag: (id: string, data: Partial<TagCreate>) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
}

const TagContext = createContext<TagContextType | undefined>(undefined);

export function TagProvider({ children }: { children: ReactNode }) {
  const [tags, setTags] = useState<Tag[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const fetchTags = async () => {
      try {
        const res = await fetch('/api/tags');
        if (res.ok) {
          const data = await res.json();
          setTags(data);
        }
      } catch (error) {
        console.error('Failed to fetch tags:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchTags();
  }, []);

  const addTag = useCallback(async (data: TagCreate) => {
    const res = await fetch('/api/tags', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to add tag');
    }

    const newTag: Tag = await res.json();
    setTags((prev) => [...prev, newTag]);
  }, []);

  const updateTag = useCallback(async (id: string, data: Partial<TagCreate>) => {
    const res = await fetch(`/api/tags/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to update tag');
    }

    const updated: Tag = await res.json();
    setTags((prev) => prev.map((t) => (t.id === id ? updated : t)));
  }, []);

  const deleteTag = useCallback(async (id: string) => {
    const res = await fetch(`/api/tags/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      throw new Error('Failed to delete tag');
    }

    setTags((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <TagContext.Provider value={{ tags, isLoaded, addTag, updateTag, deleteTag }}>
      {children}
    </TagContext.Provider>
  );
}

export function useTags() {
  const context = useContext(TagContext);
  if (context === undefined) {
    throw new Error('useTags must be used within a TagProvider');
  }
  return context;
}
