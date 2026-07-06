import { motion } from 'framer-motion';
import type { LucideIcon } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { CountUp } from '@/components/ui/CountUp';
import { cn } from '@/lib/utils';

export function StatCard({
  label,
  value,
  icon: Icon,
  accent = 'purple',
  suffix = '',
  delay = 0,
}: {
  label: string;
  value: number;
  icon: LucideIcon;
  accent?: 'purple' | 'cyan' | 'red' | 'amber' | 'emerald';
  suffix?: string;
  delay?: number;
}) {
  const accents: Record<string, string> = {
    purple: 'from-accent-purple/20 to-accent-purple/5 text-accent-purple',
    cyan: 'from-accent-cyan/20 to-accent-cyan/5 text-accent-cyan',
    red: 'from-red-500/20 to-red-500/5 text-red-400',
    amber: 'from-amber-500/20 to-amber-500/5 text-amber-400',
    emerald: 'from-emerald-500/20 to-emerald-500/5 text-emerald-400',
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay, duration: 0.4 }}>
      <GlassCard interactive className="p-5">
        <div className="flex items-center justify-between">
          <div className={cn('flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br', accents[accent])}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
        <p className="mt-4 text-2xl font-bold text-slate-100">
          <CountUp value={value} suffix={suffix} />
        </p>
        <p className="mt-1 text-xs text-slate-500">{label}</p>
      </GlassCard>
    </motion.div>
  );
}
