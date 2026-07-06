import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/contexts/AuthContext';
import type { Comment } from '@/types';

export function useComments(taskId: string | null) {
  const { user } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchComments = useCallback(async () => {
    if (!taskId) return;
    const { data } = await supabase
      .from('comments')
      .select('*, author:profiles(*)')
      .eq('task_id', taskId)
      .order('created_at', { ascending: true });
    setComments((data as unknown as Comment[]) ?? []);
    setLoading(false);
  }, [taskId]);

  useEffect(() => {
    if (!taskId) return;
    setLoading(true);
    fetchComments();

    const channel = supabase
      .channel(`comments-${taskId}-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'comments', filter: `task_id=eq.${taskId}` }, () => {
        fetchComments();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [taskId, fetchComments]);

  const addComment = useCallback(
    async (content: string) => {
      if (!user || !taskId) return;
      const { error } = await supabase.from('comments').insert({ task_id: taskId, user_id: user.id, content });
      if (error) throw error;
    },
    [user, taskId]
  );

  const deleteComment = useCallback(async (id: string) => {
    const { error } = await supabase.from('comments').delete().eq('id', id);
    if (error) throw error;
  }, []);

  return { comments, loading, addComment, deleteComment };
}
