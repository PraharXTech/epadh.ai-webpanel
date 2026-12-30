import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'react-hot-toast';
import AlertHost from '@/app/AlertHost';
import { logout } from '@/features/auth/store/authSlice';
import useReminderSync from '@/features/settings/hooks/useReminderSync';
import SettingsPage from '@/features/settings/pages/SettingsPage';
import { store } from '@/store';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import { setPlan, where } from '../utils/session';

// Port of mobile settingsScreen.test.jsx (the Settings part; the offline tests live with
// their features). The browser notification layer is replaced by a recorder, like the mobile
// Notifee mock: `scheduled` holds what would fire, `permission` what the browser answers.
const fake = vi.hoisted(() => ({
  permission: 'granted',
  scheduled: {},
  press: null,
}));
vi.mock('@/services/notifications/localNotifications', () => ({
  notificationsSupported: () => true,
  getNotificationPermission: vi.fn(async () => fake.permission),
  requestNotificationPermission: vi.fn(async () => fake.permission),
  openNotificationSettings: vi.fn(async () => {
    throw new Error('not possible');
  }),
  scheduleReminder: vi.fn(async reminder => {
    fake.scheduled[reminder.id] = reminder;
  }),
  cancelReminder: vi.fn(async id => {
    delete fake.scheduled[id];
  }),
  onNotificationPress: vi.fn(listener => {
    fake.press = listener;
    return () => {};
  }),
  getLaunchNotificationData: vi.fn(async () => null),
}));

const Syncer = () => {
  useReminderSync();
  return null;
};

const open = () =>
  renderWithRealStore(
    <>
      <AlertHost />
      <Toaster />
      <Syncer />
      <SettingsPage />
    </>,
    { entries: ['/', '/settings'], index: 1 },
  );

const reminder = name => screen.getByRole('switch', { name: new RegExp(name) });

describe('Settings page', () => {
  beforeEach(() => {
    store.dispatch(logout());
    setPlan('free');
    fake.permission = 'granted';
    fake.scheduled = {};
    vi.clearAllMocks();
  });

  it('turning the study reminder on schedules a daily notification at the chosen time', async () => {
    open();
    expect(reminder('Daily study reminder')).toHaveAttribute(
      'aria-checked',
      'false',
    );
    expect(Object.keys(fake.scheduled)).toHaveLength(0);
    expect(screen.getByText(/open in a browser tab/)).toBeInTheDocument();

    await userEvent.click(reminder('Daily study reminder'));
    await waitFor(() => expect(fake.scheduled['reminder-study']).toBeDefined());
    expect(store.getState().settings.reminders.study.enabled).toBe(true);
    const scheduled = fake.scheduled['reminder-study'];
    expect(scheduled.repeatDaily).toBe(true);
    expect([scheduled.at.getHours(), scheduled.at.getMinutes()]).toEqual([
      19, 0,
    ]);
    expect(scheduled.screen).toBe('/plan');
  });

  it('the time input moves the reminder and turning it off cancels it', async () => {
    open();
    await userEvent.click(reminder('Daily study reminder'));
    const time = await screen.findByLabelText('Reminder time');
    expect(time).toHaveValue('19:00');

    await userEvent.clear(time);
    await userEvent.type(time, '07:45');
    await waitFor(() =>
      expect(store.getState().settings.reminders.study).toMatchObject({
        hour: 7,
        minute: 45,
      }),
    );
    expect(
      screen.getByText('A nudge at 7:45 AM every day'),
    ).toBeInTheDocument();
    await waitFor(() =>
      expect(fake.scheduled['reminder-study'].at.getHours()).toBe(7),
    );

    await userEvent.click(reminder('Daily study reminder'));
    await waitFor(() =>
      expect(fake.scheduled['reminder-study']).toBeUndefined(),
    );
  });

  it('a refused permission keeps the switch off and says how to allow it', async () => {
    fake.permission = 'denied';
    open();
    await userEvent.click(reminder('Streak reminder'));
    expect(await screen.findByText(/Notifications are off/)).toHaveTextContent(
      'lock icon',
    );
    expect(store.getState().settings.reminders.streak.enabled).toBe(false);
    expect(Object.keys(fake.scheduled)).toHaveLength(0);
  });

  it('the streak reminder is set for 8 pm', async () => {
    open();
    await userEvent.click(reminder('Streak reminder'));
    await waitFor(() =>
      expect(fake.scheduled['reminder-streak']).toBeDefined(),
    );
    const { at } = fake.scheduled['reminder-streak'];
    expect(at.getHours()).toBe(20);
    expect(at.getTime()).toBeGreaterThan(Date.now());
  });

  it('clicking a reminder opens its page', async () => {
    const { router } = open();
    await waitFor(() => expect(fake.press).toBeTypeOf('function'));
    // navigate() returns a promise: wait for it inside act
    await act(async () => {
      await fake.press({ screen: '/plan' });
    });
    expect(where(router)).toBe('/plan');
  });

  it('switches the page to Hindi and back', async () => {
    open();
    await userEvent.click(screen.getByRole('radio', { name: 'हिन्दी' }));
    expect(store.getState().settings.language).toBe('hi');
    expect(
      screen.getByRole('heading', { name: 'सेटिंग्स', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('रोज़ पढ़ाई का रिमाइंडर')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('radio', { name: 'English' }));
    expect(screen.getByText('Daily study reminder')).toBeInTheDocument();
  });

  it('changes the daily study goal and read-aloud', async () => {
    open();
    const goal = store.getState().study.targetMinutes;
    await userEvent.click(
      screen.getByRole('button', { name: 'Raise daily goal' }),
    );
    expect(store.getState().study.targetMinutes).toBe(goal + 15);

    const tts = store.getState().aiTutor.ttsEnabled;
    await userEvent.click(reminder('Read AI replies aloud'));
    expect(store.getState().aiTutor.ttsEnabled).toBe(!tts);
  });

  it('links to Terms and Privacy', () => {
    open();
    expect(
      screen.getByRole('link', { name: /Terms & conditions/ }),
    ).toHaveAttribute('href', '/terms');
    expect(
      screen.getByRole('link', { name: /Privacy policy/ }),
    ).toHaveAttribute('href', '/privacy');
  });
});
