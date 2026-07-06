export type TaskStatus = 'pending' | 'in_progress' | 'done';

export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';

export type TaskCategory =
  | 'Creatives'
  | 'Long Videos'
  | 'Reels'
  | 'Scripts'
  | 'Ideas'
  | 'Meetings'
  | 'Personal';

export const TASK_CATEGORIES: TaskCategory[] = [
  'Creatives',
  'Long Videos',
  'Reels',
  'Scripts',
  'Ideas',
  'Meetings',
  'Personal',
];

export const TASK_STATUSES: TaskStatus[] = ['pending', 'in_progress', 'done'];

export interface Profile {
  id: string;
  username: string;
  email: string;
  avatar_url: string | null;
  role: 'owner' | 'admin' | 'member';
  created_at: string;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  category: TaskCategory;
  assigned_to: string | null;
  created_by: string;
  deadline_date: string | null;
  deadline_time: string | null;
  priority: TaskPriority;
  status: TaskStatus;
  labels: string[];
  created_at: string;
  updated_at: string;
  completed_at: string | null;
  assignee?: Profile | null;
  creator?: Profile | null;
}

export interface Comment {
  id: string;
  task_id: string;
  user_id: string;
  content: string;
  created_at: string;
  author?: Profile | null;
}

export interface ActivityLog {
  id: string;
  user_id: string;
  task_id: string | null;
  action: string;
  details: string | null;
  created_at: string;
  actor?: Profile | null;
}

export interface ReportRecord {
  id: string;
  generated_by: string;
  month: string;
  created_at: string;
  stats: Record<string, unknown>;
}
