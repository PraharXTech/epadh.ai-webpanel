import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '@/components/common/ScreenHeader';
import { APP_VERSION } from '@/config/env';
import { toggleTts } from '@/features/aiTutor/store/aiTutorSlice';
import { setTargetMinutes } from '@/features/study/store/studySlice';
import { LANGUAGES, useT } from '@/localization';
import { PATHS } from '@/routes/routePaths';
import { notificationsSupported } from '@/services/notifications/localNotifications';
import { selectTtsEnabled } from '@/store/selectors/aiTutorSelectors';
import { selectLanguage } from '@/store/selectors/settingsSelectors';
import { selectStudyTargetMinutes } from '@/store/selectors/studySelectors';
import {
  Segmented,
  SettingsCard,
  SettingsRow,
  Stepper,
  SwitchRow,
} from '../components/SettingsCard';
import useReminderSettings from '../hooks/useReminderSettings';
import { setLanguage } from '../store/settingsSlice';
import { formatTime } from '../utils/reminders';

const GOAL_STEP = 15;
const GOAL_MIN = 15;
const GOAL_MAX = 480;

const pad = n => String(n).padStart(2, '0');

// Settings. Web changes from mobile: the reminder time is a time input (any minute, not the
// 30-minute stepper), and the Notifications card says reminders need an open tab (plan.md
// section 3: a browser cannot schedule a notification for a closed page until Web Push).
export default function SettingsPage() {
  const dispatch = useDispatch();
  const t = useT();
  const language = useSelector(selectLanguage);
  const ttsEnabled = useSelector(selectTtsEnabled);
  const targetMinutes = useSelector(selectStudyTargetMinutes);
  const reminders = useReminderSettings();
  const supported = notificationsSupported();

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader
        title={t('settings.title')}
        subtitle={t('settings.subtitle')}
      />
      {/* From 1024 px: Notifications and About share a row at equal height, the three small
          cards sit below them. On a phone the order is the one written here. */}
      <div className="mx-auto grid max-w-2xl grid-cols-1 gap-4 px-4 lg:max-w-none lg:grid-cols-2">
        <SettingsCard
          title={t('settings.notifications')}
          className="lg:order-1">
          <SwitchRow
            first
            icon="bell"
            label={t('settings.studyReminder')}
            hint={t('settings.studyReminderHint', {
              time: formatTime(reminders.study),
            })}
            value={reminders.study.enabled}
            onValueChange={reminders.toggleStudy}
          />
          {reminders.study.enabled ? (
            <SettingsRow
              icon="clock"
              label={t('settings.reminderTime')}
              labelId="reminder-time-label"
              right={
                <input
                  type="time"
                  aria-labelledby="reminder-time-label"
                  value={`${pad(reminders.study.hour)}:${pad(
                    reminders.study.minute,
                  )}`}
                  onChange={event => {
                    const [hour, minute] = event.target.value
                      .split(':')
                      .map(Number);
                    if (!Number.isNaN(hour) && !Number.isNaN(minute)) {
                      reminders.setStudyTime({ hour, minute });
                    }
                  }}
                  className="rounded-lg border border-slate-200 px-2 py-1.5 text-sm font-semibold text-slate-900"
                />
              }
            />
          ) : null}
          <SwitchRow
            icon="flame"
            label={t('settings.streakReminder')}
            hint={t('settings.streakReminderHint')}
            value={reminders.streak.enabled}
            onValueChange={reminders.toggleStreak}
          />
          <p className="border-t border-slate-100 py-2 pr-3 pl-[50px] text-[11px] leading-[14px] text-slate-500 sm:text-xs sm:leading-4">
            {supported ? t('settings.inTabNote') : t('settings.notSupported')}
          </p>
        </SettingsCard>

        <div className="grid gap-4 lg:order-3 lg:col-span-2 xl:grid-cols-3">
          <SettingsCard title={t('settings.voice')}>
            <SwitchRow
              first
              icon={ttsEnabled ? 'volume-2' : 'volume-x'}
              label={t('settings.readAloud')}
              hint={t('settings.readAloudHint')}
              value={ttsEnabled}
              onValueChange={() => dispatch(toggleTts())}
            />
          </SettingsCard>

          <SettingsCard title={t('settings.study')}>
            <SettingsRow
              first
              icon="target"
              label={t('settings.dailyGoal')}
              right={
                <Stepper
                  value={t('settings.minutes', { n: targetMinutes })}
                  lowerLabel="Lower daily goal"
                  raiseLabel="Raise daily goal"
                  lowerDisabled={targetMinutes <= GOAL_MIN}
                  raiseDisabled={targetMinutes >= GOAL_MAX}
                  onLower={() =>
                    dispatch(setTargetMinutes(targetMinutes - GOAL_STEP))
                  }
                  onRaise={() =>
                    dispatch(setTargetMinutes(targetMinutes + GOAL_STEP))
                  }
                />
              }
            />
          </SettingsCard>

          <SettingsCard title={t('settings.language')}>
            <SettingsRow
              first
              icon="languages"
              label={t('settings.language')}
              hint={t('settings.languageHint')}
              right={
                <Segmented
                  label={t('settings.language')}
                  value={language}
                  onChange={id => dispatch(setLanguage(id))}
                  options={LANGUAGES.map(l => ({
                    id: l.id,
                    label: t(l.labelKey),
                  }))}
                />
              }
            />
          </SettingsCard>
        </div>

        <SettingsCard title={t('settings.about')} className="lg:order-2">
          <SettingsRow
            first
            icon="info"
            label="epadh.ai"
            hint={t('settings.version', { version: APP_VERSION })}
          />
          <SettingsRow
            icon="file-text"
            label={t('settings.terms')}
            to={PATHS.terms}
          />
          <SettingsRow
            icon="shield-check"
            label={t('settings.privacy')}
            to={PATHS.privacy}
          />
        </SettingsCard>
        <p className="text-center text-xs text-slate-400 lg:order-4 lg:col-span-2">
          Padho Smarter, Jeeto Bada
        </p>
      </div>
    </div>
  );
}
