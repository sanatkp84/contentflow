import type { Task, TaskPriority } from '@/types';

/**
 * Deadline is the single source of truth for priority — no manual override.
 * < 24h urgent, < 3 days high, < 7 days medium, otherwise low.
 * Tasks with no deadline are always "low" so they never crowd out dated work.
 */
export function getDeadlineTimestamp(task: Pick<Task, 'deadline_date' | 'deadline_time'>): number | null {
  if (!task.deadline_date) return null;
  const time = task.deadline_time ?? '23:59';
  // Postgres returns `time` columns as "HH:MM:SS", but form inputs give "HH:MM" —
  // only pad with seconds when they're not already present.
  const normalizedTime = time.split(':').length === 2 ? `${time}:00` : time;
  const iso = `${task.deadline_date}T${normalizedTime}`;
  const ts = new Date(iso).getTime();
  return Number.isNaN(ts) ? null : ts;
}

export function calculatePriority(task: Pick<Task, 'deadline_date' | 'deadline_time'>): TaskPriority {
  const deadline = getDeadlineTimestamp(task);
  if (deadline === null) return 'low';

  const hoursRemaining = (deadline - Date.now()) / (1000 * 60 * 60);

  if (hoursRemaining <= 24) return 'urgent';
  if (hoursRemaining <= 72) return 'high';
  if (hoursRemaining <= 168) return 'medium';
  return 'low';
}

const PRIORITY_WEIGHT: Record<TaskPriority, number> = {
  urgent: 0,
  high: 1,
  medium: 2,
  low: 3,
};

/**
 * Sorts tasks so the closest deadlines always float to the top, with
 * undated tasks pushed to the bottom. Completed tasks are excluded by callers.
 */
export function sortByUrgency(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const da = getDeadlineTimestamp(a);
    const db = getDeadlineTimestamp(b);

    if (da === null && db === null) {
      return PRIORITY_WEIGHT[a.priority] - PRIORITY_WEIGHT[b.priority];
    }
    if (da === null) return 1;
    if (db === null) return -1;
    return da - db;
  });
}

export const PRIORITY_LABEL: Record<TaskPriority, string> = {
  urgent: 'Urgent',
  high: 'High',
  medium: 'Medium',
  low: 'Low',
};

export const PRIORITY_COLOR: Record<TaskPriority, string> = {
  urgent: '#F87171',
  high: '#FB923C',
  medium: '#FBBF24',
  low: '#34D399',
};

export function isOverdue(task: Pick<Task, 'deadline_date' | 'deadline_time' | 'status'>): boolean {
  if (task.status === 'done') return false;
  const deadline = getDeadlineTimestamp(task);
  if (deadline === null) return false;
  return deadline < Date.now();
}
