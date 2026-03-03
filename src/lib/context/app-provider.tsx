'use client';

import { type ReactNode } from 'react';
import { AuthProvider } from './auth-context';
import { TagProvider } from './tag-context';
import { TodoProvider } from './todo-context';
import { ReminderProvider } from './reminder-context';
import { GoalProvider } from './goal-context';
import { NoteProvider } from './note-context';
import { NotificationProvider } from './notification-context';
import { DashboardProvider } from './dashboard-context';

export function AppProvider({ children }: { children: ReactNode }) {
  return (
    <AuthProvider>
      <TagProvider>
        <TodoProvider>
          <ReminderProvider>
            <GoalProvider>
              <NoteProvider>
                <NotificationProvider>
                  <DashboardProvider>
                    {children}
                  </DashboardProvider>
                </NotificationProvider>
              </NoteProvider>
            </GoalProvider>
          </ReminderProvider>
        </TodoProvider>
      </TagProvider>
    </AuthProvider>
  );
}
