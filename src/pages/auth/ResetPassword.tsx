import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { Lock } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { PasswordStrength } from '@/components/auth/PasswordStrength';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/contexts/ToastContext';

interface ResetForm {
  password: string;
  confirmPassword: string;
}

export default function ResetPassword() {
  const { updatePassword } = useAuth();
  const { push } = useToast();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ResetForm>();

  const password = watch('password', '');

  const onSubmit = async (data: ResetForm) => {
    setLoading(true);
    try {
      await updatePassword(data.password);
      push({ type: 'success', title: 'Password updated', description: 'Sign in with your new password.' });
      navigate('/login');
    } catch (err) {
      push({ type: 'error', title: 'Could not update password', description: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Set a new password" subtitle="Choose a strong password you haven't used before.">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div>
          <Input
            label="New password"
            type="password"
            icon={<Lock className="h-4 w-4" />}
            error={errors.password?.message}
            {...register('password', { required: 'Create a password', minLength: { value: 8, message: 'At least 8 characters' } })}
          />
          <PasswordStrength password={password} />
        </div>
        <Input
          label="Confirm password"
          type="password"
          icon={<Lock className="h-4 w-4" />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword', {
            required: 'Confirm your password',
            validate: (value) => value === password || 'Passwords do not match',
          })}
        />
        <Button type="submit" size="lg" className="w-full justify-center" loading={loading}>
          Update password
        </Button>
      </form>
    </AuthLayout>
  );
}
