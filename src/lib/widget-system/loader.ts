import dynamic from 'next/dynamic';
import type { WidgetProps } from '@/lib/types';
import type { ComponentType } from 'react';

const widgetComponentMap: Record<string, ComponentType<WidgetProps>> = {
  'todo-widget': dynamic(() => import('@/components/widgets/todo-widget')),
  'calendar-widget': dynamic(() => import('@/components/widgets/calendar-widget')),
  'reminder-widget': dynamic(() => import('@/components/widgets/reminder-widget')),
  'goals-widget': dynamic(() => import('@/components/widgets/goals-widget')),
  'notes-widget': dynamic(() => import('@/components/widgets/notes-widget')),
  'quick-note-widget': dynamic(() => import('@/components/widgets/quick-note-widget')),
  'recent-activity-widget': dynamic(() => import('@/components/widgets/recent-activity-widget')),
};

export function getWidgetComponent(widgetId: string): ComponentType<WidgetProps> | null {
  return widgetComponentMap[widgetId] ?? null;
}
