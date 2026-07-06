import { Bar } from 'react-chartjs-2';
import '@/components/analytics/ChartSetup';
import { TASK_CATEGORIES } from '@/types';
import { CATEGORY_COLOR } from '@/lib/constants';
import type { Task } from '@/types';

export function CategoryBarChart({ tasks }: { tasks: Task[] }) {
  const counts = TASK_CATEGORIES.map((cat) => tasks.filter((t) => t.category === cat).length);

  return (
    <Bar
      data={{
        labels: TASK_CATEGORIES,
        datasets: [
          {
            label: 'Tasks',
            data: counts,
            backgroundColor: TASK_CATEGORIES.map((c) => `${CATEGORY_COLOR[c]}cc`),
            borderRadius: 8,
            maxBarThickness: 36,
          },
        ],
      }}
      options={{
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false }, ticks: { color: '#94A3B8', font: { size: 11 } } },
          y: { grid: { color: 'rgba(255,255,255,0.06)' }, ticks: { color: '#94A3B8', precision: 0 } },
        },
        animation: { duration: 800, easing: 'easeOutQuart' },
      }}
    />
  );
}
