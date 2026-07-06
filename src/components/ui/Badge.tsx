import { cn } from '@/lib/utils';
import type { TaskPriority, TaskStatus } from '@/types';
import { PRIORITY_COLOR, PRIORITY_LABEL } from '@/utils/priority';
import { STATUS_COLOR, STATUS_LABEL, CATEGORY_COLOR } from '@/lib/constants';
import type { TaskCategory } from '@/types';

export function Badge({ children, className, color }: { children: React.ReactNode; className?: string; color?: string }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium', className)}
      style={
        color
          ? { backgroundColor: `${color}1a`, color, boxShadow: `inset 0 0 0 1px ${color}33` }
          : undefined
      }
    >
      {color && <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: color }} />}
      {children}
    </span>
  );
}

export function PriorityBadge({ priority }: { priority: TaskPriority }) {
  return <Badge color={PRIORITY_COLOR[priority]}>{PRIORITY_LABEL[priority]}</Badge>;
}

export function StatusBadge({ status }: { status: TaskStatus }) {
  return <Badge color={STATUS_COLOR[status]}>{STATUS_LABEL[status]}</Badge>;
}

export function CategoryBadge({ category }: { category: TaskCategory }) {
  return <Badge color={CATEGORY_COLOR[category]}>{category}</Badge>;
}
