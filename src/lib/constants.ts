import type { TaskCategory, TaskStatus } from '@/types';

export const CATEGORY_COLOR: Record<TaskCategory, string> = {
  Creatives: '#7C3AED',
  'Long Videos': '#22D3EE',
  Reels: '#F472B6',
  Scripts: '#FBBF24',
  Ideas: '#34D399',
  Meetings: '#818CF8',
  Personal: '#F87171',
};

export const STATUS_LABEL: Record<TaskStatus, string> = {
  pending: 'Pending',
  in_progress: 'In Progress',
  done: 'Done',
};

export const STATUS_COLOR: Record<TaskStatus, string> = {
  pending: '#94A3B8',
  in_progress: '#22D3EE',
  done: '#34D399',
};

export const APP_NAME = import.meta.env.VITE_APP_NAME || 'ContentFlow';
export const COMPANY_NAME = import.meta.env.VITE_COMPANY_NAME || 'ContentFlow Studio';
