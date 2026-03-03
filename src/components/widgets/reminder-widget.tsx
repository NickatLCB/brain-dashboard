'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Bell } from 'lucide-react';
import { useReminders } from '@/lib/context/reminder-context';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { WidgetProps } from '@/lib/types';

export default function ReminderWidget(_props: WidgetProps) {
  const { reminders, isLoaded } = useReminders();

  const upcomingReminders = useMemo(() => {
    return reminders
      .filter((r) => !r.dismissed)
      .sort((a, b) => new Date(a.remind_at).getTime() - new Date(b.remind_at).getTime())
      .slice(0, 8);
  }, [reminders]);

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr);
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Reminders</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {!isLoaded ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : upcomingReminders.length === 0 ? (
          <p className="text-sm text-muted-foreground">No upcoming reminders.</p>
        ) : (
          <ScrollArea className="h-full">
            <ul className="space-y-3">
              {upcomingReminders.map((reminder) => (
                <li key={reminder.id} className="flex items-start gap-2">
                  <Bell className="size-4 mt-0.5 text-muted-foreground shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm leading-tight truncate">{reminder.title}</p>
                    <p className="text-xs text-muted-foreground">
                      {formatDate(reminder.remind_at)}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </CardContent>
      <CardFooter className="pt-2">
        <Link href="/reminders" className="text-xs text-muted-foreground hover:text-foreground">
          View All
        </Link>
      </CardFooter>
    </Card>
  );
}
