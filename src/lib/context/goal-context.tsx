'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { Goal, GoalCreate, GoalUpdate } from '@/lib/types';

interface GoalContextType {
  goals: Goal[];
  isLoaded: boolean;
  addGoal: (data: GoalCreate) => Promise<void>;
  updateGoal: (id: string, data: GoalUpdate) => Promise<void>;
  deleteGoal: (id: string) => Promise<void>;
  updateProgress: (id: string, progress: number) => Promise<void>;
}

const GoalContext = createContext<GoalContextType | undefined>(undefined);

export function GoalProvider({ children }: { children: ReactNode }) {
  const [goals, setGoals] = useState<Goal[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const fetchGoals = async () => {
      try {
        const res = await fetch('/api/goals');
        if (res.ok) {
          const data = await res.json();
          setGoals(data);
        }
      } catch (error) {
        console.error('Failed to fetch goals:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchGoals();
  }, []);

  const addGoal = useCallback(async (data: GoalCreate) => {
    const res = await fetch('/api/goals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to add goal');
    }

    const newGoal: Goal = await res.json();
    setGoals((prev) => [...prev, newGoal]);
  }, []);

  const updateGoal = useCallback(async (id: string, data: GoalUpdate) => {
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      throw new Error('Failed to update goal');
    }

    const updated: Goal = await res.json();
    setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
  }, []);

  const deleteGoal = useCallback(async (id: string) => {
    const res = await fetch(`/api/goals/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      throw new Error('Failed to delete goal');
    }

    setGoals((prev) => prev.filter((g) => g.id !== id));
  }, []);

  const updateProgress = useCallback(async (id: string, progress: number) => {
    const res = await fetch(`/api/goals/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ progress }),
    });

    if (!res.ok) {
      throw new Error('Failed to update goal progress');
    }

    const updated: Goal = await res.json();
    setGoals((prev) => prev.map((g) => (g.id === id ? updated : g)));
  }, []);

  return (
    <GoalContext.Provider value={{ goals, isLoaded, addGoal, updateGoal, deleteGoal, updateProgress }}>
      {children}
    </GoalContext.Provider>
  );
}

export function useGoals() {
  const context = useContext(GoalContext);
  if (context === undefined) {
    throw new Error('useGoals must be used within a GoalProvider');
  }
  return context;
}
