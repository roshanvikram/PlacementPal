import { Link, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { GraduationCap, Mail, User } from 'lucide-react';
import { toast } from 'sonner';
import { AuthLayout } from '../components/auth/AuthLayout.jsx';
import { PasswordInput } from '../components/auth/PasswordInput.jsx';
import { StrengthMeter } from '../components/auth/StrengthMeter.jsx';
import { Input } from '../components/ui/Field.jsx';
import { Button } from '../components/ui/Button.jsx';
import { FormError } from '../components/ui/FormError.jsx';
import { useAuth } from '../hooks/useAuth.js';
import { registerSchema } from '../lib/schemas.js';
import { applyServerErrors } from '../lib/formErrors.js';

export default function Register() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', college: '', password: '', confirmPassword: '' },
  });

  const onSubmit = async ({ confirmPassword: _confirm, college, ...values }) => {
    try {
      const user = await registerUser({ ...values, ...(college && { college }) });
      toast.success(`Welcome aboard, ${user.name.split(' ')[0]}!`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      applyServerErrors(err, setError, { CONFLICT: 'email' });
    }
  };

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Track every application in under a minute."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="flex flex-col gap-4">
        <FormError message={errors.root?.server?.message} />
        <Input
          label="Full name"
          autoComplete="name"
          placeholder="Roshan Vikram"
          leftIcon={<User className="size-4" aria-hidden="true" />}
          error={errors.name?.message}
          {...register('name')}
        />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@college.edu"
          leftIcon={<Mail className="size-4" aria-hidden="true" />}
          error={errors.email?.message}
          {...register('email')}
        />
        <Input
          label="College"
          hint="Optional"
          autoComplete="organization"
          placeholder="VIT Vellore"
          leftIcon={<GraduationCap className="size-4" aria-hidden="true" />}
          error={errors.college?.message}
          {...register('college')}
        />
        <PasswordInput
          label="Password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password?.message}
          {...register('password')}
        />
        <StrengthMeter password={watch('password')} />
        <PasswordInput
          label="Confirm password"
          autoComplete="new-password"
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" loading={isSubmitting} className="mt-2 w-full justify-center">
          Create account
        </Button>
      </form>
    </AuthLayout>
  );
}
