'use client';

import { format } from 'date-fns';
import { MoreHorizontal, Pencil, Trash2, Target } from 'lucide-react';
import type { Goal, GoalStatus } from '@/lib/types';
import { GOAL_STATUS_LABELS, GOAL_SCOPE_LABELS } from '@/lib/constants';
import { useGoals } from '@/lib/context/goal-context';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardAction,
  CardDescription,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const STATUS_COLORS: Record<GoalStatus, string> = {
  active: 'bg-green-500/15 text-green-700 dark:text-green-400',
  paused: 'bg-yellow-500/15 text-yellow-700 dark:text-yellow-400',
  completed: 'bg-blue-500/15 text-blue-700 dark:text-blue-400',
  abandoned: 'bg-gray-500/15 text-gray-700 dark:text-gray-400',
};

interface GoalCardProps {
  goal: Goal;
  onEdit: (goal: Goal) => void;
}

export function GoalCard({ goal, onEdit }: GoalCardProps) {
  const { updateGoal, deleteGoal } = useGoals();

  const handleStatusChange = async (status: GoalStatus) => {
    await updateGoal(goal.id, { status });
  };

  const handleDelete = async () => {
    await deleteGoal(goal.id);
  };

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-2">
          <Target className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base truncate">{goal.title}</CardTitle>
            {goal.description && (
              <CardDescription className="mt-1 line-clamp-2">
                {goal.description}
              </CardDescription>
            )}
          </div>
        </div>
        <CardAction>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-8 w-8">
                <MoreHorizontal className="h-4 w-4" />
                <span className="sr-only">Open menu</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onEdit(goal)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSub>
                <DropdownMenuSubTrigger>Change Status</DropdownMenuSubTrigger>
                <DropdownMenuSubContent>
                  {(Object.keys(GOAL_STATUS_LABELS) as GoalStatus[]).map((status) => (
                    <DropdownMenuItem
                      key={status}
                      onClick={() => handleStatusChange(status)}
                      disabled={goal.status === status}
                    >
                      {GOAL_STATUS_LABELS[status]}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuSubContent>
              </DropdownMenuSub>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex items-center gap-2 flex-wrap">
          <Badge variant="secondary">{GOAL_SCOPE_LABELS[goal.scope]}</Badge>
          <Badge variant="outline" className={STATUS_COLORS[goal.status]}>
            {GOAL_STATUS_LABELS[goal.status]}
          </Badge>
        </div>

        <div className="space-y-1">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Progress</span>
            <span className="font-medium">{goal.progress}%</span>
          </div>
          <Progress value={goal.progress} />
        </div>

        {goal.target_date && (
          <p className="text-sm text-muted-foreground">
            Target: {format(new Date(goal.target_date), 'MMM d, yyyy')}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
