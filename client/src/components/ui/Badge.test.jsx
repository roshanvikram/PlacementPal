import { render, screen } from '@testing-library/react';
import { StatusBadge } from './Badge.jsx';

describe('StatusBadge', () => {
  it('shows the friendly label and the status colour', () => {
    render(<StatusBadge status="OA" />);
    const badge = screen.getByText('OA / Test');
    expect(badge).toHaveClass('bg-amber-500/12');
  });

  it('uses a different colour per status', () => {
    render(
      <>
        <StatusBadge status="Offer" />
        <StatusBadge status="Rejected" />
      </>
    );
    expect(screen.getByText('Offer')).toHaveClass('text-emerald-700');
    expect(screen.getByText('Rejected')).toHaveClass('text-rose-700');
  });

  it('falls back safely for an unknown status', () => {
    render(<StatusBadge status="Hired" />);
    expect(screen.getByText('Wishlist')).toBeInTheDocument();
  });
});
