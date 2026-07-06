import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { useProfiles } from '@/hooks/useProfiles';
import { useTasks, type CreateTaskInput } from '@/hooks/useTasks';
import { useToast } from '@/contexts/ToastContext';
import { TASK_CATEGORIES, TASK_STATUSES } from '@/types';
import type { Task } from '@/types';
import { STATUS_LABEL } from '@/lib/constants';

interface TaskModalProps {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultStatus?: Task['status'];
}

interface FormValues {
  title: string;
  description: string;
  category: CreateTaskInput['category'];
  assigned_to: string;
  deadline_date: string;
  deadline_time: string;
  status: Task['status'];
  labels: string;
}

export function TaskModal({ open, onClose, task, defaultStatus }: TaskModalProps) {
  const { profiles } = useProfiles();
  const { createTask, updateTask } = useTasks();
  const { push } = useToast();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>();

  useEffect(() => {
    if (open) {
      reset({
        title: task?.title ?? '',
        description: task?.description ?? '',
        category: task?.category ?? 'Ideas',
        assigned_to: task?.assigned_to ?? '',
        deadline_date: task?.deadline_date ?? '',
        deadline_time: task?.deadline_time?.slice(0, 5) ?? '',
        status: task?.status ?? defaultStatus ?? 'pending',
        labels: task?.labels?.join(', ') ?? '',
      });
    }
  }, [open, task, defaultStatus, reset]);

  const onSubmit = async (values: FormValues) => {
    const payload: CreateTaskInput & { status: Task['status'] } = {
      title: values.title,
      description: values.description || undefined,
      category: values.category,
      assigned_to: values.assigned_to || null,
      deadline_date: values.deadline_date || null,
      deadline_time: values.deadline_time || null,
      status: values.status,
      labels: values.labels
        ? values.labels.split(',').map((l) => l.trim()).filter(Boolean)
        : [],
    };

    try {
      if (task) {
        await updateTask(task.id, payload);
        push({ type: 'success', title: 'Task updated' });
      } else {
        await createTask(payload);
        push({ type: 'success', title: 'Task created' });
      }
      onClose();
    } catch (err) {
      push({ type: 'error', title: 'Could not save task', description: (err as Error).message });
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={task ? 'Edit task' : 'New task'} size="lg">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input label="Title" error={errors.title?.message} {...register('title', { required: 'Give the task a title' })} />

        <div>
          <label className="mb-1.5 block pl-1 text-xs font-medium text-slate-500">Description</label>
          <textarea
            rows={4}
            className="w-full resize-none rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-slate-100 outline-none transition-all focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
            placeholder="What needs to get done?"
            {...register('description')}
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1.5 block pl-1 text-xs font-medium text-slate-500">Category</label>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-slate-100 outline-none focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
              {...register('category')}
            >
              {TASK_CATEGORIES.map((c) => (
                <option key={c} value={c} className="bg-base-900">
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-1.5 block pl-1 text-xs font-medium text-slate-500">Status</label>
            <select
              className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-slate-100 outline-none focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
              {...register('status')}
            >
              {TASK_STATUSES.map((s) => (
                <option key={s} value={s} className="bg-base-900">
                  {STATUS_LABEL[s]}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div>
          <label className="mb-1.5 block pl-1 text-xs font-medium text-slate-500">Assign to</label>
          <select
            className="w-full rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-3 text-sm text-slate-100 outline-none focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
            {...register('assigned_to')}
          >
            <option value="" className="bg-base-900">
              Unassigned
            </option>
            {profiles.map((p) => (
              <option key={p.id} value={p.id} className="bg-base-900">
                {p.username}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <Input label="Deadline date" type="date" {...register('deadline_date')} />
          <Input label="Deadline time" type="time" {...register('deadline_time')} />
        </div>

        <Input label="Labels (comma separated)" placeholder="youtube, urgent, thumbnail" {...register('labels')} />

        <div className="flex justify-end gap-3 pt-2">
          <Button type="button" variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" loading={isSubmitting}>
            {task ? 'Save changes' : 'Create task'}
          </Button>
        </div>
      </form>
    </Modal>
  );
}
