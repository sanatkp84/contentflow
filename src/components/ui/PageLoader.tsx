import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { BackgroundFX } from '@/components/layout/BackgroundFX';

export function PageLoader() {
  return (
    <div className="relative flex min-h-screen items-center justify-center">
      <BackgroundFX />
      <motion.div
        animate={{ scale: [1, 1.08, 1], opacity: [0.7, 1, 0.7] }}
        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
        className="flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand shadow-glow"
      >
        <Sparkles className="h-7 w-7 text-white" />
      </motion.div>
    </div>
  );
}
