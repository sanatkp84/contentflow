import { cn, getInitials } from '@/lib/utils';

const GRADIENTS = [
  'from-purple-500 to-cyan-400',
  'from-indigo-500 to-purple-500',
  'from-cyan-400 to-blue-500',
  'from-pink-500 to-purple-500',
  'from-emerald-400 to-cyan-500',
];

function gradientFor(seed: string) {
  const idx = seed.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0) % GRADIENTS.length;
  return GRADIENTS[idx];
}

export function Avatar({
  name,
  src,
  size = 'md',
  className,
}: {
  name: string;
  src?: string | null;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  className?: string;
}) {
  const sizes = { xs: 'h-6 w-6 text-[10px]', sm: 'h-8 w-8 text-xs', md: 'h-10 w-10 text-sm', lg: 'h-14 w-14 text-lg' };

  if (src) {
    return <img src={src} alt={name} className={cn('rounded-full object-cover', sizes[size], className)} />;
  }

  return (
    <div
      className={cn(
        'flex flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-semibold text-white',
        gradientFor(name || 'U'),
        sizes[size],
        className
      )}
    >
      {getInitials(name || 'U')}
    </div>
  );
}
