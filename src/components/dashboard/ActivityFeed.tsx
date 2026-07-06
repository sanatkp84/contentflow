import { motion } from 'framer-motion';
import { CheckCircle2, PlusCircle, RefreshCcw, Inbox } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { useActivity } from '@/hooks/useActivity';
import { formatRelativeTime } from '@/lib/utils';

const ACTION_ICON: Record<string, typeof CheckCircle2> = {
  created: PlusCircle,
  status_changed: RefreshCcw,
};

const ACTION_LABEL: Record<string, string> = {
  created: 'created a task',
  status_changed: 'updated status to',
};

export function ActivityFeed() {
  const { activity, loading } = useActivity();

  return (
    <GlassCard className="p-5">
      <h3 className="mb-4 text-sm font-semibold text-slate-200">Recent activity</h3>

      {!loading && activity.length === 0 && <EmptyState icon={Inbox} title="No activity yet" description="Actions across your team will show up here." />}

      <div className="space-y-4">
        {activity.map((log, i) => {
          const Icon = ACTION_ICON[log.action] ?? CheckCircle2;
          return (
            <motion.div
              key={log.id}
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.03 }}
              className="flex items-start gap-3"
            >
              <Avatar name={log.actor?.username ?? 'Someone'} src={log.actor?.avatar_url} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-slate-300">
                  <span className="font-medium text-slate-100">{log.actor?.username ?? 'Someone'}</span>{' '}
                  {ACTION_LABEL[log.action] ?? log.action} {log.details && <span className="text-slate-400">"{log.details}"</span>}
                </p>
                <p className="text-[11px] text-slate-500">{formatRelativeTime(log.created_at)}</p>
              </div>
              <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-slate-600" />
            </motion.div>
          );
        })}
      </div>
    </GlassCard>
  );
}
