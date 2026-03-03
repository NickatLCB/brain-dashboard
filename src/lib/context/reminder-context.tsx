'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Reminder, ReminderCreate, ReminderUpdate } from '@/lib/types';

interface ReminderContextType {
  reminders: Reminder[];
  isLoaded: boolean;
  addReminder: (data: ReminderCreate) => Promise<void>;
  updateReminder: (id: string, data: ReminderUpdate) => Promise<void>;
  deleteReminder: (id: string) => Promise<void>;
  dismissReminder: (id: string) => Promise<void>;
}

const ReminderContext = createContext<ReminderContextType | undefined>(undefined);

export function ReminderProvider({ children }: { children: ReactNode }) {
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const fetchReminders = async () => {
      try {
        const res = await fetch('/api/reminders');
        if (res.ok) {
          const data = await res.json();
          setReminders(data);
        }
      } catch (error) {
        console.error('Failed to fetch reminders:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchReminders();
  }, []);

  const addReminder = useCallback(async (data: ReminderCreate) => {
    const res = await fetch('/api/reminders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to add reminder');
    }

    const newReminder: Reminder = await res.json();
    setReminders((prev) => [...prev, newReminder]);
  }, []);

  const updateReminder = useCallback(async (id: string, data: ReminderUpdate) => {
    const res = await fetch(`/api/reminders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to update reminder');
    }

    const updated: Reminder = await res.json();
    setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
  }, []);

  const deleteReminder = useCallback(async (id: string) => {
    const res = await fetch(`/api/reminders/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      throw new Error('Failed to delete reminder');
    }

    setReminders((prev) => prev.filter((r) => r.id !== id));
  }, []);

  const dismissReminder = useCallback(async (id: string) => {
    const res = await fetch(`/api/reminders/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ dismissed: true }),
    });

    if (!res.ok) {
      throw new Error('Failed to dismiss reminder');
    }

    const updated: Reminder = await res.json();
    setReminders((prev) => prev.map((r) => (r.id === id ? updated : r)));
  }, []);

  return (
    <ReminderContext.Provider value={{ reminders, isLoaded, addReminder, updateReminder, deleteReminder, dismissReminder }}>
      {children}
    </ReminderContext.Provider>
  );
}

export function useReminders() {
  const context = useContext(ReminderContext);
  if (context === undefined) {
    throw new Error('useReminders must be used within a ReminderProvider');
  }
  return context;
}
