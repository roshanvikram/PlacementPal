import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { GlassCard } from '../components/ui/GlassCard.jsx';
import { EmptyState } from '../components/ui/EmptyState.jsx';
import { AuroraBackground } from '../components/layout/AuroraBackground.jsx';

export default function NotFound() {
  return (
    <div className="grid min-h-dvh place-items-center p-4">
      <AuroraBackground />
      <GlassCard strong className="w-full max-w-md p-4">
        <p className="pt-6 text-center font-display text-6xl font-extrabold tracking-tight text-indigo-500/80 tabular">404</p>
        <EmptyState
          icon={Compass}
          title="This page took a different offer"
          description="The page you’re looking for doesn’t exist or was moved."
          action={
            <Link
              to="/dashboard"
              className="inline-flex h-10 items-center rounded-xl bg-gradient-to-b from-indigo-500 to-indigo-600 px-4 text-sm font-medium text-white"
            >
              Back to dashboard
            </Link>
          }
        />
      </GlassCard>
    </div>
  );
}
