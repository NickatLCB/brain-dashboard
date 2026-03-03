'use client';

import type { Todo } from '@/lib/types';
import { TodoItem } from './todo-item';
import { CheckSquare } from 'lucide-react';

interface TodoListProps {
  todos: Todo[];
}

export function TodoList({ todos }: TodoListProps) {
  if (todos.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-muted-foreground">
        <CheckSquare className="h-12 w-12 mb-3" />
        <p className="text-lg font-medium">No todos yet</p>
        <p className="text-sm">Add a todo to get started.</p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} />
      ))}
    </div>
  );
}
