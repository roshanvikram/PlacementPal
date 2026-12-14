import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { applicationSchema } from '../../lib/schemas.js';
import { COMPENSATION_UNITS, PRIORITIES, SOURCES, STATUSES, STATUS_META, TYPES } from '../../lib/constants.js';
import { Input, Select, Textarea } from '../ui/Field.jsx';
import { FormError } from '../ui/FormError.jsx';
import { applyServerErrors } from '../../lib/formErrors.js';

const statusOptions = STATUSES.map((s) => ({ value: s, label: STATUS_META[s].label }));

export function ApplicationForm({ id = 'application-form', defaultValues, onSubmit }) {
  const {
    register,
    handleSubmit,
    setError,
    watch,
    formState: { errors },
  } = useForm({ resolver: zodResolver(applicationSchema), defaultValues });

  const submit = async (values) => {
    try {
      await onSubmit(values);
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  const unit = watch('compensationUnit');

  return (
    <form id={id} onSubmit={handleSubmit(submit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <FormError message={errors.root?.server?.message} />
      </div>
      <Input label="Company" required placeholder="e.g. Google" error={errors.company?.message} data-autofocus {...register('company')} />
      <Input label="Role" required placeholder="e.g. SDE Intern" error={errors.role?.message} {...register('role')} />
      <Select label="Type" options={TYPES} error={errors.type?.message} {...register('type')} />
      <Select label="Status" options={statusOptions} error={errors.status?.message} {...register('status')} />
      <div className="grid grid-cols-[1fr_auto] gap-2">
        <Input
          label={unit === 'per_month' ? 'Stipend (₹)' : 'CTC (LPA)'}
          inputMode="decimal"
          placeholder={unit === 'per_month' ? '50000' : '12'}
          error={errors.ctc?.message}
          {...register('ctc')}
        />
        <Select label="Unit" aria-label="Compensation unit" options={COMPENSATION_UNITS} selectClassName="w-40" {...register('compensationUnit')} />
      </div>
      <Input label="Location" placeholder="Bengaluru / Remote" error={errors.location?.message} {...register('location')} />
      <Input label="Job link" type="url" placeholder="https://careers.company.com/…" error={errors.jobLink?.message} className="sm:col-span-2" {...register('jobLink')} />
      <Select label="Source" options={SOURCES} {...register('source')} />
      <Select label="Priority" options={PRIORITIES} {...register('priority')} />
      <Input label="Applied on" type="date" error={errors.appliedOn?.message} {...register('appliedOn')} />
      <Input label="Deadline" type="datetime-local" hint="OA / application closing time" error={errors.deadline?.message} {...register('deadline')} />
      <Textarea
        label="Notes"
        rows={3}
        placeholder="Referral contact, JD highlights, prep topics…"
        error={errors.notes?.message}
        className="sm:col-span-2"
        {...register('notes')}
      />
    </form>
  );
}
