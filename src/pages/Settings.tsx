import { useForm } from 'react-hook-form';
import { motion } from 'framer-motion';
import { LogOut, Moon, Sun, User, Image } from 'lucide-react';
import { GlassCard } from '@/components/ui/GlassCard';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/contexts/AuthContext';
import { useTheme } from '@/contexts/ThemeContext';
import { useToast } from '@/contexts/ToastContext';
import { supabase } from '@/lib/supabase';

interface ProfileForm {
  username: string;
  avatar_url: string;
}

export default function Settings() {
  const { profile, user, signOut, refreshProfile } = useAuth();
  const { theme, setTheme } = useTheme();
  const { push } = useToast();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileForm>({
    defaultValues: { username: profile?.username ?? '', avatar_url: profile?.avatar_url ?? '' },
  });

  const onSubmit = async (data: ProfileForm) => {
    if (!user) return;
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ username: data.username.trim().toLowerCase(), avatar_url: data.avatar_url || null })
        .eq('id', user.id);
      if (error) throw error;
      await refreshProfile();
      push({ type: 'success', title: 'Profile updated' });
    } catch (err) {
      push({ type: 'error', title: 'Could not update profile', description: (err as Error).message });
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-100">Settings</h1>
        <p className="text-sm text-slate-500">Manage your profile and preferences.</p>
      </div>

      <GlassCard className="p-6">
        <h3 className="mb-5 text-sm font-semibold text-slate-200">Profile</h3>
        <div className="mb-6 flex items-center gap-4">
          <Avatar name={profile?.username ?? 'You'} src={profile?.avatar_url} size="lg" />
          <div>
            <p className="text-sm font-semibold text-slate-100">{profile?.username}</p>
            <p className="text-xs text-slate-500">{profile?.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Input
            label="Username"
            icon={<User className="h-4 w-4" />}
            error={errors.username?.message}
            {...register('username', { required: 'Username is required', minLength: { value: 3, message: 'At least 3 characters' } })}
          />
          <Input label="Avatar URL" icon={<Image className="h-4 w-4" />} placeholder="https://..." {...register('avatar_url')} />
          <div className="sm:col-span-2">
            <Button type="submit" loading={isSubmitting}>
              Save changes
            </Button>
          </div>
        </form>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-200">Appearance</h3>
        <div className="flex gap-3">
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setTheme('dark')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
              theme === 'dark' ? 'border-accent-purple/60 bg-gradient-brand/10 text-slate-100' : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            <Moon className="h-4 w-4" /> Dark
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.97 }}
            onClick={() => setTheme('light')}
            className={`flex flex-1 items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-medium transition-colors ${
              theme === 'light' ? 'border-accent-purple/60 bg-gradient-brand/10 text-slate-100' : 'border-white/10 text-slate-400 hover:bg-white/5'
            }`}
          >
            <Sun className="h-4 w-4" /> Light
          </motion.button>
        </div>
      </GlassCard>

      <GlassCard className="p-6">
        <h3 className="mb-4 text-sm font-semibold text-slate-200">Account</h3>
        <Button variant="danger" onClick={signOut}>
          <LogOut className="h-4 w-4" /> Log out
        </Button>
      </GlassCard>
    </div>
  );
}
