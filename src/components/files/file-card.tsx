'use client';

import {
  FileText,
  Image,
  Globe,
  Video,
  File,
  MoreHorizontal,
  Pencil,
  Trash2,
  ExternalLink,
} from 'lucide-react';
import type { FileRef, FileType } from '@/lib/types';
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const FILE_TYPE_ICONS: Record<FileType, React.ComponentType<{ className?: string }>> = {
  pdf: FileText,
  image: Image,
  website: Globe,
  video: Video,
  document: FileText,
  other: File,
};

const SOURCE_LABELS: Record<string, string> = {
  manual: 'Manual',
  ai_assistant: 'AI Assistant',
  n8n: 'n8n',
};

interface FileCardProps {
  file: FileRef;
  onEdit: (file: FileRef) => void;
  onDelete: (id: string) => void;
}

export function FileCard({ file, onEdit, onDelete }: FileCardProps) {
  const Icon = FILE_TYPE_ICONS[file.file_type] ?? File;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-start gap-2">
          <Icon className="h-5 w-5 mt-0.5 text-muted-foreground shrink-0" />
          <div className="min-w-0 flex-1">
            <CardTitle className="text-base truncate">{file.name}</CardTitle>
            {file.description && (
              <CardDescription className="mt-1 line-clamp-2">
                {file.description}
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
              <DropdownMenuItem onClick={() => onEdit(file)}>
                <Pencil className="mr-2 h-4 w-4" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => onDelete(file.id)}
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
          <Badge variant="secondary" className="capitalize">
            {file.file_type}
          </Badge>
          <Badge variant="outline">{SOURCE_LABELS[file.source] ?? file.source}</Badge>
        </div>

        {file.file_type === 'website' && file.url && (
          <a
            href={file.url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-sm text-primary hover:underline truncate"
          >
            <ExternalLink className="h-3 w-3 shrink-0" />
            <span className="truncate">{file.url}</span>
          </a>
        )}

        {file.brain_file_path && (
          <p className="text-sm text-muted-foreground truncate">
            Path: {file.brain_file_path}
          </p>
        )}
      </CardContent>
    </Card>
  );
}
