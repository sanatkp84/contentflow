import {
  Chart as ChartJS,
  ArcElement,
  BarElement,
  CategoryScale,
  LinearScale,
  LineElement,
  PointElement,
  Tooltip,
  Legend,
  Filler,
} from 'chart.js';

ChartJS.register(ArcElement, BarElement, CategoryScale, LinearScale, LineElement, PointElement, Tooltip, Legend, Filler);

export const CHART_FONT = {
  family: 'Inter, sans-serif',
};

export const CHART_GRID_COLOR = 'rgba(255,255,255,0.06)';
export const CHART_TEXT_COLOR = '#94A3B8';
