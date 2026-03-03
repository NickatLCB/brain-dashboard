'use client';

import Link from 'next/link';
import { useTodos } from '@/lib/context/todo-context';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { ScrollArea } from '@/components/ui/scroll-area';
import type { WidgetProps } from '@/lib/types';

export default function TodoWidget({ config }: WidgetProps) {
  const { todos, isLoaded, toggleTodo } = useTodos();

  const scope = (config.scope as string) ?? 'all';
  const showCompleted = (config.showCompleted as boolean) ?? false;

  const filteredTodos = todos.filter((todo) => {
    if (!showCompleted && todo.completed) return false;
    if (scope !== 'all' && todo.scope !== scope) return false;
    return !todo.archived;
  });

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Todo List</CardTitle>
      </CardHeader>
      <CardContent className="flex-1 overflow-hidden">
        {!isLoaded ? (
          <p className="text-sm text-muted-foreground">Loading...</p>
        ) : filteredTodos.length === 0 ? (
          <p className="text-sm text-muted-foreground">No todos found.</p>
        ) : (
          <ScrollArea className="h-full">
            <ul className="space-y-2">
              {filteredTodos.slice(0, 10).map((todo) => (
                <li key={todo.id} className="flex items-start gap-2">
                  <Checkbox
                    checked={todo.completed}
                    onCheckedChange={() => toggleTodo(todo.id)}
                    className="mt-0.5"
                  />
                  <span
                    className={`text-sm leading-tight ${
                      todo.completed ? 'line-through text-muted-foreground' : ''
                    }`}
                  >
                    {todo.title}
                  </span>
                </li>
              ))}
            </ul>
          </ScrollArea>
        )}
      </CardContent>
      <CardFooter className="pt-2">
        <Link href="/todos" className="text-xs text-muted-foreground hover:text-foreground">
          View All
        </Link>
      </CardFooter>
    </Card>
  );
}
