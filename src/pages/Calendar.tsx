import { useState } from 'react';
import { CalendarView } from '@/components/calendar/CalendarView';
import { TaskDetailsPanel } from '@/components/tasks/TaskDetailsPanel';
import { TaskModal } from '@/components/tasks/TaskModal';
import { useTasks } from '@/hooks/useTasks';
import type { Task } from '@/types';

export default function CalendarPage() {
  const { tasks } = useTasks();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  const openEdit = (task: Task) => {
    setSelectedTask(null);
    setEditingTask(task);
    setModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Calendar</h1>
        <p className="text-sm text-slate-500">Every deadline, color-coded by category.</p>
      </div>

      <CalendarView tasks={tasks} onTaskClick={setSelectedTask} />

      <TaskDetailsPanel task={selectedTask} onClose={() => setSelectedTask(null)} onEdit={openEdit} />
      <TaskModal open={modalOpen} onClose={() => setModalOpen(false)} task={editingTask} />
    </div>
  );
}
