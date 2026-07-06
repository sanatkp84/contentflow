import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { FileDown, FileText } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/EmptyState';
import { useTasks } from '@/hooks/useTasks';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';
import { generateMonthlyReport } from '@/utils/pdf';

function monthOptions() {
  const opts: { value: string; label: string; year: number; month: number }[] = [];
  const now = new Date();
  for (let i = 0; i < 6; i++) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    opts.push({
      value: `${d.getFullYear()}-${d.getMonth()}`,
      label: d.toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
      year: d.getFullYear(),
      month: d.getMonth(),
    });
  }
  return opts;
}

export default function Reports() {
  const { tasks } = useTasks();
  const { user } = useAuth();
  const { push } = useToast();
  const options = useMemo(monthOptions, []);
  const [selected, setSelected] = useState(options[0].value);
  const [generating, setGenerating] = useState(false);

  const option = options.find((o) => o.value === selected)!;

  const monthTasks = useMemo(
    () =>
      tasks.filter((t) => {
        const d = new Date(t.created_at);
        return d.getFullYear() === option.year && d.getMonth() === option.month;
      }),
    [tasks, option]
  );

  const handleGenerate = async () => {
    setGenerating(true);
    try {
      generateMonthlyReport(monthTasks, option.label);
      if (user) {
        await supabase.from('reports').insert({
          generated_by: user.id,
          month: option.label,
          stats: {
            total: monthTasks.length,
            completed: monthTasks.filter((t) => t.status === 'done').length,
          },
        });
      }
      push({ type: 'success', title: 'Report generated', description: `${option.label} PDF downloaded.` });
    } catch (err) {
      push({ type: 'error', title: 'Could not generate report', description: (err as Error).message });
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Reports</h1>
        <p className="text-sm text-slate-500">Generate a polished monthly PDF for stakeholders.</p>
      </div>

      <GlassCard className="p-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="flex-1">
            <label className="mb-1.5 block text-xs font-medium text-slate-500">Report month</label>
            <select
              value={selected}
              onChange={(e) => setSelected(e.target.value)}
              className="w-full max-w-xs rounded-xl border border-white/10 bg-white/[0.04] px-3.5 py-2.5 text-sm text-slate-200 outline-none focus:border-accent-purple/60"
            >
              {options.map((o) => (
                <option key={o.value} value={o.value} className="bg-base-900">
                  {o.label}
                </option>
              ))}
            </select>
          </div>
          <Button onClick={handleGenerate} loading={generating} size="lg">
            <FileDown className="h-4 w-4" /> Generate PDF
          </Button>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-200">Preview — {option.label}</h3>
        {monthTasks.length === 0 ? (
          <EmptyState icon={FileText} title="No tasks this month" description="Nothing was created in this period yet." />
        ) : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {[
              { label: 'Total', value: monthTasks.length },
              { label: 'Completed', value: monthTasks.filter((t) => t.status === 'done').length },
              { label: 'In progress', value: monthTasks.filter((t) => t.status === 'in_progress').length },
              { label: 'Pending', value: monthTasks.filter((t) => t.status === 'pending').length },
            ].map((s) => (
              <motion.div key={s.label} initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass rounded-xl p-4 text-center">
                <p className="text-2xl font-bold text-gradient">{s.value}</p>
                <p className="mt-1 text-xs text-slate-500">{s.label}</p>
              </motion.div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
}
