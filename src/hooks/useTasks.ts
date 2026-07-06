import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Task, TaskCategory, TaskStatus } from '@/types';
import { calculatePriority } from '@/utils/priority';

const SELECT = '*, assignee:profiles!tasks_assigned_to_fkey(*), creator:profiles!tasks_created_by_fkey(*)';

function withComputedPriority(task: Task): Task {
  return { ...task, priority: calculatePriority(task) };
}

export interface CreateTaskInput {
  title: string;
  description?: string;
  category: TaskCategory;
  assigned_to?: string | null;
  deadline_date?: string | null;
  deadline_time?: string | null;
  labels?: string[];
  status?: TaskStatus;
}

export function useTasks() {
  const { user } = useAuth();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchTasks = useCallback(async () => {
    const { data, error } = await supabase.from('tasks').select(SELECT).order('created_at', { ascending: false });
    if (!error && data) {
      setTasks((data as unknown as Task[]).map(withComputedPriority));
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchTasks();

    const channel = supabase
      .channel(`tasks-realtime-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks' }, () => {
        fetchTasks();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [fetchTasks]);

  // Keep priorities honest as the clock ticks, without waiting for a DB write.
  useEffect(() => {
    const interval = setInterval(() => {
      setTasks((prev) => prev.map(withComputedPriority));
    }, 60_000);
    return () => clearInterval(interval);
  }, []);

  const createTask = useCallback(
    async (input: CreateTaskInput) => {
      if (!user) throw new Error('Not authenticated');
      const priority = calculatePriority({
        deadline_date: input.deadline_date ?? null,
        deadline_time: input.deadline_time ?? null,
      });
      const { error } = await supabase.from('tasks').insert({
        ...input,
        created_by: user.id,
        priority,
        status: input.status ?? 'pending',
      });
      if (error) throw error;
    },
    [user]
  );

  const updateTask = useCallback(async (id: string, patch: Partial<CreateTaskInput & { status: TaskStatus }>) => {
    const priority =
      'deadline_date' in patch || 'deadline_time' in patch
        ? calculatePriority({ deadline_date: patch.deadline_date ?? null, deadline_time: patch.deadline_time ?? null })
        : undefined;

    const { error } = await supabase
      .from('tasks')
      .update({ ...patch, ...(priority ? { priority } : {}) })
      .eq('id', id);
    if (error) throw error;
  }, []);

  const updateStatus = useCallback(async (id: string, status: TaskStatus) => {
    const { error } = await supabase.from('tasks').update({ status }).eq('id', id);
    if (error) throw error;
  }, []);

  const deleteTask = useCallback(async (id: string) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id);
    if (error) throw error;
  }, []);

  return { tasks, loading, createTask, updateTask, updateStatus, deleteTask, refetch: fetchTasks };
}
