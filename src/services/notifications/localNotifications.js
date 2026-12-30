// Web replacement for the mobile Notifee wrapper. Same exports, so the reminder hooks do not
// know the difference: permission, scheduled reminders and "the student clicked a
// notification".
//
// What a browser can and cannot do (plan.md section 3): there is no way to schedule a
// notification for a page that is closed. Until server-sent Web Push exists (FCM, W12 open
// item), a reminder is a timer in this tab plus the Notifications API: it fires only while
// epadh.ai is open somewhere (a background tab is fine). Settings tells the student so.

const timers = new Map(); // id -> timeout handle
const pressListeners = new Set();

export const notificationsSupported = () =>
  typeof window !== 'undefined' && 'Notification' in window;

// What the browser currently allows: 'granted' or 'denied' (also 'denied' before the first
// ask, as on Android 13+, which is why the app asks explicitly).
export const getNotificationPermission = async () =>
  notificationsSupported() && Notification.permission === 'granted'
    ? 'granted'
    : 'denied';

// Shows the browser's permission prompt. A browser that was told "Block" once never asks
// again; the result is then 'denied' straight away.
export const requestNotificationPermission = async () => {
  if (!notificationsSupported()) {
    return 'denied';
  }
  const result = await Notification.requestPermission();
  return result === 'granted' ? 'granted' : 'denied';
};

// A page cannot open the browser's settings. Rejecting lets the caller fall back to
// explaining where the switch is (the lock icon next to the address).
export const openNotificationSettings = async () => {
  throw new Error('Browsers do not let a page open their settings.');
};

const fire = ({ id, title, body, screen }) => {
  if (!notificationsSupported() || Notification.permission !== 'granted') {
    return;
  }
  try {
    const notification = new Notification(title, {
      body,
      tag: id, // a second one with the same id replaces the first
      icon: '/favicon.svg',
      data: { screen },
    });
    notification.onclick = () => {
      window.focus();
      notification.close();
      pressListeners.forEach(listener => listener({ screen }));
    };
  } catch {
    // Some mobile browsers only show notifications from a service worker: nothing to do.
  }
};

// Schedules (or replaces, same `id`) one reminder at the time `at` (a Date). `repeatDaily`
// repeats it every day at that time. `screen` is the path it opens when clicked.
export const scheduleReminder = async ({
  id,
  title,
  body,
  at,
  repeatDaily = false,
  screen = '/',
}) => {
  await cancelReminder(id);
  const arm = when => {
    const wait = Math.max(0, when.getTime() - Date.now());
    timers.set(
      id,
      setTimeout(() => {
        timers.delete(id);
        fire({ id, title, body, screen });
        if (repeatDaily) {
          arm(new Date(when.getTime() + 24 * 60 * 60 * 1000));
        }
      }, wait),
    );
  };
  arm(at);
};

export const cancelReminder = async id => {
  clearTimeout(timers.get(id));
  timers.delete(id);
};

// Calls `onPress(data)` when the student clicks a notification (`data.screen` says where to
// go). Returns the function that stops listening.
export const onNotificationPress = onPress => {
  pressListeners.add(onPress);
  return () => pressListeners.delete(onPress);
};

// A page is never started by one of these notifications (no push yet).
export const getLaunchNotificationData = async () => null;
