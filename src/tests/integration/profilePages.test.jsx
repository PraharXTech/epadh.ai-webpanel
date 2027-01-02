import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'react-hot-toast';
import AlertHost from '@/app/AlertHost';
import { logout, verifyOtp } from '@/features/auth/store/authSlice';
import DeleteAccountPage from '@/features/profile/pages/DeleteAccountPage';
import EditProfilePage from '@/features/profile/pages/EditProfilePage';
import ProfilePage from '@/features/profile/pages/ProfilePage';
import { PATHS } from '@/routes/routePaths';
import { clearTokens } from '@/services/storage/secureStorage';
import { store } from '@/store';
import { loadExamData } from '../utils/examData';
import { dayKey } from '@/utils/date';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import { setPlan, where } from '../utils/session';

// Port of mobile profileScreen and deleteAccount tests.
const SLOW = { timeout: 5000 };

// The account service, with a switch to make the delete call fail.
const account = vi.hoisted(() => ({ failDelete: false, removed: 0 }));
vi.mock('@/features/user/services/userService', async importOriginal => {
  const real = await importOriginal();
  return {
    ...real,
    removeAccount: async () => {
      account.removed += 1;
      if (account.failDelete) {
        throw new Error('offline');
      }
      return real.removeAccount();
    },
  };
});

const page = element => (
  <>
    <AlertHost />
    <Toaster />
    {element}
  </>
);
const routes = [
  { path: PATHS.profile, element: page(<ProfilePage />) },
  { path: PATHS.profileEdit, element: page(<EditProfilePage />) },
  { path: PATHS.profileDelete, element: page(<DeleteAccountPage />) },
  { path: '*', element: <p>Elsewhere</p> },
];
const at = (...entries) =>
  renderWithRealStore(null, {
    routes,
    entries: ['/', ...entries],
    index: entries.length,
  });

const setUser = (plan = 'free', profile = {}) =>
  setPlan(plan, {
    profile: {
      id: 'u1',
      name: 'Asha Rao',
      mobile: '9876543210',
      ...profile,
    },
    validTill: plan === 'pro' ? '2099-01-31T00:00:00.000Z' : null,
    limits: { ai: { dailyLimit: 10 }, mcq: { dailyLimit: 20 } },
  });

const isoInDays = days => {
  const d = new Date(Date.now() + days * 86400000);
  const pad = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

describe('Profile page', () => {
  beforeEach(async () => {
    store.dispatch(logout());
    await loadExamData();
  }, 15000);

  it('shows identity, stats, plan usage and the exam', () => {
    setUser('free');
    at('/profile');
    expect(screen.getByText('Asha Rao')).toBeInTheDocument();
    expect(screen.getByText('+91 9876543210')).toBeInTheDocument();
    expect(screen.getByText('AR')).toBeInTheDocument(); // initials avatar
    expect(screen.getByText('Day streak')).toBeInTheDocument();
    expect(screen.getByText('Free plan')).toBeInTheDocument();
    expect(screen.getByText('0/20 today')).toBeInTheDocument(); // practice questions
    expect(screen.getByText('0/10 today')).toBeInTheDocument(); // Ask epadh.ai
    expect(screen.getByText('Upgrade to Pro')).toBeInTheDocument();
    expect(screen.getByText('Complete your profile')).toBeInTheDocument();
    expect(
      screen.getByRole('link', { name: 'Set your exam date' }),
    ).toHaveAttribute('href', '/profile/edit');
  });

  it('Pro: shows the Pro membership card', () => {
    setUser('pro');
    at('/profile');
    expect(screen.getByText('epadh.ai Pro')).toBeInTheDocument();
    expect(screen.getByText(/Valid till 31 Jan 2099/)).toBeInTheDocument();
    expect(screen.queryByText('Upgrade to Pro')).not.toBeInTheDocument();
  });

  it('shows the exam countdown when a date is set', () => {
    setUser('free', { targetDate: isoInDays(40) });
    at('/profile');
    expect(screen.getByText('days to go')).toBeInTheDocument();
    expect(screen.getByText('40')).toBeInTheDocument();
    expect(
      screen.queryByRole('link', { name: 'Set your exam date' }),
    ).not.toBeInTheDocument();
  });

  it('the daily goal can be raised and lowered', async () => {
    setUser('free');
    at('/profile');
    const goal = store.getState().study.targetMinutes;
    expect(screen.getByText(`${goal}m`)).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Raise daily goal' }),
    );
    expect(screen.getByText(`${goal + 15}m`)).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: 'Lower daily goal' }),
    );
    expect(store.getState().study.targetMinutes).toBe(goal);
  });

  it('menu rows are links to their pages', async () => {
    setUser('free');
    const { router } = at('/profile');
    const expectLink = (name, href) =>
      expect(screen.getByRole('link', { name })).toHaveAttribute('href', href);
    expectLink(/^Weak topics/, '/weak-topics');
    expectLink(/^History/, '/history');
    expectLink(/^Settings/, '/settings');
    expectLink(/^Payment history/, '/membership/payments');
    expectLink(/^Help & support/, '/help');
    expectLink(/^Privacy policy/, '/privacy');
    expectLink(/^Delete account/, '/profile/delete');
    await userEvent.click(screen.getByRole('link', { name: 'Manage exams' }));
    expect(where(router)).toBe('/exams/select');
  });

  it('log out asks first, then logs out', async () => {
    setUser('free');
    at('/profile');
    await userEvent.click(screen.getByRole('button', { name: /^Log out/ }));
    const dialog = await screen.findByRole('dialog', { name: 'Log out?' });
    expect(store.getState().user.profile).not.toBeNull();
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Log out' }),
    );
    await waitFor(() => expect(store.getState().user.profile).toBeNull(), SLOW);
  });

  it('the camera badge offers to choose a photo', async () => {
    setUser('free');
    at('/profile');
    await userEvent.click(
      screen.getByRole('button', { name: 'Change profile photo' }),
    );
    const dialog = await screen.findByRole('dialog');
    // a laptop has no camera button (jsdom is not a touch screen)
    expect(
      within(dialog).queryByRole('button', { name: 'Take a photo' }),
    ).not.toBeInTheDocument();
    expect(
      within(dialog).getByRole('button', { name: 'Choose a photo' }),
    ).toBeInTheDocument();
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Cancel' }),
    );
  });
});

