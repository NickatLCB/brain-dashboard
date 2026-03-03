'use client';

import type { Reminder } from '@/lib/types';
import { ReminderItem } from './reminder-item';
import { Bell } from 'lucide-react';

interface ReminderListProps {
  reminders: Reminder[];
}

export function ReminderList({ reminders }: ReminderListProps) {
  if (reminders.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <Bell className="h-12 w-12 mb-3" />
        <p className="text-lg font-medium">No reminders</p>
        <p className="text-sm">Add a reminder to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {reminders.map((reminder) => (
        <ReminderItem key={reminder.id} reminder={reminder} />
      ))}
    </div>
  );
}
