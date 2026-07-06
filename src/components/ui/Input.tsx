import { forwardRef, useId, useState, type InputHTMLAttributes } from 'react';
import { motion } from 'framer-motion';
import { Eye, EyeOff, AlertCircle, CheckCircle2 } from 'lucide-react';
import { cn } from '@/lib/utils';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  success?: boolean;
  icon?: React.ReactNode;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, error, success, icon, className, type = 'text', id, onFocus, onBlur, onChange, ...props }, ref) => {
    const autoId = useId();
    const inputId = id ?? autoId;
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState(false);
    const [hasContent, setHasContent] = useState(Boolean(props.value ?? props.defaultValue));
    const isPassword = type === 'password';
    const resolvedType = isPassword ? (showPassword ? 'text' : 'password') : type;
    const hasValue = hasContent || Boolean(props.value);

    return (
      <div className="relative">
        <div className="relative">
          {icon && <div className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500">{icon}</div>}

          <input
            ref={ref}
            id={inputId}
            type={resolvedType}
            onFocus={(e) => {
              setFocused(true);
              onFocus?.(e);
            }}
            onBlur={(e) => {
              setFocused(false);
              setHasContent(e.target.value.length > 0);
              onBlur?.(e);
            }}
            onChange={(e) => {
              setHasContent(e.target.value.length > 0);
              onChange?.(e);
            }}
            className={cn(
              'peer w-full rounded-xl border bg-white/[0.04] px-3.5 py-3 text-sm text-slate-100 outline-none transition-all placeholder:text-transparent',
              'focus:bg-white/[0.06]',
              icon && 'pl-10',
              (isPassword || success || error) && 'pr-11',
              error ? 'border-red-400/50 focus:ring-2 focus:ring-red-400/30' : 'border-white/10 focus:border-accent-purple/60 focus:ring-2 focus:ring-accent-purple/20',
              className
            )}
            placeholder={label ?? props.placeholder}
            {...props}
          />

          {label && (
            <label
              htmlFor={inputId}
              className={cn(
                'pointer-events-none absolute origin-left text-slate-500 transition-all duration-200',
                icon && !focused && !hasValue ? 'left-10' : 'left-3.5',
                focused || hasValue
                  ? 'top-0 -translate-y-1/2 scale-75 bg-base-950 px-1.5 text-accent-cyan'
                  : 'top-1/2 -translate-y-1/2 text-sm'
              )}
            >
              {label}
            </label>
          )}

          {isPassword && (
            <button
              type="button"
              tabIndex={-1}
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          )}

          {!isPassword && error && (
            <AlertCircle className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-red-400" />
          )}
          {!isPassword && success && !error && (
            <CheckCircle2 className="absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-emerald-400" />
          )}
        </div>

        {error && (
          <motion.p
            initial={{ opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-1.5 pl-1 text-xs text-red-400"
          >
            {error}
          </motion.p>
        )}
      </div>
    );
  }
);

Input.displayName = 'Input';
