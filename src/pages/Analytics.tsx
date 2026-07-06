import { motion } from 'framer-motion';
import { GlassCard } from '@/components/ui/GlassCard';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { StatusDoughnut } from '@/components/analytics/StatusDoughnut';
import { CategoryBarChart } from '@/components/analytics/CategoryBarChart';
import { MonthlyGrowthChart } from '@/components/analytics/MonthlyGrowthChart';
import { useTasks } from '@/hooks/useTasks';
import { CountUp } from '@/components/ui/CountUp';

export default function Analytics() {
  const { tasks, loading } = useTasks();

  const completed = tasks.filter((t) => t.status === 'done').length;
  const pending = tasks.filter((t) => t.status === 'pending').length;
  const completionRate = tasks.length ? (completed / tasks.length) * 100 : 0;

  if (loading) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Analytics</h1>
        <p className="text-sm text-slate-500">Team performance, at a glance.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {[
          { label: 'Total tasks', value: tasks.length },
          { label: 'Completed', value: completed },
          { label: 'Pending', value: pending },
          { label: 'Completion %', value: Math.round(completionRate) },
        ].map((item, i) => (
          <motion.div key={item.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <GlassCard className="p-5 text-center">
              <p className="text-3xl font-bold text-gradient">
                <CountUp value={item.value} suffix={item.label.includes('%') ? '%' : ''} />
              </p>
              <p className="mt-1 text-xs text-slate-500">{item.label}</p>
            </GlassCard>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
        <GlassCard className="p-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-200">Status breakdown</h3>
          <StatusDoughnut tasks={tasks} />
        </GlassCard>

        <GlassCard className="flex flex-col items-center justify-center gap-4 p-6">
          <h3 className="self-start text-sm font-semibold text-slate-200">Overall completion</h3>
          <ProgressRing value={completionRate} size={140} stroke={12} label="complete" />
        </GlassCard>

        <GlassCard className="p-6">
          <h3 className="mb-4 text-sm font-semibold text-slate-200">Category breakdown</h3>
          <CategoryBarChart tasks={tasks} />
        </GlassCard>
      </div>

      <GlassCard className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-200">Monthly growth</h3>
        <MonthlyGrowthChart tasks={tasks} />
      </GlassCard>
    </div>
  );
}
