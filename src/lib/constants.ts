export const TAG_COLORS = [
  '#ef4444', '#f97316', '#f59e0b', '#eab308',
  '#84cc16', '#22c55e', '#14b8a6', '#06b6d4',
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7',
  '#d946ef', '#ec4899', '#f43f5e', '#64748b',
];

export const PRIORITY_LABELS: Record<number, string> = {
  0: 'None',
  1: 'Low',
  2: 'Medium',
  3: 'High',
};

export const PRIORITY_COLORS: Record<number, string> = {
  0: '',
  1: 'text-blue-500',
  2: 'text-yellow-500',
  3: 'text-red-500',
};

export const SCOPE_LABELS: Record<string, string> = {
  daily: 'Daily',
  yearly: 'Yearly',
  work: 'Work',
  personal: 'Personal',
};

export const GOAL_SCOPE_LABELS: Record<string, string> = {
  personal: 'Personal',
  work: 'Work',
  health: 'Health',
  learning: 'Learning',
  financial: 'Financial',
};

export const GOAL_STATUS_LABELS: Record<string, string> = {
  active: 'Active',
  paused: 'Paused',
  completed: 'Completed',
  abandoned: 'Abandoned',
};

export const NAV_ITEMS = [
  { href: '/', label: 'Dashboard', icon: 'LayoutDashboard' as const },
  { href: '/todos', label: 'Todos', icon: 'CheckSquare' as const },
  { href: '/reminders', label: 'Reminders', icon: 'Bell' as const },
  { href: '/notes', label: 'Notes', icon: 'FileText' as const },
  { href: '/goals', label: 'Goals', icon: 'Target' as const },
  { href: '/files', label: 'Files', icon: 'FolderOpen' as const },
  { href: '/settings', label: 'Settings', icon: 'Settings' as const },
];
