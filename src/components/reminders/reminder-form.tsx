'use client';

import { useState } from 'react';
import type { ReminderCreate } from '@/lib/types';
import { format } from 'date-fns';
import { CalendarIcon } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Calendar } from '@/components/ui/calendar';
import { Switch } from '@/components/ui/switch';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';

interface ReminderFormProps {
  open: boolean;
  onSubmit: (data: ReminderCreate) => void;
  onCancel: () => void;
  initialData?: Partial<ReminderCreate>;
}

export function ReminderForm({ open, onSubmit, onCancel, initialData }: ReminderFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? '');
  const [description, setDescription] = useState(initialData?.description ?? '');
  const [remindDate, setRemindDate] = useState<Date | undefined>(
    initialData?.remind_at ? new Date(initialData.remind_at) : undefined
  );
  const [remindTime, setRemindTime] = useState(() => {
    if (initialData?.remind_at) {
      const d = new Date(initialData.remind_at);
      return `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
    }
    return '09:00';
  });
  const [isRecurring, setIsRecurring] = useState(initialData?.is_recurring ?? false);
  const [recurrenceRule, setRecurrenceRule] = useState(initialData?.recurrence_rule ?? '');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !remindDate) return;

    const [hours, minutes] = remindTime.split(':').map(Number);
    const remindAt = new Date(remindDate);
    remindAt.setHours(hours, minutes, 0, 0);

    onSubmit({
      title: title.trim(),
      description: description.trim(),
      remind_at: remindAt.toISOString(),
      is_recurring: isRecurring,
      recurrence_rule: isRecurring ? recurrenceRule.trim() || null : null,
      dismissed: initialData?.dismissed ?? false,
      snoozed_until: initialData?.snoozed_until ?? null,
      todo_id: initialData?.todo_id ?? null,
    });
  };

  return (
    <Dialog open={open} onOpenChange={(isOpen) => { if (!isOpen) onCancel(); }}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>{initialData ? 'Edit Reminder' : 'Add Reminder'}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="reminder-title">Title</Label>
            <Input
              id="reminder-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What to remember?"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="reminder-description">Description</Label>
            <Textarea
              id="reminder-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add details..."
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className={cn(
                      'w-full justify-start text-left font-normal',
                      !remindDate && 'text-muted-foreground'
                    )}
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {remindDate ? format(remindDate, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={remindDate}
                    onSelect={setRemindDate}
                    initialFocus
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div className="space-y-2">
              <Label htmlFor="remind-time">Time</Label>
              <Input
                id="remind-time"
                type="time"
                value={remindTime}
                onChange={(e) => setRemindTime(e.target.value)}
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg border p-3">
            <div>
              <Label htmlFor="recurring-switch">Recurring</Label>
              <p className="text-sm text-muted-foreground">Repeat this reminder</p>
            </div>
            <Switch
              id="recurring-switch"
              checked={isRecurring}
              onCheckedChange={setIsRecurring}
            />
          </div>

          {isRecurring && (
            <div className="space-y-2">
              <Label htmlFor="recurrence-rule">Recurrence Rule</Label>
              <Input
                id="recurrence-rule"
                value={recurrenceRule}
                onChange={(e) => setRecurrenceRule(e.target.value)}
                placeholder="e.g. every day, every week, every month"
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="submit">{initialData ? 'Save Changes' : 'Add Reminder'}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
