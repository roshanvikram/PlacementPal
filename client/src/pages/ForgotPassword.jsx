import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { MailCheck, Mail } from 'lucide-react';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { Input } from '../components/ui/Field.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormError } from '../components/ui/FormError.jsx';
import { authApi } from '../api/auth.js';
import { applyServerErrors } from '../lib/formErrors.js';

const schema = z.object({ email: z.string().trim().min(1, 'Email is required').email('Enter a valid email') });

export default function ForgotPassword() {
  const [result, setResult] = useState(null);
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(schema), defaultValues: { email: '' } });

  const onSubmit = async ({ email }) => {
    try {
      setResult(await authApi.forgotPassword(email));
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <AuthLayout
      title={result ? 'Check your inbox' : 'Forgot your password?'}
      subtitle={result ? result.message : 'Enter your email and we’ll send you a reset link.'}
      footer={
        <Link to="/login" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          Back to log in
        </Link>
      }
    >
      {result ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-emerald-500/10 p-4 text-sm text-emerald-800 ring-1 ring-emerald-500/20 dark:text-emerald-200">
            <MailCheck className="mt-0.5 size-5 shrink-0" aria-hidden="true" />
            The link expires in 30 minutes and can be used once.
          </div>
          {/* No email service in local development — the API hands the link back instead. */}
          {result.devResetUrl && (
            <div className="rounded-xl border border-dashed border-amber-500/40 bg-amber-500/10 p-4 text-sm">
              <p className="font-medium text-amber-800 dark:text-amber-200">Development mode</p>
              <p className="mt-1 text-amber-800/80 dark:text-amber-200/80">Emails aren’t sent locally. Use this link instead:</p>
              <a href={new URL(result.devResetUrl).pathname + new URL(result.devResetUrl).search} className="mt-2 inline-block font-medium text-indigo-600 underline dark:text-indigo-400">
                Open reset link
              </a>
            </div>
          )}
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormError message={errors.root?.server?.message} />
          <Input
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@college.edu"
            leftIcon={<Mail className="size-4" aria-hidden="true" />}
            error={errors.email?.message}
            {...register('email')}
          />
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full justify-center">
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
