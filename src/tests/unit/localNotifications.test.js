import {
  cancelReminder,
  getNotificationPermission,
  onNotificationPress,
  requestNotificationPermission,
  scheduleReminder,
} from '@/services/notifications/localNotifications';

// The web reminder layer: a timer in the tab plus the Notifications API.
const shown = [];
class FakeNotification {
  static permission = 'granted';
  static requestPermission = vi.fn(async () => FakeNotification.permission);
  constructor(title, options) {
    this.title = title;
    this.options = options;
    this.close = vi.fn();
    shown.push(this);
  }
}

describe('localNotifications (web)', () => {
  beforeEach(() => {
    shown.length = 0;
    FakeNotification.permission = 'granted';
    vi.stubGlobal('Notification', FakeNotification);
    vi.useFakeTimers();
    vi.setSystemTime(new Date(2026, 11, 30, 18, 0, 0));
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('reports and requests permission as granted / denied', async () => {
    expect(await getNotificationPermission()).toBe('granted');
    FakeNotification.permission = 'default';
    expect(await getNotificationPermission()).toBe('denied');
    FakeNotification.permission = 'denied';
    expect(await requestNotificationPermission()).toBe('denied');
  });

  it('shows a reminder at its time, then every day when it repeats', async () => {
    await scheduleReminder({
      id: 'reminder-study',
      title: 'Time to study',
      body: 'Go',
      at: new Date(2026, 11, 30, 19, 0, 0),
      repeatDaily: true,
      screen: '/plan',
    });
    vi.advanceTimersByTime(59 * 60 * 1000);
    expect(shown).toHaveLength(0);
    vi.advanceTimersByTime(60 * 1000);
    expect(shown).toHaveLength(1);
    expect(shown[0].title).toBe('Time to study');
    expect(shown[0].options).toMatchObject({ tag: 'reminder-study' });

    vi.advanceTimersByTime(24 * 60 * 60 * 1000);
    expect(shown).toHaveLength(2);
  });

  it('a new schedule with the same id replaces the old one; cancel stops it', async () => {
    const at = new Date(2026, 11, 30, 19, 0, 0);
    await scheduleReminder({ id: 'r', title: 'A', body: '', at });
    await scheduleReminder({ id: 'r', title: 'B', body: '', at });
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(shown.map(n => n.title)).toEqual(['B']);

    await scheduleReminder({
      id: 'r',
      title: 'C',
      body: '',
      at: new Date(2026, 11, 30, 20),
    });
    await cancelReminder('r');
    vi.advanceTimersByTime(2 * 60 * 60 * 1000);
    expect(shown.map(n => n.title)).toEqual(['B']);
  });

  it('nothing is shown once permission is withdrawn', async () => {
    await scheduleReminder({
      id: 'r',
      title: 'A',
      body: '',
      at: new Date(2026, 11, 30, 18, 30),
    });
    FakeNotification.permission = 'denied';
    vi.advanceTimersByTime(60 * 60 * 1000);
    expect(shown).toHaveLength(0);
  });

  it('clicking a notification tells the listeners where to go', async () => {
    const listener = vi.fn();
    const stop = onNotificationPress(listener);
    vi.spyOn(window, 'focus').mockImplementation(() => {});
    await scheduleReminder({
      id: 'r',
      title: 'A',
      body: '',
      at: new Date(2026, 11, 30, 18, 1),
      screen: '/plan',
    });
    vi.advanceTimersByTime(2 * 60 * 1000);
    shown[0].onclick();
    expect(listener).toHaveBeenCalledWith({ screen: '/plan' });
    expect(shown[0].close).toHaveBeenCalled();
    stop();
  });
});
