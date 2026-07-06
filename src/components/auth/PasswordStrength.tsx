import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';

function scorePassword(password: string) {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  return Math.min(score, 4);
}

const LABELS = ['Very weak', 'Weak', 'Fair', 'Strong', 'Excellent'];
const COLORS = ['bg-red-500', 'bg-orange-500', 'bg-amber-400', 'bg-cyan-400', 'bg-emerald-400'];

export function PasswordStrength({ password }: { password: string }) {
  if (!password) return null;
  const score = scorePassword(password);

  return (
    <div className="mt-2">
      <div className="flex gap-1.5">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-1 flex-1 overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: i < score ? 1 : 0 }}
              style={{ originX: 0 }}
              transition={{ duration: 0.3, ease: 'easeOut' }}
              className={cn('h-full', COLORS[score])}
            />
          </div>
        ))}
      </div>
      <p className={cn('mt-1 text-xs', score <= 1 ? 'text-red-400' : score === 2 ? 'text-amber-400' : 'text-emerald-400')}>
        {LABELS[score]}
      </p>
    </div>
  );
}
