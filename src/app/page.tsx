'use client';

import { useState } from 'react';
import { Plus, LayoutDashboard } from 'lucide-react';
import { DashboardShell } from '@/components/layout/dashboard-shell';
import { WidgetGrid } from '@/components/dashboard/widget-grid';
import { WidgetPicker } from '@/components/dashboard/widget-picker';
import { Button } from '@/components/ui/button';
import { useDashboard } from '@/lib/context/dashboard-context';

function DashboardContent() {
  const [pickerOpen, setPickerOpen] = useState(false);
  const { layout, isLoaded } = useDashboard();

  const isEmpty = isLoaded && (!layout?.layout || layout.layout.length === 0);

  return (
    <>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <Button size="sm" onClick={() => setPickerOpen(true)}>
          <Plus className="size-4" />
          Add Widget
        </Button>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center py-24 text-center">
          <div className="rounded-full bg-muted p-4 mb-4">
            <LayoutDashboard className="size-8 text-muted-foreground" />
          </div>
          <h2 className="text-lg font-medium mb-1">Welcome to your Dashboard</h2>
          <p className="text-sm text-muted-foreground mb-6 max-w-sm">
            Your dashboard is empty. Add widgets to customize your view and keep track of
            what matters most.
          </p>
          <Button onClick={() => setPickerOpen(true)}>
            <Plus className="size-4" />
            Add your first widget
          </Button>
        </div>
      ) : (
        <WidgetGrid />
      )}

      <WidgetPicker open={pickerOpen} onOpenChange={setPickerOpen} />
    </>
  );
}

export default function Home() {
  return (
    <DashboardShell>
      <DashboardContent />
    </DashboardShell>
  );
}
