import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { LogOut, Trash2 } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { authApi } from '../../api/auth.js';
import { queryKeys } from '../../lib/queryClient.js';
import { GlassCard } from '../ui/GlassCard.jsx';
import { Button } from '../ui/Button.jsx';
import { Modal } from '../ui/Modal.jsx';
import { Input } from '../ui/Field.jsx';
import { PasswordInput } from '../auth/PasswordInput.jsx';

export function DangerZone() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmText, setConfirmText] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const qc = useQueryClient();
  const navigate = useNavigate();

  const close = () => {
    setOpen(false);
    setPassword('');
    setConfirmText('');
    setError('');
  };

  const confirmDelete = async () => {
    setBusy(true);
    setError('');
    try {
      await authApi.deleteAccount(password);
      qc.clear();
      qc.setQueryData(queryKeys.me, null);
      toast.success('Your account and all its data have been deleted');
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.details?.[0]?.message ?? err.message);
      setBusy(false);
    }
  };

  const ready = password.length > 0 && confirmText === 'DELETE';
  return (
    <>
      <GlassCard className="divide-y divide-slate-900/5 dark:divide-white/10">
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-900 dark:text-white">Log out</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">End your session on this device.</p>
          </div>
          <Button variant="secondary" onClick={logout}>
            <LogOut className="size-4" aria-hidden="true" /> Log out
          </Button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-4 p-5 sm:p-6">
          <div>
            <h2 className="font-display text-base font-semibold text-rose-600 dark:text-rose-400">Delete account</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Removes your account and every application, round, task, contact and note. This can’t be undone.</p>
          </div>
          <Button variant="danger" onClick={() => setOpen(true)}>
            <Trash2 className="size-4" aria-hidden="true" /> Delete account
          </Button>
        </div>
      </GlassCard>

      <Modal
        open={open}
        onClose={close}
        title="Delete your account?"
        description={`Everything for ${user.email} is deleted permanently. Export your data first if you want a copy.`}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={close}>
              Cancel
            </Button>
            <Button variant="danger" onClick={confirmDelete} disabled={!ready} loading={busy}>
              Delete forever
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <PasswordInput label="Your password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} error={error} data-autofocus />
          <Input label='Type "DELETE" to confirm' value={confirmText} onChange={(e) => setConfirmText(e.target.value)} autoComplete="off" />
        </div>
      </Modal>
    </>
  );
}
