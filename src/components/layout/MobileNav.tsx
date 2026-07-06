import { NavLink } from 'react-router-dom';
import { LayoutDashboard, CheckSquare, CalendarDays, BarChart3, Settings } from 'lucide-react';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { to: '/dashboard', label: 'Home', icon: LayoutDashboard },
  { to: '/tasks', label: 'Tasks', icon: CheckSquare },
  { to: '/calendar', label: 'Calendar', icon: CalendarDays },
  { to: '/analytics', label: 'Stats', icon: BarChart3 },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export function MobileNav() {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 flex border-t border-white/10 bg-base-900/90 backdrop-blur-xl md:hidden">
      {NAV_ITEMS.map((item) => (
        <NavLink key={item.to} to={item.to} className="flex-1">
          {({ isActive }) => (
            <div className={cn('flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium', isActive ? 'text-accent-cyan' : 'text-slate-500')}>
              <item.icon className="h-5 w-5" />
              {item.label}
            </div>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
