import { motion } from 'framer-motion';
import { Calendar, MessageSquare } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { PriorityBadge, CategoryBadge } from '@/components/ui/Badge';
import { Avatar } from '@/components/ui/Avatar';
import { formatDate, formatTime, truncate } from '@/lib/utils';
import { isOverdue } from '@/utils/priority';
import type { Task } from '@/types';
import { cn } from '@/lib/utils';

export function TaskCard({ task, onClick, dragHandleProps }: { task: Task; onClick: () => void; dragHandleProps?: Record<string, unknown> }) {
  const overdue = isOverdue(task);

  return (
    <GlassCard
      interactive
      onClick={onClick}
      whileHover={{ y: -3, rotate: -0.3 }}
      className={cn('cursor-pointer space-y-3 p-4', overdue && 'ring-1 ring-red-400/40')}
      {...dragHandleProps}
    >
      <div className="flex items-start justify-between gap-2">
        <CategoryBadge category={task.category} />
        <PriorityBadge priority={task.priority} />
      </div>

      <div>
        <h4 className="text-sm font-semibold text-slate-100">{task.title}</h4>
        {task.description && <p className="mt-1 text-xs text-slate-500">{truncate(task.description, 80)}</p>}
      </div>

      {task.labels.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {task.labels.slice(0, 3).map((label) => (
            <span key={label} className="rounded-full bg-white/5 px-2 py-0.5 text-[10px] text-slate-400">
              #{label}
            </span>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-white/5 pt-3">
        <div className="flex items-center gap-1.5 text-xs text-slate-500">
          {task.deadline_date && (
            <motion.span className={cn('flex items-center gap-1', overdue && 'text-red-400')}>
              <Calendar className="h-3.5 w-3.5" />
              {formatDate(task.deadline_date, { year: undefined })}
              {task.deadline_time && ` · ${formatTime(task.deadline_time)}`}
            </motion.span>
          )}
        </div>
        {task.assignee && <Avatar name={task.assignee.username} src={task.assignee.avatar_url} size="xs" />}
      </div>
    </GlassCard>
  );
}
