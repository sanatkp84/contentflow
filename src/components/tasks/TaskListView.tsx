import { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, ArrowUpDown, Inbox } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { PriorityBadge, StatusBadge, CategoryBadge } from '@/components/ui/Badge';
import { EmptyState } from '@/components/ui/EmptyState';
import { formatDate } from '@/lib/utils';
import { getDeadlineTimestamp } from '@/utils/priority';
import type { Task } from '@/types';

type SortKey = 'deadline' | 'priority' | 'title' | 'status';

const PRIORITY_ORDER = { urgent: 0, high: 1, medium: 2, low: 3 };
const PAGE_SIZE = 8;

export function TaskListView({ tasks, onTaskClick }: { tasks: Task[]; onTaskClick: (task: Task) => void }) {
  const [sortKey, setSortKey] = useState<SortKey>('deadline');
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(0);

  const sorted = useMemo(() => {
    const copy = [...tasks];
    copy.sort((a, b) => {
      let cmp = 0;
      if (sortKey === 'deadline') {
        const da = getDeadlineTimestamp(a) ?? Infinity;
        const db = getDeadlineTimestamp(b) ?? Infinity;
        cmp = da - db;
      } else if (sortKey === 'priority') {
        cmp = PRIORITY_ORDER[a.priority] - PRIORITY_ORDER[b.priority];
      } else if (sortKey === 'title') {
        cmp = a.title.localeCompare(b.title);
      } else {
        cmp = a.status.localeCompare(b.status);
      }
      return sortAsc ? cmp : -cmp;
    });
    return copy;
  }, [tasks, sortKey, sortAsc]);

  const pageCount = Math.max(1, Math.ceil(sorted.length / PAGE_SIZE));
  const paginated = sorted.slice(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setSortAsc((a) => !a);
    else {
      setSortKey(key);
      setSortAsc(true);
    }
    setPage(0);
  };

  if (tasks.length === 0) {
    return <EmptyState icon={Inbox} title="No tasks found" description="Try adjusting your filters or create a new task." />;
  }

  const HeaderCell = ({ label, sortKeyName }: { label: string; sortKeyName: SortKey }) => (
    <th
      onClick={() => toggleSort(sortKeyName)}
      className="cursor-pointer select-none px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500 hover:text-slate-300"
    >
      <span className="flex items-center gap-1">
        {label} <ArrowUpDown className="h-3 w-3" />
      </span>
    </th>
  );

  return (
    <div className="glass overflow-hidden rounded-2xl">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px]">
          <thead className="border-b border-white/10">
            <tr>
              <HeaderCell label="Title" sortKeyName="title" />
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Category</th>
              <HeaderCell label="Priority" sortKeyName="priority" />
              <HeaderCell label="Status" sortKeyName="status" />
              <HeaderCell label="Deadline" sortKeyName="deadline" />
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">Assignee</th>
            </tr>
          </thead>
          <tbody>
            {paginated.map((task) => (
              <tr
                key={task.id}
                onClick={() => onTaskClick(task)}
                className="cursor-pointer border-b border-white/5 transition-colors last:border-0 hover:bg-white/[0.04]"
              >
                <td className="px-4 py-3.5">
                  <p className="text-sm font-medium text-slate-200">{task.title}</p>
                </td>
                <td className="px-4 py-3.5">
                  <CategoryBadge category={task.category} />
                </td>
                <td className="px-4 py-3.5">
                  <PriorityBadge priority={task.priority} />
                </td>
                <td className="px-4 py-3.5">
                  <StatusBadge status={task.status} />
                </td>
                <td className="px-4 py-3.5 text-sm text-slate-400">{task.deadline_date ? formatDate(task.deadline_date) : '—'}</td>
                <td className="px-4 py-3.5">
                  {task.assignee ? (
                    <div className="flex items-center gap-2">
                      <Avatar name={task.assignee.username} src={task.assignee.avatar_url} size="xs" />
                      <span className="text-sm text-slate-400">{task.assignee.username}</span>
                    </div>
                  ) : (
                    <span className="text-sm text-slate-600">Unassigned</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 px-4 py-3">
        <p className="text-xs text-slate-500">
          Page {page + 1} of {pageCount} &middot; {tasks.length} tasks
        </p>
        <div className="flex gap-1.5">
          <button
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            disabled={page >= pageCount - 1}
            onClick={() => setPage((p) => Math.min(pageCount - 1, p + 1))}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-white/10 disabled:opacity-30"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
