'use client';

import { useState, useMemo } from 'react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { useReminders } from '@/lib/context/reminder-context';
import { ReminderList } from '@/components/reminders/reminder-list';
import { ReminderForm } from '@/components/reminders/reminder-form';
import type { ReminderCreate } from '@/lib/types';
import { isPast } from 'date-fns';
import { Plus } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export default function RemindersPage() {
  const { reminders, isLoaded, addReminder } = useReminders();
  const [formOpen, setFormOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('upcoming');

  const filteredReminders = useMemo(() => {
    switch (activeTab) {
      case 'upcoming':
        return reminders
          .filter((r) => !r.dismissed && !isPast(new Date(r.remind_at)))
          .sort((a, b) => new Date(a.remind_at).getTime() - new Date(b.remind_at).getTime());
      case 'dismissed':
        return reminders
          .filter((r) => r.dismissed)
          .sort((a, b) => new Date(b.remind_at).getTime() - new Date(a.remind_at).getTime());
      case 'all':
      default:
        return [...reminders].sort(
          (a, b) => new Date(b.remind_at).getTime() - new Date(a.remind_at).getTime()
        );
    }
  }, [reminders, activeTab]);

  const handleAdd = async (data: ReminderCreate) => {
    await addReminder(data);
    setFormOpen(false);
  };

  return (
    <DashboardShell>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Reminders</h1>
            <p className="text-muted-foreground">
              Never forget what matters.
            </p>
          </div>
          <Button onClick={() => setFormOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Add Reminder
          </Button>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="dismissed">Dismissed</TabsTrigger>
          </TabsList>

          <TabsContent value={activeTab} className="mt-4">
            {!isLoaded ? (
              <p className="text-muted-foreground text-center py-8">Loading...</p>
            ) : (
              <ReminderList reminders={filteredReminders} />
            )}
          </TabsContent>
        </Tabs>
      </div>

      <ReminderForm
        open={formOpen}
        onSubmit={handleAdd}
        onCancel={() => setFormOpen(false)}
      />
    </DashboardShell>
  );
}
