import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { roundSchema } from '../../lib/schemas.js';
import { ROUND_RESULTS, ROUND_TYPES } from '../../lib/constants.js';
import { Input, Select, Textarea } from '../ui/Field.jsx';
import { FormError } from '../ui/FormError.jsx';
import { applyServerErrors } from '../../lib/formErrors.js';

export function RoundForm({ id = 'round-form', defaultValues, onSubmit }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(roundSchema), defaultValues });

  const submit = async (values) => {
    try {
      await onSubmit({ ...values, scheduledAt: new Date(values.scheduledAt).toISOString() });
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <form id={id} onSubmit={handleSubmit(submit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormError message={errors.root?.server?.message} />
      </div>
      <Select label="Round type" options={ROUND_TYPES} error={errors.type?.message} data-autofocus {...register('type')} />
      <Select label="Result" options={ROUND_RESULTS} error={errors.result?.message} {...register('result')} />
      <Input label="Scheduled at" type="datetime-local" required error={errors.scheduledAt?.message} className="sm:col-span-2" {...register('scheduledAt')} />
      <Textarea label="Notes" rows={3} placeholder="Topics asked, interviewer, feedback…" error={errors.notes?.message} className="sm:col-span-2" {...register('notes')} />
    </form>
  );
}
