'use client';

import { createContext, useContext, useState, useEffect, useCallback, type ReactNode } from 'react';
import type { DashboardLayout, WidgetPlacement } from '@/lib/types';

interface DashboardContextType {
  layout: DashboardLayout | null;
  isLoaded: boolean;
  updateLayout: (widgets: WidgetPlacement[]) => Promise<void>;
  addWidget: (widgetId: string, config?: Record<string, unknown>) => Promise<void>;
  removeWidget: (placementId: string) => Promise<void>;
  updateWidgetPlacement: (id: string, updates: Partial<WidgetPlacement>) => Promise<void>;
}

const DashboardContext = createContext<DashboardContextType | undefined>(undefined);

export function DashboardProvider({ children }: { children: ReactNode }) {
  const [layout, setLayout] = useState<DashboardLayout | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const fetchLayout = async () => {
      try {
        const res = await fetch('/api/widgets/layout');
        if (res.ok) {
          const data = await res.json();
          setLayout(data);
        }
      } catch (error) {
        console.error('Failed to fetch dashboard layout:', error);
      } finally {
        setIsLoaded(true);
      }
    };

    fetchLayout();
  }, []);

  const updateLayout = useCallback(async (widgets: WidgetPlacement[]) => {
    const res = await fetch('/api/widgets/layout', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ layout: widgets }),
    });

    if (!res.ok) {
      throw new Error('Failed to update dashboard layout');
    }

    const updated: DashboardLayout = await res.json();
    setLayout(updated);
  }, []);

  const addWidget = useCallback(async (widgetId: string, config: Record<string, unknown> = {}) => {
    if (!layout) return;

    const newPlacement: WidgetPlacement = {
      id: crypto.randomUUID(),
      widgetId,
      x: 0,
      y: 0,
      w: 4,
      h: 3,
      config,
    };

    const updatedWidgets = [...layout.layout, newPlacement];
    await updateLayout(updatedWidgets);
  }, [layout, updateLayout]);

  const removeWidget = useCallback(async (placementId: string) => {
    if (!layout) return;

    const updatedWidgets = layout.layout.filter((w) => w.id !== placementId);
    await updateLayout(updatedWidgets);
  }, [layout, updateLayout]);

  const updateWidgetPlacement = useCallback(async (id: string, updates: Partial<WidgetPlacement>) => {
    if (!layout) return;

    const updatedWidgets = layout.layout.map((w) =>
      w.id === id ? { ...w, ...updates } : w
    );
    await updateLayout(updatedWidgets);
  }, [layout, updateLayout]);

  return (
    <DashboardContext.Provider
      value={{
        layout,
        isLoaded,
        updateLayout,
        addWidget,
        removeWidget,
        updateWidgetPlacement,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
}

export function useDashboard() {
  const context = useContext(DashboardContext);
  if (context === undefined) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
}
