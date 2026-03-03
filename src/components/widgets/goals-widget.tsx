'use client';

import { useMemo } from 'react';
import Link from 'next/link';
import { Target } from 'lucide-react';
import { useGoals } from '@/lib/context/goal-context';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { WidgetProps } from '@/lib/types';

export default function GoalsWidget(_props: WidgetProps) {
  const { goals, isLoaded } = useGoals();

  const activeGoals = useMemo(() => {
    return goals.filter((g) => g.status === 'active').slice(0, 6);
  }, [goals]);

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Goals</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {!isLoaded ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : activeGoals.length === 0 ? (
          <p className="text-sm text-muted-foreground">No active goals.</p>
        ) : (
          <ScrollArea className="h-full">
            <ul className="space-y-4">
              {activeGoals.map((goal) => (
                <li key={goal.id} className="space-y-1">
                  <div className="flex items-center gap-2">
                    <Target className="size-4 text-muted-foreground shrink-0" />
                    <span className="text-sm leading-tight truncate">{goal.title}</span>
                  </div>
                  <div className="flex items-center gap-2 pl-6">
                    <Progress value={goal.progress} className="flex-1" />
                    <span className="text-xs text-muted-foreground whitespace-nowrap">
                      {goal.progress}%
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </CardContent>
      <CardFooter className="pt-2">
        <Link href="/goals" className="text-xs text-muted-foreground hover:text-foreground">
          View All
        </Link>
      </CardFooter>
    </Card>
  );
}
