import { useMemo, useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { TaskFilters, type TaskFilterState } from '@/components/tasks/TaskFilters';
import { KanbanBoard } from '@/components/tasks/KanbanBoard';
import { TaskListView } from '@/components/tasks/TaskListView';
import { TaskModal } from '@/components/tasks/TaskModal';
import { TaskDetailsPanel } from '@/components/tasks/TaskDetailsPanel';
import { Fab } from '@/components/ui/Fab';
import { useTasks } from '@/hooks/useTasks';
import type { Task } from '@/types';

export default function Tasks() {
  const { tasks, loading } = useTasks();
  const location = useLocation();
  const [view, setView] = useState<'kanban' | 'list'>('kanban');
  const [filters, setFilters] = useState<TaskFilterState>({ search: '', category: '', status: '' });
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    const openTaskId = (location.state as { openTaskId?: string })?.openTaskId;
    if (openTaskId && tasks.length) {
      const task = tasks.find((t) => t.id === openTaskId);
      if (task) setSelectedTask(task);
    }
  }, [location.state, tasks]);

  const filtered = useMemo(() => {
    return tasks.filter((task) => {
      if (filters.search && !task.title.toLowerCase().includes(filters.search.toLowerCase())) return false;
      if (filters.category && task.category !== filters.category) return false;
      if (filters.status && task.status !== filters.status) return false;
      return true;
    });
  }, [tasks, filters]);

  const openCreate = () => {
    setEditingTask(null);
    setModalOpen(true);
  };

  const openEdit = (task: Task) => {
    setSelectedTask(null);
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Tasks</h1>
          <p className="text-sm text-slate-500">Deadlines drive priority — closest due dates always float to the top.</p>
        </div>
        <Button onClick={openCreate} className="hidden md:inline-flex">
          <Plus className="h-4 w-4" /> New task
        </Button>
      </div>

      <TaskFilters filters={filters} onChange={setFilters} view={view} onViewChange={setView} />

      {loading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} key={view}>
          {view === 'kanban' ? (
            <KanbanBoard tasks={filtered} onTaskClick={setSelectedTask} />
          ) : (
            <TaskListView tasks={filtered} onTaskClick={setSelectedTask} />
          )}
        </motion.div>
      )}

      <Fab onClick={openCreate} />

      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} task={editingTask} />
      <TaskDetailsPanel task={selectedTask} onClose={() => setSelectedTask(null)} onEdit={openEdit} />
    </div>
  );
}
