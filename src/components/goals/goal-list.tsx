'use client';

import { Target } from 'lucide-react';
import type { Goal } from '@/lib/types';
import { GoalCard } from './goal-card';

interface GoalListProps {
  goals: Goal[];
  onEdit: (goal: Goal) => void;
}

export function GoalList({ goals, onEdit }: GoalListProps) {
  if (goals.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <Target className="h-12 w-12 text-muted-foreground/50 mb-4" />
        <h3 className="text-lg font-medium text-muted-foreground">No goals found</h3>
        <p className="text-sm text-muted-foreground/70 mt-1">
          Create a new goal to start tracking your progress.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {goals.map((goal) => (
        <GoalCard key={goal.id} goal={goal} onEdit={onEdit} />
      ))}
    </div>
  );
}
