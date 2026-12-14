import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { toast } from 'sonner';
import { LogOut, Monitor, Moon, Sun } from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { useTheme } from '../hooks/useTheme.js';
import { authApi } from '../api/auth.js';
import { profileSchema } from '../lib/schemas.js';
import { applyServerErrors } from '../lib/formErrors.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard, CardHeader } from '../components/ui/GlassCard.jsx';
import { Input } from '../components/ui/Field.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormError } from '../components/ui/FormError.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { formatDate } from '../lib/format.js';

export default function Settings() {
  const { user, updateUser, logout } = useAuth();
  const { theme, setTheme } = useTheme();

  const {
    register,
    handleSubmit,
    setError,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, college: user.college ?? '', graduationYear: user.graduationYear ?? '' },
  });

  const onSubmit = async (values) => {
    try {
      const body = {
        name: values.name,
        ...(values.college && { college: values.college }),
        ...(values.graduationYear !== '' && values.graduationYear !== undefined && { graduationYear: Number(values.graduationYear) }),
      };
      const updated = await authApi.updateProfile(body);
      updateUser(updated);
      reset({ name: updated.name, college: updated.college ?? '', graduationYear: updated.graduationYear ?? '' });
      toast.success('Profile saved');
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Settings" description={`Member since ${formatDate(user.createdAt, 'MMMM yyyy')}`} />
      <div className="flex flex-col gap-6">
        <GlassCard strong className="p-5 sm:p-6">
          <CardHeader title="Profile" description="Shown on your dashboard greeting." />
          <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <FormError message={errors.root?.server?.message} />
            </div>
            <Input label="Full name" error={errors.name?.message} {...register('name')} />
            <Input label="Email" value={user.email} disabled hint="Email can’t be changed" readOnly />
            <Input label="College" error={errors.college?.message} {...register('college')} />
            <Input label="Graduation year" inputMode="numeric" placeholder="2027" error={errors.graduationYear?.message} {...register('graduationYear')} />
            <div className="flex justify-end sm:col-span-2">
              <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
                Save changes
              </Button>
            </div>
          </form>
        </GlassCard>

        <GlassCard className="p-5 sm:p-6">
          <CardHeader title="Appearance" description="Saved on this device." />
          <SegmentedControl
            label="Theme"
            id="theme"
            value={theme}
            onChange={setTheme}
            options={[
              { value: 'light', label: 'Light', icon: Sun },
              { value: 'dark', label: 'Dark', icon: Moon },
            ]}
          />
          <p className="mt-3 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Monitor className="size-3.5" aria-hidden="true" /> First visit follows your system setting.
          </p>
        </GlassCard>

        <GlassCard className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Log out</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">End your session on this device.</p>
          </div>
          <Button variant="danger" onClick={logout}>
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </Button>
        </GlassCard>
      </div>
    </div>
  );
}
