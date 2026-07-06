import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { User, Mail, Lock, AtSign } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

interface SignupForm {
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export default function Signup() {
  const { signUp } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<SignupForm>();

  const password = watch('password', '');

  const onSubmit = async (data: SignupForm) => {
    setLoading(true);
    try {
      await signUp(data);
      push({
        type: 'success',
        title: 'Account created',
        description: 'Check your inbox to verify your email.',
      });
      navigate('/verify-email', { state: { email: data.email } });
    } catch (err) {
      push({ type: 'error', title: 'Sign up failed', description: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create your account" subtitle="Set up your team's content command center in seconds.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <Input
          label="Username"
          icon={<AtSign className="h-4 w-4" />}
          error={errors.username?.message}
          {...register('username', {
            required: 'Choose a username',
            minLength: { value: 3, message: 'At least 3 characters' },
            pattern: { value: /^[a-zA-Z0-9_]+$/, message: 'Letters, numbers, underscores only' },
          })}
        />
        <Input
          label="Email"
          type="email"
          icon={<Mail className="h-4 w-4" />}
          error={errors.email?.message}
          {...register('email', {
            required: 'Enter your email',
            pattern: { value: /\S+@\S+\.\S+/, message: 'Enter a valid email' },
          })}
        />
        <div>
          <Input
            label="Password"
            type="password"
            icon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            {...register('password', {
              required: 'Create a password',
              minLength: { value: 8, message: 'At least 8 characters' },
            })}
          />
          <PasswordStrength password={password} />
        </div>
        <Input
          label="Confirm password"
          type="password"
          icon={<User className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Confirm your password',
            validate: (value) => value === password || 'Passwords do not match',
          })}
        />

        <Button type="submit" size="lg" className="w-full justify-center" loading={loading}>
          Create account
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-slate-400">
        Already have an account?{' '}
        <Link to="/login" className="font-medium text-accent-cyan hover:underline">
          Sign in
        </Link>
      </p>
    </AuthLayout>
  );
}
