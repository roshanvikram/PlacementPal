import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { KeyRound } from 'lucide-react';
import { authApi } from '../../api/auth.js';
import { changePasswordSchema } from '../../lib/schemas.js';
import { applyServerErrors } from '../../lib/formErrors.js';
import { GlassCard, CardHeader } from '../ui/GlassCard.jsx';
import { Button } from '../ui/Button.jsx';
import { FormError } from '../ui/FormError.jsx';
import { PasswordInput } from '../auth/PasswordInput.jsx';
import { StrengthMeter } from '../auth/StrengthMeter.jsx';

const EMPTY = { currentPassword: '', password: '', confirmPassword: '' };

export function SecurityCard() {
  const {
    register,
    handleSubmit,
    setError,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(changePasswordSchema), defaultValues: EMPTY });

  const onSubmit = async ({ currentPassword, password }) => {
    try {
      await authApi.changePassword({ currentPassword, newPassword: password });
      reset(EMPTY);
      toast.success('Password changed — other devices have been signed out');
    } catch (err) {
      applyServerErrors(err, setError, { newPassword: 'password' });
    }
  };

  return (
    <GlassCard className="p-5 sm:p-6">
      <CardHeader title="Password" description="Changing it signs you out on every other device." action={<KeyRound className="size-5 text-slate-400" aria-hidden="true" />} />
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <FormError message={errors.root?.server?.message} />
        </div>
        <PasswordInput label="Current password" autoComplete="current-password" error={errors.currentPassword?.message} className="sm:col-span-2" {...register('currentPassword')} />
        <div className="flex flex-col gap-2">
          <PasswordInput label="New password" autoComplete="new-password" error={errors.password?.message} {...register('password')} />
          <StrengthMeter password={watch('password')} />
        </div>
        <PasswordInput label="Confirm new password" autoComplete="new-password" error={errors.confirmPassword?.message} {...register('confirmPassword')} />
        <div className="flex justify-end sm:col-span-2">
          <Button type="submit" loading={isSubmitting}>
            Update password
          </Button>
        </div>
      </form>
    </GlassCard>
  );
}
