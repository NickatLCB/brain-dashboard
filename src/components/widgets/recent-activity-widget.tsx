'use client';

import { Activity } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { WidgetProps } from '@/lib/types';

export default function RecentActivityWidget(_props: WidgetProps) {
  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Recent Activity</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col items-center justify-center">
        <Activity className="size-8 text-muted-foreground/50 mb-2" />
        <p className="text-sm text-muted-foreground">No recent activity</p>
        <p className="text-xs text-muted-foreground/70 mt-1">
          Activity will appear here as you use the dashboard.
        </p>
      </CardContent>
    </Card>
  );
}
