import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { Modal } from '../ui/Modal.jsx';
import { Button } from '../ui/Button.jsx';
import { ApplicationForm } from './ApplicationForm.jsx';
import { useCreateApplication, useUpdateApplication } from '../../hooks/useApplications.js';
import { emptyApplication, toFormValues, toPayload } from '../../lib/applicationForm.js';

/** Create when `application` is missing, edit otherwise. */
export function ApplicationFormModal({ open, onClose, application, defaults }) {
  const navigate = useNavigate();
  const create = useCreateApplication();
  const update = useUpdateApplication();
  const isEdit = Boolean(application);
  const pending = create.isPending || update.isPending;

  const handleSubmit = async (values) => {
    const body = toPayload(values);
    if (isEdit) {
      await update.mutateAsync({ id: application.id, body });
      toast.success('Application updated');
    } else {
      const created = await create.mutateAsync(body);
      toast.success(`Added ${created.company}`, {
        action: { label: 'View', onClick: () => navigate(`/applications/${created.id}`) },
      });
    }
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="lg"
      title={isEdit ? 'Edit application' : 'Add application'}
      description={isEdit ? `${application.company} · ${application.role}` : 'Track a new company in your pipeline.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" form="application-form" loading={pending}>
            {isEdit ? 'Save changes' : 'Add application'}
          </Button>
        </>
      }
    >
      {/* key remounts the form so defaults refresh each time the modal opens */}
      {open && (
        <ApplicationForm
          key={application?.id ?? 'new'}
          defaultValues={isEdit ? toFormValues(application) : { ...emptyApplication, ...defaults }}
          onSubmit={handleSubmit}
        />
      )}
    </Modal>
  );
}
