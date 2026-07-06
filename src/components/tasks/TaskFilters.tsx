import { Search, LayoutGrid, List } from 'lucide-react';
import { TASK_CATEGORIES, TASK_STATUSES } from '@/types';
import { STATUS_LABEL } from '@/lib/constants';
import { cn } from '@/lib/utils';

export interface TaskFilterState {
  search: string;
  category: string;
  status: string;
}

export function TaskFilters({
  filters,
  onChange,
  view,
  onViewChange,
}: {
  filters: TaskFilterState;
  onChange: (filters: TaskFilterState) => void;
  view: 'kanban' | 'list';
  onViewChange: (view: 'kanban' | 'list') => void;
}) {
  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex flex-1 flex-col gap-3 sm:flex-row">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input
            value={filters.search}
            onChange={(e) => onChange({ ...filters, search: e.target.value })}
            placeholder="Search tasks..."
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-3 text-sm text-slate-200 outline-none focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
          />
        </div>

        <select
          value={filters.category}
          onChange={(e) => onChange({ ...filters, category: e.target.value })}
          className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-accent-purple/60"
        >
          <option value="" className="bg-base-900">All categories</option>
          {TASK_CATEGORIES.map((c) => (
            <option key={c} value={c} className="bg-base-900">
              {c}
            </option>
          ))}
        </select>

        <select
          value={filters.status}
          onChange={(e) => onChange({ ...filters, status: e.target.value })}
          className="rounded-xl border border-white/10 bg-white/[0.04] px-3 py-2.5 text-sm text-slate-200 outline-none focus:border-accent-purple/60"
        >
          <option value="" className="bg-base-900">All statuses</option>
          {TASK_STATUSES.map((s) => (
            <option key={s} value={s} className="bg-base-900">
              {STATUS_LABEL[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="glass flex gap-1 rounded-xl p-1">
        <button
          onClick={() => onViewChange('kanban')}
          className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors', view === 'kanban' ? 'bg-gradient-brand text-white' : 'text-slate-400 hover:text-slate-200')}
        >
          <LayoutGrid className="h-3.5 w-3.5" /> Board
        </button>
        <button
          onClick={() => onViewChange('list')}
          className={cn('flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors', view === 'list' ? 'bg-gradient-brand text-white' : 'text-slate-400 hover:text-slate-200')}
        >
          <List className="h-3.5 w-3.5" /> List
        </button>
      </div>
    </div>
  );
}
