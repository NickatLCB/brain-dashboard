'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { NoteMetadata, NoteMetadataCreate, NoteMetadataUpdate } from '@/lib/types';

interface NoteContextType {
  notes: NoteMetadata[];
  isLoaded: boolean;
  addNote: (data: NoteMetadataCreate) => Promise<void>;
  updateNote: (id: string, data: NoteMetadataUpdate) => Promise<void>;
  deleteNote: (id: string) => Promise<void>;
  togglePin: (id: string) => Promise<void>;
}

const NoteContext = createContext<NoteContextType | undefined>(undefined);

export function NoteProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<NoteMetadata[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const fetchNotes = async () => {
      try {
        const res = await fetch('/api/notes');
        if (res.ok) {
          const data = await res.json();
          setNotes(data);
        }
      } catch (error) {
        console.error('Failed to fetch notes:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchNotes();
  }, []);

  const addNote = useCallback(async (data: NoteMetadataCreate) => {
    const res = await fetch('/api/notes', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to add note');
    }

    const newNote: NoteMetadata = await res.json();
    setNotes((prev) => [...prev, newNote]);
  }, []);

  const updateNote = useCallback(async (id: string, data: NoteMetadataUpdate) => {
    const res = await fetch(`/api/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to update note');
    }

    const updated: NoteMetadata = await res.json();
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
  }, []);

  const deleteNote = useCallback(async (id: string) => {
    const res = await fetch(`/api/notes/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      throw new Error('Failed to delete note');
    }

    setNotes((prev) => prev.filter((n) => n.id !== id));
  }, []);

  const togglePin = useCallback(async (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;

    const res = await fetch(`/api/notes/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ is_pinned: !note.is_pinned }),
    });

    if (!res.ok) {
      throw new Error('Failed to toggle note pin');
    }

    const updated: NoteMetadata = await res.json();
    setNotes((prev) => prev.map((n) => (n.id === id ? updated : n)));
  }, [notes]);

  return (
    <NoteContext.Provider value={{ notes, isLoaded, addNote, updateNote, deleteNote, togglePin }}>
      {children}
    </NoteContext.Provider>
  );
}

export function useNotes() {
  const context = useContext(NoteContext);
  if (context === undefined) {
    throw new Error('useNotes must be used within a NoteProvider');
  }
  return context;
}
