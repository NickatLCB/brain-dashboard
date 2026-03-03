// ==================== User & Auth ====================

export interface Profile {
  id: string;
  display_name: string;
  email: string;
  brain_directory: string;
  telegram_chat_id: string | null;
  created_at: string;
}

// ==================== Todos ====================

export type TodoScope = 'daily' | 'yearly' | 'work' | 'personal';
export type Priority = 0 | 1 | 2 | 3;

export interface Todo {
  id: string;
  user_id: string;
  title: string;
  description: string;
  completed: boolean;
  archived: boolean;
  priority: Priority;
  scope: TodoScope;
  due_date: string | null;
  completed_at: string | null;
  parent_id: string | null;
  goal_id: string | null;
  brain_file_path: string | null;
  created_at: string;
  updated_at: string;
}

export type TodoCreate = Omit<Todo, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'completed_at'>;
export type TodoUpdate = Partial<TodoCreate>;

// ==================== Reminders ====================

export interface Reminder {
  id: string;
  user_id: string;
  title: string;
  description: string;
  remind_at: string;
  is_recurring: boolean;
  recurrence_rule: string | null;
  dismissed: boolean;
  snoozed_until: string | null;
  todo_id: string | null;
  created_at: string;
  updated_at: string;
}

export type ReminderCreate = Omit<Reminder, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type ReminderUpdate = Partial<ReminderCreate>;

// ==================== Goals ====================

export type GoalScope = 'personal' | 'work' | 'health' | 'learning' | 'financial';
export type GoalStatus = 'active' | 'paused' | 'completed' | 'abandoned';

export interface Goal {
  id: string;
  user_id: string;
  title: string;
  description: string;
  scope: GoalScope;
  status: GoalStatus;
  progress: number;
  target_date: string | null;
  parent_id: string | null;
  created_at: string;
  updated_at: string;
}

export type GoalCreate = Omit<Goal, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type GoalUpdate = Partial<GoalCreate>;

// ==================== Notes ====================

export interface NoteMetadata {
  id: string;
  user_id: string;
  title: string;
  brain_file_path: string;
  summary: string;
  is_pinned: boolean;
  content_hash: string | null;
  last_synced_at: string;
  created_at: string;
  updated_at: string;
}

export type NoteMetadataCreate = Omit<NoteMetadata, 'id' | 'user_id' | 'created_at' | 'updated_at' | 'last_synced_at'>;
export type NoteMetadataUpdate = Partial<NoteMetadataCreate>;

// ==================== Tags ====================

export interface Tag {
  id: string;
  name: string;
  color: string;
  created_at: string;
}

export type TagCreate = Omit<Tag, 'id' | 'created_at'>;

export type TaggableType = 'todo' | 'note' | 'goal' | 'file_ref' | 'reminder';

export interface Taggable {
  id: string;
  tag_id: string;
  taggable_id: string;
  taggable_type: TaggableType;
  user_id: string;
}

// ==================== File References ====================

export type FileType = 'pdf' | 'image' | 'website' | 'video' | 'document' | 'other';
export type FileSource = 'manual' | 'ai_assistant' | 'n8n';

export interface FileRef {
  id: string;
  user_id: string;
  name: string;
  file_type: FileType;
  url: string | null;
  brain_file_path: string | null;
  description: string;
  source: FileSource;
  created_at: string;
  updated_at: string;
}

export type FileRefCreate = Omit<FileRef, 'id' | 'user_id' | 'created_at' | 'updated_at'>;
export type FileRefUpdate = Partial<FileRefCreate>;

// ==================== Dashboard & Widgets ====================

export interface WidgetDefinition {
  id: string;
  name: string;
  description: string;
  icon: string;
  category: 'productivity' | 'notes' | 'tracking' | 'utility' | 'custom';
  defaultSize: { w: number; h: number };
  minSize: { w: number; h: number };
  maxSize: { w: number; h: number };
  configSchema?: Record<string, WidgetConfigField>;
  component: string;
  isCustom: boolean;
}

export interface WidgetConfigField {
  type: 'string' | 'number' | 'boolean' | 'select';
  label: string;
  default: unknown;
  options?: { label: string; value: string }[];
}

export interface WidgetPlacement {
  id: string;
  widgetId: string;
  x: number;
  y: number;
  w: number;
  h: number;
  config: Record<string, unknown>;
}

export interface DashboardLayout {
  id: string;
  user_id: string;
  name: string;
  layout: WidgetPlacement[];
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface WidgetProps {
  config: Record<string, unknown>;
  size: { w: number; h: number };
  onConfigChange: (config: Record<string, unknown>) => void;
}

// ==================== Notifications ====================

export type NotificationType = 'info' | 'warning' | 'success' | 'error' | 'reminder';
export type NotificationSource = 'system' | 'n8n' | 'ai_assistant' | 'reminder';

export interface Notification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  type: NotificationType;
  source: NotificationSource;
  read: boolean;
  action_url: string | null;
  created_at: string;
}

// ==================== Activity Log ====================

export type ActivitySource = 'dashboard' | 'n8n' | 'ai_assistant' | 'system';

export interface ActivityLog {
  id: string;
  user_id: string;
  action: string;
  entity_type: string;
  entity_id: string;
  entity_title: string | null;
  metadata: Record<string, unknown>;
  source: ActivitySource;
  created_at: string;
}

// ==================== Brain File System ====================

export interface BrainFileNode {
  name: string;
  path: string;
  isDirectory: boolean;
  size: number;
  modifiedAt: string;
  children?: BrainFileNode[];
}

export interface BrainFileContent {
  content: string;
  frontmatter: Record<string, unknown>;
  path: string;
  size: number;
  modifiedAt: string;
}

export interface BrainSearchResult {
  path: string;
  line: number;
  content: string;
  context: string;
}

// ==================== n8n Webhook ====================

export interface N8nWebhookPayload {
  event: string;
  user_email: string;
  payload: Record<string, unknown>;
}
