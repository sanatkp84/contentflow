import { Outlet, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Sidebar } from './Sidebar';
import { TopNav } from './TopNav';
import { MobileNav } from './MobileNav';
import { BackgroundFX } from './BackgroundFX';
import { ErrorBoundary } from '@/components/ui/ErrorBoundary';

export function AppLayout() {
  const location = useLocation();

  return (
    <div className="relative min-h-screen">
      <BackgroundFX />
      <Sidebar />
      <div className="md:pl-64">
        <TopNav />
        <motion.main
          key={location.pathname}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: 'easeOut' }}
          className="mx-auto max-w-7xl px-4 py-6 pb-24 md:px-8 md:py-8 md:pb-8"
        >
          <ErrorBoundary>
            <Outlet />
          </ErrorBoundary>
        </motion.main>
      </div>
      <MobileNav />
    </div>
  );
}
