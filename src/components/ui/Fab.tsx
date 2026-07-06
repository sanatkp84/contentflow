import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';

export function Fab({ onClick }: { onClick: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.08, rotate: 90 }}
      whileTap={{ scale: 0.92 }}
      transition={{ type: 'spring', stiffness: 400, damping: 22 }}
      className="fixed bottom-20 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-brand text-white shadow-glow md:bottom-8 md:right-8"
    >
      <Plus className="h-6 w-6" />
    </motion.button>
  );
}
