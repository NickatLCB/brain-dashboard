'use client';

import { useMemo } from 'react';
import { useTodos } from '@/lib/context/todo-context';
import { useReminders } from '@/lib/context/reminder-context';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import type { WidgetProps } from '@/lib/types';

export default function CalendarWidget(_props: WidgetProps) {
  const { todos } = useTodos();
  const { reminders } = useReminders();

  const highlightedDates = useMemo(() => {
    const dates: Date[] = [];

    todos.forEach((todo) => {
      if (todo.due_date) {
        dates.push(new Date(todo.due_date));
      }
    });

    reminders.forEach((reminder) => {
      if (reminder.remind_at && !reminder.dismissed) {
        dates.push(new Date(reminder.remind_at));
      }
    });

    return dates;
  }, [todos, reminders]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Calendar</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex items-start justify-center overflow-hidden">
        <Calendar
          mode="single"
          modifiers={{ highlighted: highlightedDates }}
          modifiersClassNames={{
            highlighted: 'bg-primary/20 text-primary font-semibold rounded-md',
          }}
          className="w-full"
        />
      </CardContent>
    </Card>
  );
}
