'use client';

import { Component, type ReactNode } from 'react';
import { MoreHorizontal, Trash2 } from 'lucide-react';
import { Card, CardHeader, CardTitle, CardAction } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import type { WidgetPlacement } from '@/lib/types';
import { builtInWidgetDefinitions } from '@/lib/widget-system/registry';

interface WidgetWrapperProps {
  placement: WidgetPlacement;
  onRemove: (id: string) => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class WidgetErrorBoundary extends Component<
  { children: ReactNode; widgetName: string },
  ErrorBoundaryState
> {
  constructor(props: { children: ReactNode; widgetName: string }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center h-full p-4 text-center">
          <p className="text-sm font-medium text-destructive">Widget Error</p>
          <p className="text-xs text-muted-foreground mt-1">
            {this.props.widgetName} failed to render.
          </p>
        </div>
      );
    }
    return this.props.children;
  }
}

export function WidgetWrapper({ placement, onRemove, children }: WidgetWrapperProps) {
  const definition = builtInWidgetDefinitions.find((d) => d.id === placement.widgetId);
  const widgetName = definition?.name ?? 'Widget';

  return (
    <div
      className="relative"
      style={{
        gridColumn: `span ${placement.w}`,
        gridRow: `span ${placement.h}`,
      }}
    >
      <Card className="h-full overflow-hidden">
        <CardHeader className="pb-0 pt-3 px-4">
          <CardTitle className="text-xs font-medium text-muted-foreground uppercase tracking-wider">
            {widgetName}
          </CardTitle>
          <CardAction>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon-xs">
                  <MoreHorizontal className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem
                  variant="destructive"
                  onClick={() => onRemove(placement.id)}
                >
                  <Trash2 className="size-4" />
                  Remove
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </CardAction>
        </CardHeader>
        <div className="flex-1 overflow-hidden p-0">
          <WidgetErrorBoundary widgetName={widgetName}>
            {children}
          </WidgetErrorBoundary>
        </div>
      </Card>
    </div>
  );
}
