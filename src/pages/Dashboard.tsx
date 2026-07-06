import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { CalendarCheck, Clock3, AlertTriangle, CheckCircle2, Loader2 } from 'lucide-react';
import { StatCard } from '@/components/dashboard/StatCard';
import { ActivityFeed } from '@/components/dashboard/ActivityFeed';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { SkeletonCard } from '@/components/ui/Skeleton';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/contexts/AuthContext';
import { isOverdue, getDeadlineTimestamp } from '@/utils/priority';

function isToday(dateStr: string | null) {
  if (!dateStr) return false;
  const today = new Date().toISOString().slice(0, 10);
  return dateStr === today;
}

export default function Dashboard() {
  const { tasks, loading } = useTasks();
  const { profile } = useAuth();

  const stats = useMemo(() => {
    const now = Date.now();
    const today = tasks.filter((t) => isToday(t.deadline_date) && t.status !== 'done').length;
    const overdue = tasks.filter(isOverdue).length;
    const completed = tasks.filter((t) => t.status === 'done').length;
    const inProgress = tasks.filter((t) => t.status === 'in_progress').length;
    const upcoming = tasks.filter((t) => {
      const ts = getDeadlineTimestamp(t);
      return t.status !== 'done' && ts !== null && ts > now && !isToday(t.deadline_date);
    }).length;
    const completionRate = tasks.length ? (completed / tasks.length) * 100 : 0;

    const weekMs = 1000 * 60 * 60 * 24 * 7;
    const monthMs = weekMs * 4.34;
    const weeklyTasks = tasks.filter((t) => now - new Date(t.created_at).getTime() < weekMs);
    const monthlyTasks = tasks.filter((t) => now - new Date(t.created_at).getTime() < monthMs);
    const weeklyProgress = weeklyTasks.length ? (weeklyTasks.filter((t) => t.status === 'done').length / weeklyTasks.length) * 100 : 0;
    const monthlyProgress = monthlyTasks.length ? (monthlyTasks.filter((t) => t.status === 'done').length / monthlyTasks.length) * 100 : 0;

    return { today, overdue, completed, inProgress, upcoming, completionRate, weeklyProgress, monthlyProgress };
  }, [tasks]);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold text-slate-100">
          Welcome back, <span className="text-gradient">{profile?.username}</span>
        </h1>
        <p className="text-sm text-slate-500">Here's what's happening across your content pipeline today.</p>
      </motion.div>

      {loading ? (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonCard key={i} />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-5">
          <StatCard label="Today's tasks" value={stats.today} icon={CalendarCheck} accent="cyan" delay={0} />
          <StatCard label="Upcoming" value={stats.upcoming} icon={Clock3} accent="purple" delay={0.05} />
          <StatCard label="Overdue" value={stats.overdue} icon={AlertTriangle} accent="red" delay={0.1} />
          <StatCard label="In progress" value={stats.inProgress} icon={Loader2} accent="amber" delay={0.15} />
          <StatCard label="Completed" value={stats.completed} icon={CheckCircle2} accent="emerald" delay={0.2} />
        </div>
      )}

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="flex flex-col items-center justify-center gap-3 p-6 lg:col-span-1">
          <p className="text-sm font-semibold text-slate-200">Overall completion</p>
          <ProgressRing value={stats.completionRate} size={120} stroke={10} />
        </GlassCard>

        <GlassCard className="flex flex-col justify-center gap-6 p-6 lg:col-span-1">
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-400">Weekly progress</span>
              <span className="font-semibold text-slate-200">{Math.round(stats.weeklyProgress)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.weeklyProgress}%` }}
                transition={{ duration: 1, ease: 'easeOut' }}
                className="h-full rounded-full bg-gradient-brand"
              />
            </div>
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-sm">
              <span className="text-slate-400">Monthly progress</span>
              <span className="font-semibold text-slate-200">{Math.round(stats.monthlyProgress)}%</span>
            </div>
            <div className="h-2 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${stats.monthlyProgress}%` }}
                transition={{ duration: 1, ease: 'easeOut', delay: 0.1 }}
                className="h-full rounded-full bg-gradient-cyan"
              />
            </div>
          </div>
        </GlassCard>

        <div className="lg:col-span-1">
          <ActivityFeed />
        </div>
      </div>
    </div>
  );
}
