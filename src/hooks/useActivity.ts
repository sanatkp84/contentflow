import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { ActivityLog } from '@/types';

export function useActivity(limit = 12) {
  const [activity, setActivity] = useState<ActivityLog[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    const load = async () => {
      const { data } = await supabase
        .from('activity_logs')
        .select('*, actor:profiles(*)')
        .order('created_at', { ascending: false })
        .limit(limit);
      if (active) {
        setActivity((data as unknown as ActivityLog[]) ?? []);
        setLoading(false);
      }
    };

    load();

    const channel = supabase
      .channel(`activity-realtime-${crypto.randomUUID()}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'activity_logs' }, load)
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [limit]);

  return { activity, loading };
}
