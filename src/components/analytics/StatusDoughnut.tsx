import { Doughnut } from 'react-chartjs-2';
import '@/components/analytics/ChartSetup';
import { STATUS_COLOR, STATUS_LABEL } from '@/lib/constants';
import type { Task } from '@/types';

export function StatusDoughnut({ tasks }: { tasks: Task[] }) {
  const statuses: Task['status'][] = ['pending', 'in_progress', 'done'];
  const counts = statuses.map((s) => tasks.filter((t) => t.status === s).length);

  return (
    <Doughnut
      data={{
        labels: statuses.map((s) => STATUS_LABEL[s]),
        datasets: [
          {
            data: counts,
            backgroundColor: statuses.map((s) => STATUS_COLOR[s]),
            borderColor: '#0a0a18',
            borderWidth: 3,
            hoverOffset: 8,
          },
        ],
      }}
      options={{
        responsive: true,
        cutout: '68%',
        plugins: {
          legend: { position: 'bottom', labels: { color: '#94A3B8', padding: 16, usePointStyle: true } },
        },
        animation: { animateRotate: true, duration: 900 },
      }}
    />
  );
}
