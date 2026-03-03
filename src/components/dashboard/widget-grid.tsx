'use client';

import { useCallback } from 'react';
import { useDashboard } from '@/lib/context/dashboard-context';
import { getWidgetComponent } from '@/lib/widget-system/loader';
import { WidgetWrapper } from './widget-wrapper';
import type { WidgetPlacement } from '@/lib/types';

export function WidgetGrid() {
  const { layout, isLoaded, removeWidget, updateWidgetPlacement } = useDashboard();

  const handleConfigChange = useCallback(
    (placementId: string) => (config: Record<string, unknown>) => {
      updateWidgetPlacement(placementId, { config });
    },
    [updateWidgetPlacement]
  );

  if (!isLoaded) {
    return (
      <div className="grid grid-cols-12 gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="col-span-4 h-48 rounded-xl border bg-muted/50 animate-pulse"
          />
        ))}
      </div>
    );
  }

  const widgets: WidgetPlacement[] = layout?.layout ?? [];

  if (widgets.length === 0) {
    return null;
  }

  return (
    <div className="grid grid-cols-12 gap-4 auto-rows-[80px]">
      {widgets.map((placement) => {
        const WidgetComponent = getWidgetComponent(placement.widgetId);

        if (!WidgetComponent) {
          return null;
        }

        return (
          <WidgetWrapper
            key={placement.id}
            placement={placement}
            onRemove={removeWidget}
          >
            <WidgetComponent
              config={placement.config}
              size={{ w: placement.w, h: placement.h }}
              onConfigChange={handleConfigChange(placement.id)}
            />
          </WidgetWrapper>
        );
      })}
    </div>
  );
}
