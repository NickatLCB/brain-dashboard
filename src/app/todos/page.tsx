'use client';

import { useState, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { useTodos } from '@/lib/context/todo-context';
import { useGoals } from '@/lib/context/goal-context';
import { TodoList } from '@/components/todos/todo-list';
import { TodoForm } from '@/components/todos/todo-form';
import type { TodoCreate, TodoScope } from '@/lib/types';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function TodosPage() {
  const { todos, isLoaded, addTodo } = useTodos();
  const [formOpen, setFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('all');

  const activeTodos = useMemo(
    () => todos.filter((t) => !t.archived),
    [todos]
  );

  const filteredTodos = useMemo(() => {
    if (activeTab === 'all') return activeTodos;
    return activeTodos.filter((t) => t.scope === activeTab);
  }, [activeTodos, activeTab]);

  const handleAdd = async (data: TodoCreate) => {
    await addTodo(data);
    setFormOpen(false);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Todos</h1>
            <p className="text-muted-foreground">
              Manage your tasks and stay organized.
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Todo
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="yearly">Yearly</TabsTrigger>
            <TabsTrigger value="work">Work</TabsTrigger>
            <TabsTrigger value="personal">Personal</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {!isLoaded ? (
              <p className="text-muted-foreground text-center py-8">Loading...</p>
            ) : (
              <TodoList todos={filteredTodos} />
            )}
          </TabsContent>
        </Tabs>
      </div>

      <TodoForm
        open={formOpen}
        onSubmit={handleAdd}
        onCancel={() => setFormOpen(false)}
      />
    </DashboardShell>
  );
}
