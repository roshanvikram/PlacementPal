import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { PasswordInput } from '../components/auth/PasswordInput.jsx';
import { StrengthMeter } from '../components/auth/StrengthMeter.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormError } from '../components/ui/FormError.jsx';
import { authApi } from '../api/auth.js';
import { newPasswordSchema } from '../lib/schemas.js';
import { queryKeys } from '../lib/queryClient.js';
import { applyServerErrors } from '../lib/formErrors.js';

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get('token') ?? '';
  const navigate = useNavigate();
  const qc = useQueryClient();

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(newPasswordSchema), defaultValues: { password: '', confirmPassword: '' } });

  const onSubmit = async ({ password }) => {
    try {
      const user = await authApi.resetPassword({ token, password });
      qc.setQueryData(queryKeys.me, user);
      toast.success('Password updated — you’re logged in');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, setError, { token: 'root.server' });
    }
  };

  return (
    <AuthLayout
      title="Choose a new password"
      subtitle="You’ll be signed out everywhere else."
      footer={
        <Link to="/forgot-password" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
          Need a new link?
        </Link>
      }
    >
      {!token ? (
        <FormError message="This reset link is missing its token. Request a new one." />
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
          <FormError message={errors.root?.server?.message} />
          <PasswordInput label="New password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <StrengthMeter password={watch('password')} />
          <PasswordInput label="Confirm password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
          <Button type="submit" size="lg" loading={isSubmitting} className="w-full justify-center">
            Reset password
          </Button>
        </form>
      )}
    </AuthLayout>
  );
}
