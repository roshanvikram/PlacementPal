import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Modal } from './Modal.jsx';
import { Button } from './Button.jsx';
import { Input, Select, Textarea } from './Field.jsx';
import { FormError } from './FormError.jsx';
import { applyServerErrors } from '../../lib/formErrors.js';
import { useApplicationOptions } from '../../hooks/useApplicationOptions.js';
import { cn } from '../../lib/cn.js';

/**
 * One modal form driven by a field list, used by Tasks, Contacts, Question bank and Documents.
 * field: { name, label, type: text|email|url|tel|date|datetime-local|textarea|select|checkbox|application,
 *          options?, placeholder?, hint?, required?, wide? }
 */
function Fields({ fields, register, errors }) {
  const appOptions = useApplicationOptions(fields.some((f) => f.type === 'application'));
  return fields.map((f, i) => {
    const common = { error: errors[f.name]?.message, className: cn(f.wide && 'sm:col-span-2'), ...(i === 0 && { 'data-autofocus': true }) };
    if (f.type === 'textarea') return <Textarea key={f.name} label={f.label} rows={f.rows ?? 3} placeholder={f.placeholder} {...common} {...register(f.name)} />;
    if (f.type === 'select') return <Select key={f.name} label={f.label} options={f.options} {...common} {...register(f.name)} />;
    if (f.type === 'application')
      return <Select key={f.name} label={f.label ?? 'Linked application'} placeholder="None" options={appOptions} hint={f.hint} {...common} {...register(f.name)} />;
    if (f.type === 'checkbox')
      return (
        <label key={f.name} className={cn('flex items-center gap-2.5 self-end pb-2 text-sm text-slate-700 dark:text-slate-200', f.wide && 'sm:col-span-2')}>
          <input type="checkbox" className="size-4 rounded accent-indigo-500" {...register(f.name)} />
          {f.label}
        </label>
      );
    return <Input key={f.name} label={f.label} type={f.type ?? 'text'} required={f.required} placeholder={f.placeholder} hint={f.hint} {...common} {...register(f.name)} />;
  });
}

function EntityForm({ id, fields, schema, defaultValues, onSubmit }) {
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({ resolver: zodResolver(schema), defaultValues });

  const submit = async (values) => {
    try {
      await onSubmit(values);
    } catch (err) {
      applyServerErrors(err, setError);
    }
  };

  return (
    <form id={id} onSubmit={handleSubmit(submit)} noValidate className="grid grid-cols-1 gap-4 sm:grid-cols-2">
      {errors.root?.server && (
        <div className="sm:col-span-2">
          <FormError message={errors.root.server.message} />
        </div>
      )}
      <Fields fields={fields} register={register} errors={errors} />
    </form>
  );
}

export function EntityFormModal({ open, onClose, title, description, fields, schema, defaultValues, onSubmit, submitLabel = 'Save', loading }) {
  const formId = `entity-form-${title.replace(/\W+/g, '-').toLowerCase()}`;
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      size="lg"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form={formId} loading={loading}>
            {submitLabel}
          </Button>
        </>
      }
    >
      {open && <EntityForm key={JSON.stringify(defaultValues)} id={formId} fields={fields} schema={schema} defaultValues={defaultValues} onSubmit={onSubmit} />}
    </Modal>
  );
}
