import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { APP_VERSION } from '@/config/env';
import { confirmLogout } from '@/features/auth/utils/confirmLogout';
import {
  daysUntilExpiry,
  isProActive,
} from '@/features/membership/utils/entitlements';
import { setTargetMinutes } from '@/features/study/store/studySlice';
import { useT } from '@/localization';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import {
  selectAiDailyLimit,
  selectAiUsedToday,
} from '@/store/selectors/aiTutorSelectors';
import { selectSelectedExamLabel } from '@/store/selectors/examSelectors';
import { selectUnreadNotificationCount } from '@/store/selectors/notificationSelectors';
import {
  selectMcqDailyLimit,
  selectMcqUsedToday,
} from '@/store/selectors/practiceSelectors';
import {
  selectStudyTargetMinutes,
  selectTodayStudyMinutes,
} from '@/store/selectors/studySelectors';
import {
  selectEntitlements,
  selectProfile,
} from '@/store/selectors/userSelectors';
import CompleteProfileCard from '../components/CompleteProfileCard';
import DailyGoalCard from '../components/DailyGoalCard';
import ExamCard from '../components/ExamCard';
import MembershipCard from '../components/MembershipCard';
import MenuGroup from '../components/MenuGroup';
import ProfileHero from '../components/ProfileHero';
import StatsCard from '../components/StatsCard';
import useAvatarChange from '../hooks/useAvatarChange';
import useProfileStats from '../hooks/useProfileStats';
import {
  daysUntilDate,
  formatStudyTime,
  profileCompleteness,
} from '../utils/profile';

// The Profile tab. One column on phones (as on mobile); from 1024 px the student's cards sit
// on the left and the menus on the right.
export default function ProfilePage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const t = useT();
  const profile = useSelector(selectProfile);
  const examName = useSelector(selectSelectedExamLabel);
  const entitlements = useSelector(selectEntitlements);
  const targetMinutes = useSelector(selectStudyTargetMinutes);
  const minutesToday = useSelector(selectTodayStudyMinutes);
  const mcqUsed = useSelector(selectMcqUsedToday);
  const mcqLimit = useSelector(selectMcqDailyLimit);
  const aiUsed = useSelector(selectAiUsedToday);
  const aiLimit = useSelector(selectAiDailyLimit);
  const unreadNotifications = useSelector(selectUnreadNotificationCount);

  const { performance, streak } = useProfileStats();
  const changePhoto = useAvatarChange();

  const pro = isProActive(entitlements);
  const completeness = profileCompleteness({
    profile,
    hasAvatar: Boolean(profile?.avatarUrl),
  });

  return (
    <div className="app-page pb-3 lg:pb-8 lg:px-8 lg:pt-4">
      <div className="grid grid-cols-1 gap-x-6 lg:grid-cols-[minmax(0,5fr)_minmax(0,4fr)]">
        <div className="flex flex-col">
          <ProfileHero
            profile={profile}
            pro={pro}
            onEdit={() => navigate(PATHS.profileEdit)}
            onChangePhoto={changePhoto}
            onPlanPress={() => navigate(PATHS.membership)}
          />
          <StatsCard
            streak={streak.current}
            tests={performance.tests}
            accuracy={performance.accuracy}
            studyTime={formatStudyTime(performance.studySeconds)}
          />

          <div className="mt-3 flex flex-1 flex-col gap-3 px-4 lg:px-0 lg:[&>*:last-child]:flex-1">
            <CompleteProfileCard
              percent={completeness.percent}
              missing={completeness.missing}
              to={PATHS.profileEdit}
            />
            <ExamCard
              examName={examName}
              targetDate={profile?.targetDate}
              daysLeft={daysUntilDate(profile?.targetDate)}
              changeExamTo={PATHS.examSelect}
              setDateTo={PATHS.profileEdit}
            />
            <DailyGoalCard
              minutesToday={minutesToday}
              targetMinutes={targetMinutes}
              onChangeTarget={minutes => dispatch(setTargetMinutes(minutes))}
            />
            <MembershipCard
              pro={pro}
              validTill={entitlements?.validTill}
              expiryDays={daysUntilExpiry(entitlements)}
              mcq={{ used: mcqUsed, limit: mcqLimit }}
              ai={{ used: aiUsed, limit: aiLimit }}
              to={PATHS.membership}
            />
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-4 px-4 lg:mt-0 lg:px-0 lg:[&>*:last-child]:flex-1">
          <MenuGroup
            title={t('profile.myLearning')}
            items={[
              {
                id: 'performance',
                icon: 'chart-column',
                label: 'Performance',
                hint: 'Accuracy, study time and activity',
                to: PATHS.performance,
              },
              {
                id: 'weak',
                icon: 'target',
                label: 'Weak topics',
                hint: 'What to revise next',
                to: PATHS.weakTopics,
              },
              {
                id: 'plan',
                icon: 'calendar',
                label: 'Study plan',
                hint: "Today's tasks",
                to: PATHS.plan,
              },
              {
                id: 'history',
                icon: 'clock',
                label: 'History',
                hint: 'Past practice and mock tests',
                to: PATHS.history,
              },
            ]}
          />

          <MenuGroup
            title={t('profile.account')}
            items={[
              {
                id: 'settings',
                icon: 'settings',
                label: t('profile.settings'),
                hint: t('profile.settingsHint'),
                to: PATHS.settings,
              },
              {
                id: 'edit',
                icon: 'user',
                label: t('profile.editProfile'),
                to: PATHS.profileEdit,
              },
              {
                id: 'notifications',
                icon: 'bell',
                label: t('profile.notifications'),
                hint:
                  unreadNotifications > 0
                    ? `${unreadNotifications} unread`
                    : 'Reminders and updates',
                to: PATHS.notifications,
              },
              {
                id: 'membership',
                icon: 'crown',
                label: t('profile.membership'),
                to: PATHS.membership,
              },
              {
                id: 'payments',
                icon: 'credit-card',
                label: t('profile.payments'),
                to: PATHS.paymentHistory,
              },
              {
                id: 'about',
                icon: 'info',
                label: 'About epadh.ai',
                hint: `Version ${APP_VERSION}`,
                onPress: () =>
                  showAlert(
                    'epadh.ai',
                    `Version ${APP_VERSION}\nPadho Smarter, Jeeto Bada`,
                  ),
              },
            ]}
          />

          <MenuGroup
            title={t('profile.helpLegal')}
            items={[
              {
                id: 'help',
                icon: 'message-square',
                label: 'Help & support',
                hint: 'FAQs and contact us',
                to: PATHS.help,
              },
              {
                id: 'terms',
                icon: 'file-text',
                label: 'Terms & conditions',
                to: PATHS.terms,
              },
              {
                id: 'privacy',
                icon: 'shield-check',
                label: 'Privacy policy',
                to: PATHS.privacy,
              },
            ]}
          />

          <MenuGroup
            title={t('profile.session')}
            items={[
              {
                id: 'logout',
                icon: 'log-out',
                label: t('profile.logout'),
                onPress: () => confirmLogout(dispatch),
              },
              {
                id: 'delete',
                icon: 'trash',
                label: t('profile.delete'),
                hint: 'Permanently remove your data',
                danger: true,
                to: PATHS.profileDelete,
              },
            ]}
          />
        </div>
      </div>
    </div>
  );
}
