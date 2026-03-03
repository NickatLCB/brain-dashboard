'use client';

import { useState, useMemo } from 'react';
import { Plus } from 'lucide-react';
import type { Goal, GoalCreate, GoalStatus } from '@/lib/types';
import { useGoals } from '@/lib/context/goal-context';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { GoalForm } from '@/components/goals/goal-form';
import { GoalList } from '@/components/goals/goal-list';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function GoalsPage() {
  const { goals, addGoal, updateGoal } = useGoals();
  const [formOpen, setFormOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);
  const [activeTab, setActiveTab] = useState('active');

  const filteredGoals = useMemo(() => {
    if (activeTab === 'all') return goals;
    return goals.filter((g) => g.status === activeTab);
  }, [goals, activeTab]);

  const handleCreate = async (data: GoalCreate) => {
    await addGoal(data);
    setFormOpen(false);
  };

  const handleEdit = (goal: Goal) => {
    setEditingGoal(goal);
  };

  const handleUpdate = async (data: GoalCreate) => {
    if (!editingGoal) return;
    await updateGoal(editingGoal.id, data);
    setEditingGoal(null);
  };

  const handleCancel = () => {
    setFormOpen(false);
    setEditingGoal(null);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Goals</h1>
            <p className="text-muted-foreground">Track and manage your goals.</p>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Goal
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="active">Active</TabsTrigger>
            <TabsTrigger value="paused">Paused</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            <GoalList goals={filteredGoals} onEdit={handleEdit} />
          </TabsContent>
        </Tabs>

        <GoalForm
          open={formOpen}
          onOpenChange={setFormOpen}
          onSubmit={handleCreate}
          onCancel={handleCancel}
        />

        <GoalForm
          open={!!editingGoal}
          onOpenChange={(open) => {
            if (!open) setEditingGoal(null);
          }}
          onSubmit={handleUpdate}
          onCancel={handleCancel}
          initialData={
            editingGoal
              ? {
                  title: editingGoal.title,
                  description: editingGoal.description,
                  scope: editingGoal.scope,
                  status: editingGoal.status,
                  progress: editingGoal.progress,
                  target_date: editingGoal.target_date,
                  parent_id: editingGoal.parent_id,
                }
              : undefined
          }
        />
      </div>
    </DashboardShell>
  );
}
