import { useLocation, Link } from 'react-router-dom';
import { MailCheck } from 'lucide-react';
import { AuthLayout } from '@/components/layout/AuthLayout';
import { Button } from '@/components/ui/Button';

export default function VerifyEmail() {
  const location = useLocation();
  const email = (location.state as { email?: string })?.email;

  return (
    <AuthLayout title="Verify your email" subtitle="One last step before you get started.">
      <div className="flex flex-col items-center py-4 text-center">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-brand/10 ring-1 ring-white/10">
          <MailCheck className="h-8 w-8 text-accent-cyan" />
        </div>
        <p className="text-sm text-slate-300">
          We sent a verification link to{' '}
          <span className="font-semibold text-slate-100">{email ?? 'your inbox'}</span>. Click it to activate your account.
        </p>
        <Link to="/login" className="mt-6 w-full">
          <Button variant="secondary" className="w-full justify-center">
            Back to sign in
          </Button>
        </Link>
      </div>
    </AuthLayout>
  );
}
