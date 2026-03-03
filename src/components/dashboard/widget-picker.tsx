'use client';

import {
  CheckSquare,
  Calendar,
  Bell,
  Target,
  FileText,
  PenLine,
  Activity,
  type LucideIcon,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { builtInWidgetDefinitions } from '@/lib/widget-system/registry';
import { useDashboard } from '@/lib/context/dashboard-context';
import type { WidgetDefinition } from '@/lib/types';

const iconMap: Record<string, LucideIcon> = {
  CheckSquare,
  Calendar,
  Bell,
  Target,
  FileText,
  PenLine,
  Activity,
};

interface WidgetPickerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function WidgetPicker({ open, onOpenChange }: WidgetPickerProps) {
  const { addWidget } = useDashboard();

  const handleAddWidget = async (definition: WidgetDefinition) => {
    const defaultConfig: Record<string, unknown> = {};
    if (definition.configSchema) {
      for (const [key, field] of Object.entries(definition.configSchema)) {
        defaultConfig[key] = field.default;
      }
    }

    await addWidget(definition.id, defaultConfig);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Add Widget</DialogTitle>
          <DialogDescription>Choose a widget to add to your dashboard.</DialogDescription>
        </DialogHeader>
        <ScrollArea className="max-h-[400px]">
          <div className="grid grid-cols-2 gap-3 p-1">
            {builtInWidgetDefinitions.map((definition) => {
              const Icon = iconMap[definition.icon];

              return (
                <Card
                  key={definition.id}
                  className="cursor-pointer transition-colors hover:bg-accent py-3"
                  onClick={() => handleAddWidget(definition)}
                >
                  <CardContent className="flex items-start gap-3 px-4 py-0">
                    {Icon && (
                      <div className="rounded-md bg-primary/10 p-2">
                        <Icon className="size-4 text-primary" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <p className="text-sm font-medium leading-tight">{definition.name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5 line-clamp-2">
                        {definition.description}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </DialogContent>
    </Dialog>
  );
}
