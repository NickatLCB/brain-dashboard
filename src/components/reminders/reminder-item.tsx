'use client';

import { useState } from 'react';
import type { Reminder, ReminderCreate } from '@/lib/types';
import { useReminders } from '@/lib/context/reminder-context';
import { format, formatDistanceToNow, isPast } from 'date-fns';
import { MoreHorizontal, Pencil, Trash2, BellOff, Repeat } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ReminderForm } from './reminder-form';

interface ReminderItemProps {
  reminder: Reminder;
}

export function ReminderItem({ reminder }: ReminderItemProps) {
  const { updateReminder, deleteReminder, dismissReminder } = useReminders();
  const [editing, setEditing] = useState(false);

  const remindAt = new Date(reminder.remind_at);
  const overdue = isPast(remindAt) && !reminder.dismissed;

  const handleEdit = async (data: ReminderCreate) => {
    await updateReminder(reminder.id, data);
    setEditing(false);
  };

  return (
    <>
      <Card className={overdue ? 'border-destructive/50' : ''}>
        <CardContent className="flex items-start gap-4 p-4">
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <h3 className={`font-medium truncate ${reminder.dismissed ? 'line-through text-muted-foreground' : ''}`}>
                {reminder.title}
              </h3>
              {reminder.is_recurring && (
                <Badge variant="secondary" className="shrink-0">
                  <Repeat className="mr-1 h-3 w-3" />
                  Recurring
                </Badge>
              )}
              {overdue && (
                <Badge variant="destructive" className="shrink-0">Overdue</Badge>
              )}
              {reminder.dismissed && (
                <Badge variant="outline" className="shrink-0">Dismissed</Badge>
              )}
            </div>

            {reminder.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {reminder.description}
              </p>
            )}

            <p className="text-xs text-muted-foreground mt-2">
              {format(remindAt, 'PPP \'at\' p')} ({formatDistanceToNow(remindAt, { addSuffix: true })})
            </p>

            {reminder.recurrence_rule && (
              <p className="text-xs text-muted-foreground mt-1">
                Repeats: {reminder.recurrence_rule}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1 shrink-0">
            {!reminder.dismissed && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => dismissReminder(reminder.id)}
              >
                <BellOff className="mr-1 h-3 w-3" />
                Dismiss
              </Button>
            )}

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="h-8 w-8">
                  <MoreHorizontal className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => setEditing(true)}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuItem
                  className="text-destructive"
                  onClick={() => deleteReminder(reminder.id)}
                >
                  <Trash2 className="mr-2 h-4 w-4" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </CardContent>
      </Card>

      {editing && (
        <ReminderForm
          open={editing}
          onSubmit={handleEdit}
          onCancel={() => setEditing(false)}
          initialData={reminder}
        />
      )}
    </>
  );
}
