import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Compass } from 'lucide-react';
import { BackgroundFX } from '@/components/layout/BackgroundFX';
import { Button } from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <BackgroundFX />
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }}>
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand shadow-glow">
          <Compass className="h-8 w-8 text-white" />
        </div>
        <h1 className="text-4xl font-bold text-gradient">404</h1>
        <p className="mt-2 text-slate-400">This page drifted off the content calendar.</p>
        <Link to="/dashboard">
          <Button className="mt-6">Back to dashboard</Button>
        </Link>
      </motion.div>
    </div>
  );
}
