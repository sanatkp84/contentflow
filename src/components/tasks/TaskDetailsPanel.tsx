import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Calendar, Clock, Edit3, Trash2, User as UserIcon } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Button } from '@/components/ui/Button';
import { PriorityBadge, StatusBadge, CategoryBadge } from '@/components/ui/Badge';
import { CommentThread } from './CommentThread';
import { formatDate, formatTime } from '@/lib/utils';
import { useTasks } from '@/hooks/useTasks';
import { useToast } from '@/contexts/ToastContext';
import type { Task } from '@/types';

export function TaskDetailsPanel({
  task,
  onClose,
  onEdit,
}: {
  task: Task | null;
  onClose: () => void;
  onEdit: (task: Task) => void;
}) {
  const { deleteTask } = useTasks();
  const { push } = useToast();

  const handleDelete = async () => {
    if (!task) return;
    if (!confirm('Delete this task permanently?')) return;
    try {
      await deleteTask(task.id);
      push({ type: 'success', title: 'Task deleted' });
      onClose();
    } catch (err) {
      push({ type: 'error', title: 'Could not delete task', description: (err as Error).message });
    }
  };

  return createPortal(
    <AnimatePresence>
      {task && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 320, damping: 34 }}
            className="glass-strong relative z-10 flex h-full w-full max-w-md flex-col overflow-y-auto border-l border-white/10 sm:max-w-lg"
          >
            <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/10 bg-base-900/70 px-6 py-4 backdrop-blur-xl">
              <h2 className="text-base font-semibold text-slate-100">Task details</h2>
              <div className="flex items-center gap-1">
                <button onClick={() => onEdit(task)} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                  <Edit3 className="h-4 w-4" />
                </button>
                <button onClick={handleDelete} className="rounded-lg p-2 text-slate-400 hover:bg-red-500/10 hover:text-red-400">
                  <Trash2 className="h-4 w-4" />
                </button>
                <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-white/10 hover:text-white">
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-6 p-6">
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  <CategoryBadge category={task.category} />
                  <PriorityBadge priority={task.priority} />
                  <StatusBadge status={task.status} />
                </div>
                <h3 className="text-xl font-bold text-slate-100">{task.title}</h3>
                {task.description && <p className="text-sm leading-relaxed text-slate-400">{task.description}</p>}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="glass rounded-xl p-3.5">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Calendar className="h-3.5 w-3.5" /> Deadline
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-200">
                    {task.deadline_date ? formatDate(task.deadline_date) : 'Not set'}
                  </p>
                </div>
                <div className="glass rounded-xl p-3.5">
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <Clock className="h-3.5 w-3.5" /> Time
                  </p>
                  <p className="mt-1 text-sm font-medium text-slate-200">{task.deadline_time ? formatTime(task.deadline_time) : 'Not set'}</p>
                </div>
              </div>

              <div className="glass flex items-center gap-3 rounded-xl p-3.5">
                <Avatar name={task.assignee?.username ?? 'Unassigned'} src={task.assignee?.avatar_url} size="sm" />
                <div>
                  <p className="flex items-center gap-1.5 text-xs text-slate-500">
                    <UserIcon className="h-3.5 w-3.5" /> Assigned to
                  </p>
                  <p className="text-sm font-medium text-slate-200">{task.assignee?.username ?? 'Unassigned'}</p>
                </div>
              </div>

              <div className="relative border-l border-white/10 pl-4">
                <div className="space-y-4">
                  <div className="relative">
                    <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-accent-purple" />
                    <p className="text-xs text-slate-500">Created {formatDate(task.created_at)}</p>
                  </div>
                  {task.completed_at && (
                    <div className="relative">
                      <span className="absolute -left-[21px] top-1 h-2.5 w-2.5 rounded-full bg-emerald-400" />
                      <p className="text-xs text-slate-500">Completed {formatDate(task.completed_at)}</p>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h4 className="mb-3 text-sm font-semibold text-slate-200">Comments</h4>
                <CommentThread taskId={task.id} />
              </div>
            </div>

            <div className="border-t border-white/10 p-4">
              <Button variant="secondary" className="w-full justify-center" onClick={onClose}>
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
