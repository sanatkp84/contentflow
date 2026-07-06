import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { User, Lock } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

interface LoginForm {
  identifier: string;
  password: string;
  remember: boolean;
}

export default function Login() {
  const { signIn } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginForm>({ defaultValues: { remember: true } });

  const from = (location.state as { from?: string })?.from ?? '/dashboard';

  const onSubmit = async (data: LoginForm) => {
    setLoading(true);
    try {
      await signIn(data.identifier, data.password, data.remember);
      push({ type: 'success', title: 'Welcome back!' });
      navigate(from, { replace: true });
    } catch (err) {
      push({ type: 'error', title: 'Sign in failed', description: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to keep your content pipeline moving.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Email or username"
          icon={<User className="h-4 w-4" />}
          error={errors.identifier?.message}
          {...register('identifier', { required: 'Enter your email or username' })}
        />
        <Input
          label="Password"
          type="password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.password?.message}
          {...register('password', { required: 'Enter your password' })}
        />

        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-400">
            <input type="checkbox" className="h-4 w-4 rounded border-white/20 bg-white/5 accent-accent-purple" {...register('remember')} />
            Remember me
          </label>
          <Link to="/forgot-password" className="font-medium text-accent-cyan hover:underline">
            Forgot password?
          </Link>
        </div>

        <Button type="submit" size="lg" className="w-full justify-center" loading={loading}>
          Sign in
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Don't have an account?{' '}
        <Link to="/signup" className="font-medium text-accent-cyan hover:underline">
          Create one
        </Link>
      </p>
    </AuthLayout>
  );
}
