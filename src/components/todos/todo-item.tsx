'use client';

import { useState } from 'react';
import type { Todo, TodoCreate } from '@/lib/types';
import { PRIORITY_LABELS, PRIORITY_COLORS, SCOPE_LABELS } from '@/lib/constants';
import { useTodos } from '@/lib/context/todo-context';
import { format } from 'date-fns';
import { MoreHorizontal, Pencil, Trash2, GitBranch } from 'lucide-react';

import { Checkbox } from '@/components/ui/checkbox';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { TodoForm } from './todo-form';

interface TodoItemProps {
  todo: Todo;
}

export function TodoItem({ todo }: TodoItemProps) {
  const { toggleTodo, updateTodo, deleteTodo } = useTodos();
  const [editing, setEditing] = useState(false);

  const handleEdit = async (data: TodoCreate) => {
    await updateTodo(todo.id, data);
    setEditing(false);
  };

  return (
    <>
      <div className="flex items-center gap-3 rounded-lg border p-3 transition-colors hover:bg-accent/50">
        <Checkbox
          checked={todo.completed}
          onCheckedChange={() => toggleTodo(todo.id)}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            {todo.parent_id && (
              <GitBranch className="h-3 w-3 text-muted-foreground shrink-0" />
            )}
            <span
              className={`text-sm font-medium truncate ${
                todo.completed ? 'line-through text-muted-foreground' : ''
              }`}
            >
              {todo.title}
            </span>
          </div>

          <div className="flex items-center gap-2 mt-1">
            {todo.priority > 0 && (
              <Badge variant="outline" className={PRIORITY_COLORS[todo.priority]}>
                {PRIORITY_LABELS[todo.priority]}
              </Badge>
            )}
            <Badge variant="secondary">{SCOPE_LABELS[todo.scope]}</Badge>
            {todo.due_date && (
              <span className="text-xs text-muted-foreground">
                Due {format(new Date(todo.due_date), 'MMM d, yyyy')}
              </span>
            )}
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-8 w-8 shrink-0">
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onClick={() => setEditing(true)}>
              <Pencil className="mr-2 h-4 w-4" />
              Edit
            </DropdownMenuItem>
            <DropdownMenuItem
              className="text-destructive"
              onClick={() => deleteTodo(todo.id)}
            >
              <Trash2 className="mr-2 h-4 w-4" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {editing && (
        <TodoForm
          open={editing}
          onSubmit={handleEdit}
          onCancel={() => setEditing(false)}
          initialData={todo}
        />
      )}
    </>
  );
}
