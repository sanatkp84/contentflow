import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Sun, Moon, Bell, LogOut, Settings as SettingsIcon, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTheme } from '@/contexts/ThemeContext';
import { useAuth } from '@/contexts/AuthContext';
import { useTasks } from '@/hooks/useTasks';
import { useDebounce } from '@/hooks/useDebounce';
import { Avatar } from '@/components/ui/Avatar';
import { Dropdown, DropdownItem } from '@/components/ui/Dropdown';
import { isOverdue } from '@/utils/priority';
import { formatDate, formatRelativeTime } from '@/lib/utils';
import { CategoryBadge } from '@/components/ui/Badge';

export function TopNav() {
  const { theme, toggleTheme } = useTheme();
  const { profile, signOut } = useAuth();
  const { tasks } = useTasks();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 200);

  const results = useMemo(() => {
    if (!debouncedQuery.trim()) return [];
    const q = debouncedQuery.toLowerCase();
    return tasks
      .filter((t) => t.title.toLowerCase().includes(q) || t.description?.toLowerCase().includes(q))
      .slice(0, 8);
  }, [debouncedQuery, tasks]);

  const overdueTasks = useMemo(() => tasks.filter(isOverdue), [tasks]);
  const upcoming = useMemo(() => {
    const now = Date.now();
    return tasks.filter((t) => {
      if (t.status === 'done' || !t.deadline_date) return false;
      const deadline = new Date(`${t.deadline_date}T${t.deadline_time ?? '23:59'}`).getTime();
      return deadline > now && deadline - now < 1000 * 60 * 60 * 24;
    });
  }, [tasks]);

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-white/10 bg-base-950/60 px-4 backdrop-blur-xl md:px-8">
      <div className="relative flex-1 max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setSearchOpen(true)}
          onBlur={() => setTimeout(() => setSearchOpen(false), 150)}
          placeholder="Search tasks, notes, people..."
          className="w-full rounded-xl border border-white/10 bg-white/[0.04] py-2.5 pl-9 pr-8 text-sm text-slate-200 outline-none transition-all focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20"
        />
        {query && (
          <button onClick={() => setQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300">
            <X className="h-3.5 w-3.5" />
          </button>
        )}

        <AnimatePresence>
          {searchOpen && debouncedQuery && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              className="glass-strong absolute left-0 right-0 top-full z-30 mt-2 max-h-96 overflow-y-auto rounded-xl p-2"
            >
              {results.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-slate-500">No results for "{debouncedQuery}"</p>
              ) : (
                results.map((task) => (
                  <button
                    key={task.id}
                    onClick={() => {
                      navigate('/tasks', { state: { openTaskId: task.id } });
                      setSearchOpen(false);
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2.5 text-left hover:bg-white/5"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-slate-200">{task.title}</p>
                      <p className="text-xs text-slate-500">{task.deadline_date ? formatDate(task.deadline_date) : 'No deadline'}</p>
                    </div>
                    <CategoryBadge category={task.category} />
                  </button>
                ))
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <button
        onClick={toggleTheme}
        className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100"
      >
        {theme === 'dark' ? <Sun className="h-4.5 w-4.5" /> : <Moon className="h-4.5 w-4.5" />}
      </button>

      <Dropdown
        align="right"
        trigger={
          <button className="relative flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 transition-colors hover:bg-white/5 hover:text-slate-100">
            <Bell className="h-4.5 w-4.5" />
            {(overdueTasks.length > 0 || upcoming.length > 0) && (
              <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-red-400 ring-2 ring-base-950" />
            )}
          </button>
        }
      >
        {() => (
          <div className="w-80 max-w-[80vw] p-1">
            <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-500">Notifications</p>
            <div className="max-h-80 overflow-y-auto">
              {overdueTasks.length === 0 && upcoming.length === 0 && (
                <p className="px-3 py-6 text-center text-sm text-slate-500">You're all caught up.</p>
              )}
              {overdueTasks.map((t) => (
                <div key={t.id} className="rounded-lg px-3 py-2 hover:bg-white/5">
                  <p className="text-sm text-slate-200">{t.title}</p>
                  <p className="text-xs text-red-400">Overdue &middot; {t.deadline_date && formatDate(t.deadline_date)}</p>
                </div>
              ))}
              {upcoming.map((t) => (
                <div key={t.id} className="rounded-lg px-3 py-2 hover:bg-white/5">
                  <p className="text-sm text-slate-200">{t.title}</p>
                  <p className="text-xs text-amber-400">Due {formatRelativeTime(`${t.deadline_date}T${t.deadline_time ?? '23:59'}`)}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </Dropdown>

      <Dropdown
        align="right"
        trigger={
          <button className="flex items-center gap-2 rounded-xl px-2 py-1.5 hover:bg-white/5">
            <Avatar name={profile?.username ?? 'You'} src={profile?.avatar_url} size="sm" />
          </button>
        }
      >
        {(close) => (
          <div className="w-52 p-1">
            <div className="px-3 py-2">
              <p className="truncate text-sm font-semibold text-slate-100">{profile?.username}</p>
              <p className="truncate text-xs text-slate-500">{profile?.email}</p>
            </div>
            <div className="my-1 h-px bg-white/10" />
            <DropdownItem
              onClick={() => {
                navigate('/settings');
                close();
              }}
            >
              <SettingsIcon className="h-4 w-4" /> Settings
            </DropdownItem>
            <DropdownItem danger onClick={signOut}>
              <LogOut className="h-4 w-4" /> Log out
            </DropdownItem>
          </div>
        )}
      </Dropdown>
    </header>
  );
}