describe('Edit profile page', () => {
  beforeEach(async () => {
    store.dispatch(logout());
    await loadExamData();
    setUser('free');
  }, 15000);

  it('blocks a bad name and email and saves nothing', async () => {
    const { router } = at('/profile', '/profile/edit');
    const name = screen.getByLabelText('Full name');
    await userEvent.clear(name);
    await userEvent.type(name, 'A');
    await userEvent.type(screen.getByLabelText('Email (optional)'), 'nope');
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    expect(screen.getByText(/at least 2 letters/)).toBeInTheDocument();
    expect(screen.getByText(/valid email/)).toBeInTheDocument();
    expect(name).toHaveAttribute('aria-invalid', 'true');
    expect(where(router)).toBe('/profile/edit');
    expect(store.getState().user.profile.name).toBe('Asha Rao');
  });

  it('saves name, email and exam date, then goes back', async () => {
    const { router } = at('/profile', '/profile/edit');
    const name = screen.getByLabelText('Full name');
    await userEvent.clear(name);
    await userEvent.type(name, 'Asha Kumari');
    await userEvent.type(
      screen.getByLabelText('Email (optional)'),
      'asha@example.com',
    );
    // the 15th of the same month next year, picked in the app's calendar
    const examDay = new Date();
    examDay.setFullYear(examDay.getFullYear() + 1, examDay.getMonth(), 15);
    await userEvent.click(screen.getByLabelText('Exam date (optional)'));
    await userEvent.click(screen.getByRole('button', { name: 'Next year' }));
    await userEvent.click(
      screen.getByRole('button', {
        name: examDay.toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
      }),
    );
    await userEvent.click(screen.getByRole('button', { name: 'Save changes' }));
    await waitFor(() => expect(where(router)).toBe('/profile'), SLOW);
    expect(store.getState().user.profile).toMatchObject({
      name: 'Asha Kumari',
      email: 'asha@example.com',
      targetDate: dayKey(examDay),
      mobile: '9876543210',
    });
  });
});

describe('Delete account', () => {
  const signIn = async (plan = 'free') => {
    await store.dispatch(verifyOtp({ mobile: '9876543210', otp: '123456' }));
    setUser(plan);
  };

  beforeEach(async () => {
    store.dispatch(logout());
    await clearTokens();
    account.failDelete = false;
    account.removed = 0;
    await signIn();
  }, 15000);

  it('lists what is deleted and keeps the button off until DELETE is typed', async () => {
    at('/profile/delete');
    expect(screen.getByText('This cannot be undone')).toBeInTheDocument();
    expect(screen.getByText('What will be deleted')).toBeInTheDocument();
    expect(screen.getByText(/payment receipts/)).toBeInTheDocument();
    expect(screen.queryByText(/active Pro plan/)).not.toBeInTheDocument();

    const button = screen.getByRole('button', {
      name: 'Delete my account permanently',
    });
    const field = screen.getByLabelText('Type DELETE to confirm');
    expect(button).toBeDisabled();
    await userEvent.type(field, 'delet');
    expect(button).toBeDisabled();
    await userEvent.type(field, 'e'); // any case is fine
    expect(button).toBeEnabled();
  });

  it('warns a Pro student that the plan ends with no refund', async () => {
    await signIn('pro');
    at('/profile/delete');
    expect(screen.getByText(/active Pro plan/)).toHaveTextContent(
      'not refunded',
    );
  });

  it('deletes the account, then signs out and clears everything', async () => {
    at('/profile/delete');
    await userEvent.type(
      screen.getByLabelText('Type DELETE to confirm'),
      'DELETE',
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Delete my account permanently' }),
    );
    await waitFor(
      () => expect(store.getState().auth.isAuthenticated).toBe(false),
      SLOW,
    );
    expect(account.removed).toBe(1);
    expect(store.getState().user.profile).toBeNull();
  });

  it('if the server fails, nothing is signed out and the student is told', async () => {
    account.failDelete = true;
    at('/profile/delete');
    await userEvent.type(
      screen.getByLabelText('Type DELETE to confirm'),
      'DELETE',
    );
    await userEvent.click(
      screen.getByRole('button', { name: 'Delete my account permanently' }),
    );
    expect(
      await screen.findByText(/Couldn't delete your account/, {}, SLOW),
    ).toHaveTextContent('Nothing was deleted');
    const state = store.getState();
    expect(state.auth.isAuthenticated).toBe(true);
    expect(state.user.profile).not.toBeNull();
    expect(state.user.deleteStatus).toBe('failed');
  });

  it('"Keep my account" goes back without deleting', async () => {
    const { router } = at('/profile', '/profile/delete');
    await userEvent.click(
      screen.getByRole('button', { name: 'Keep my account' }),
    );
    expect(where(router)).toBe('/profile');
    expect(account.removed).toBe(0);
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });
});
