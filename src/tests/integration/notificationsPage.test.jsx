import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'react-hot-toast';
import AlertHost from '@/app/AlertHost';
import { logout } from '@/features/auth/store/authSlice';
import NotificationsPage from '@/features/notifications/pages/NotificationsPage';
import { store } from '@/store';
import { selectNotifications } from '@/store/selectors/notificationSelectors';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import { where } from '../utils/session';

// Port of mobile notificationsScreen.test.jsx. The links name mobile screens; the page turns
// them into URLs (routes/screenPaths.js).
const SLOW = { timeout: 5000 };

const open = async () => {
  const view = renderWithRealStore(
    <>
      <AlertHost />
      <Toaster />
      <NotificationsPage />
    </>,
    { entries: ['/', '/notifications'], index: 1 },
  );
  await screen.findByText('New mock test available', {}, SLOW);
  return view;
};

describe('Notifications page', () => {
  beforeEach(() => store.dispatch(logout()));

  it('lists notifications grouped by day with the unread count', async () => {
    await open();
    expect(screen.getByText("Today's study plan is ready")).toBeInTheDocument();
    expect(screen.getByText('Welcome to epadh.ai')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Today' })).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: 'Earlier' }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Mark all read' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/^\d unread$/)).toBeInTheDocument();
  });

  it('clicking one marks it read and opens its page', async () => {
    const { router } = await open();
    await userEvent.click(
      screen.getByRole('button', {
        name: /^(Unread\. )?New mock test available$/,
      }),
    );
    expect(where(router)).toBe('/mocks');
    expect(
      selectNotifications(store.getState()).find(n => n.id === 'srv-new-mock')
        .read,
    ).toBe(true);
  });

  it('a tab link opens that tab', async () => {
    const { router } = await open();
    await userEvent.click(
      screen.getByRole('button', {
        name: /^(Unread\. )?Keep your streak alive$/,
      }),
    );
    expect(where(router)).toBe('/study-material');
  });

  it('the Unread filter hides read ones; Mark all read empties it', async () => {
    await open();
    await userEvent.click(
      screen.getByRole('button', { name: /^Unread \(\d+\)$/ }),
    );
    expect(screen.getByText('New mock test available')).toBeInTheDocument();
    expect(screen.queryByText('Welcome to epadh.ai')).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: 'Mark all read' }),
    );
    expect(screen.getByText('No unread notifications.')).toBeInTheDocument();
    expect(screen.getByText('You are all caught up')).toBeInTheDocument();
  });

  it('removing one hides it', async () => {
    await open();
    await userEvent.click(
      screen.getByRole('button', { name: 'Remove Welcome to epadh.ai' }),
    );
    expect(screen.queryByText('Welcome to epadh.ai')).not.toBeInTheDocument();
  });

  it('Clear all asks first, then shows the empty state', async () => {
    await open();
    await userEvent.click(screen.getByRole('button', { name: 'Clear all' }));
    const dialog = await screen.findByRole('dialog', {
      name: 'Clear all notifications?',
    });
    expect(selectNotifications(store.getState()).length).toBeGreaterThan(0);
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Clear all' }),
    );
    await waitFor(() =>
      expect(screen.getByText(/No notifications yet/)).toBeInTheDocument(),
    );
  });
});
