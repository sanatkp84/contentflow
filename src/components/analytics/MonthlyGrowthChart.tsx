import { useMemo } from 'react';
import { Line } from 'react-chartjs-2';
import '@/components/analytics/ChartSetup';
import type { Task } from '@/types';

function lastNMonths(n: number) {
  const months: { label: string; key: string }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({ label: d.toLocaleDateString('en-US', { month: 'short' }), key: `${d.getFullYear()}-${d.getMonth()}` });
  }
  return months;
}

export function MonthlyGrowthChart({ tasks }: { tasks: Task[] }) {
  const months = useMemo(() => lastNMonths(6), []);

  const data = useMemo(() => {
    return months.map(({ key }) => {
      const [year, month] = key.split('-').map(Number);
      return tasks.filter((t) => {
        const created = new Date(t.created_at);
        return created.getFullYear() === year && created.getMonth() === month;
      }).length;
    });
  }, [months, tasks]);

  return (
    <Line
      data={{
        labels: months.map((m) => m.label),
        datasets: [
          {
            label: 'Tasks created',
            data,
            borderColor: '#22D3EE',
            backgroundColor: 'rgba(34, 211, 238, 0.15)',
            fill: true,
            tension: 0.4,
            pointBackgroundColor: '#7C3AED',
            pointBorderColor: '#fff',
            pointRadius: 4,
            borderWidth: 2.5,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94A3B8' } },
          y: { grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { color: '#94A3B8', precision: 0 } },
        },
        animation: { duration: 900, easing: 'easeOutQuart' },
      }}
    />
  );
}
