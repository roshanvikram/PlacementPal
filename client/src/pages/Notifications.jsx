import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { toast } from 'sonner';
import { BellRing, Check, CheckCheck, RotateCcw } from 'lucide-react';
import { useNotifications } from '../hooks/useInsights.js';
import { dismissStore } from '../lib/dismissStore.js';
import { PageHeader } from '../components/ui/PageHeader.jsx';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { Button } from '../components/ui/Button.jsx';
import { SegmentedControl } from '../components/ui/SegmentedControl.jsx';
import { QueryState } from '../components/ui/ResourcePage.jsx';
import { NotificationItem } from '../components/notifications/NotificationItem.jsx';

const TABS = [
  { value: 'all', label: 'All' },
  { value: 'deadline', label: 'Deadlines' },
  { value: 'round', label: 'Rounds' },
  { value: 'result', label: 'Results' },
  { value: 'follow-up', label: 'Follow-ups' },
  { value: 'task', label: 'Tasks' },
];

export default function Notifications() {
  const query = useNotifications();
  const [tab, setTab] = useState('all');
  const navigate = useNavigate();
  const items = query.data.filter((n) => tab === 'all' || n.kind === tab);
  const hiddenCount = query.all.length - query.data.length;

  return (
    <>
      <PageHeader
        title="Notifications"
        description="Worked out live from your deadlines, rounds, tasks and silent applications"
        actions={
          <>
            {hiddenCount > 0 && (
              <Button variant="ghost" onClick={() => dismissStore.restoreAll()}>
                <RotateCcw className="size-4" aria-hidden="true" /> Show {hiddenCount} dismissed
              </Button>
            )}
            <Button
              variant="secondary"
              disabled={!items.length}
              onClick={() => {
                dismissStore.dismiss(items.map((n) => n.id));
                toast.success('All caught up');
              }}
            >
              <CheckCheck className="size-4" aria-hidden="true" /> Mark all done
            </Button>
          </>
        }
      />
      <div className="mb-5 overflow-x-auto pb-1">
        <SegmentedControl id="notif-tab" label="Filter" value={tab} onChange={setTab} options={TABS} />
      </div>
      <QueryState
        query={query}
        isEmpty={items.length === 0}
        empty={{ icon: BellRing, title: 'You’re all caught up', description: 'New reminders appear when a deadline, round or follow-up needs your attention.' }}
      >
        <GlassCard className="p-2">
          <ul>
            <AnimatePresence initial={false}>
              {items.map((n) => (
                <motion.li key={n.id} layout initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, height: 0 }}>
                  <NotificationItem
                    item={n}
                    onClick={() => navigate(n.link)}
                    action={
                      <Button variant="ghost" size="icon-sm" onClick={() => dismissStore.dismiss(n.id)} aria-label={`Dismiss: ${n.title}`} title="Mark done">
                        <Check className="size-4" aria-hidden="true" />
                      </Button>
                    }
                  />
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>
        </GlassCard>
      </QueryState>
    </>
  );
}
