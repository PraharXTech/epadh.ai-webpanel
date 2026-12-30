import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '@/routes/routePaths';
import { subscribePageVisibility } from '@/services/page/visibility';
import {
  cancelReminder,
  getLaunchNotificationData,
  getNotificationPermission,
  onNotificationPress,
  scheduleReminder,
} from '@/services/notifications/localNotifications';
import {
  selectNotificationPermission,
  selectReminders,
} from '@/store/selectors/settingsSelectors';
import { selectTodayStudyMinutes } from '@/store/selectors/studySelectors';
import { setNotificationPermission } from '../store/settingsSlice';
import {
  nextOccurrence,
  STREAK_REMINDER_ID,
  streakReminderTime,
  STUDIED_TODAY_MINUTES,
  STUDY_REMINDER_ID,
} from '../utils/reminders';

// Reminders must never break the app: a failing browser call is ignored.
const quietly = promise => promise.catch(() => {});

// Keeps this tab's reminders in line with the Settings switches, and opens the right page
// when one is clicked. Mount once in the logged-in layout.
// Web changes from mobile: AppState -> page visibility (a tab coming back to the front
// re-reads the permission and re-plans, which also covers a computer that slept through a
// timer); navigationRef -> useNavigate; `screen` is a path.
export default function useReminderSync() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const reminders = useSelector(selectReminders);
  const permission = useSelector(selectNotificationPermission);
  const studiedToday =
    useSelector(selectTodayStudyMinutes) >= STUDIED_TODAY_MINUTES;
  const [dayTick, setDayTick] = useState(0); // bumped when the tab comes back to the front

  const { study, streak } = reminders;
  const granted = permission === 'granted';

  // The student can change the permission in the browser at any time.
  useEffect(() => {
    const refresh = () =>
      quietly(
        getNotificationPermission().then(status =>
          dispatch(setNotificationPermission(status)),
        ),
      );
    refresh();
    return subscribePageVisibility(visible => {
      if (visible) {
        refresh();
        setDayTick(n => n + 1);
      }
    });
  }, [dispatch]);

  useEffect(() => {
    if (granted && study.enabled) {
      quietly(
        scheduleReminder({
          id: STUDY_REMINDER_ID,
          title: 'Time to study',
          body: 'Your daily study session is waiting. Even 10 minutes counts.',
          at: nextOccurrence(study.hour, study.minute),
          repeatDaily: true,
          screen: PATHS.plan,
        }),
      );
    } else {
      quietly(cancelReminder(STUDY_REMINDER_ID));
    }
  }, [granted, study.enabled, study.hour, study.minute, dayTick]);

  useEffect(() => {
    if (granted && streak.enabled) {
      quietly(
        scheduleReminder({
          id: STREAK_REMINDER_ID,
          title: 'Keep your streak alive',
          body: 'You have not studied today. A short practice test is enough.',
          at: streakReminderTime({ studiedToday }),
          screen: PATHS.home,
        }),
      );
    } else {
      quietly(cancelReminder(STREAK_REMINDER_ID));
    }
    // dayTick: plan again on a new day or after the browser's settings changed.
  }, [granted, streak.enabled, studiedToday, dayTick]);

  // Logging out (this layout unmounting) removes the reminders of that account.
  useEffect(
    () => () => {
      quietly(cancelReminder(STUDY_REMINDER_ID));
      quietly(cancelReminder(STREAK_REMINDER_ID));
    },
    [],
  );

  useEffect(() => {
    const open = data => navigate(data?.screen || PATHS.home);
    quietly(
      getLaunchNotificationData().then(data => {
        if (data?.screen) {
          open(data);
        }
      }),
    );
    return onNotificationPress(open);
  }, [navigate]);
}
