import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ApplicationForm } from './ApplicationForm.jsx';
import { emptyApplication } from '../../lib/applicationForm.js';

function setup(onSubmit = vi.fn()) {
  render(
    <>
      <ApplicationForm defaultValues={emptyApplication} onSubmit={onSubmit} />
      <button type="submit" form="application-form">Save</button>
    </>
  );
  return { onSubmit, user: userEvent.setup() };
}

describe('ApplicationForm validation', () => {
  it('shows errors for required fields and does not submit', async () => {
    const { onSubmit, user } = setup();
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText('Company is required')).toBeInTheDocument();
    expect(screen.getByText('Role is required')).toBeInTheDocument();
    expect(screen.getByLabelText(/Company/)).toHaveAttribute('aria-invalid', 'true');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects an invalid job link and a negative CTC', async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText(/Company/), 'Google');
    await user.type(screen.getByLabelText(/Role/), 'SDE');
    await user.type(screen.getByLabelText('Job link'), 'not a url');
    await user.type(screen.getByLabelText(/CTC/), '-5');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByText(/Enter a valid URL/)).toBeInTheDocument();
    expect(screen.getByText('Enter a positive number')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits valid values', async () => {
    const { onSubmit, user } = setup();
    await user.type(screen.getByLabelText(/Company/), 'Google');
    await user.type(screen.getByLabelText(/Role/), 'SDE Intern');
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(onSubmit.mock.calls[0][0]).toMatchObject({ company: 'Google', role: 'SDE Intern', status: 'Applied' });
  });
});
