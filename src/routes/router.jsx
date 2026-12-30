import { lazy, Suspense } from 'react';
import { createBrowserRouter } from 'react-router-dom';
import ScreenLoader from '@/components/common/ScreenLoader';
import FocusLayout from '@/layouts/FocusLayout';
import AppLayout from '@/layouts/AppLayout';
import PublicLayout from '@/layouts/PublicLayout';
import ExamSelectionPage from '@/features/exams/pages/ExamSelectionPage';
import LoginPage from '@/features/auth/pages/LoginPage';
import OtpPage from '@/features/auth/pages/OtpPage';
import HomePage from '@/features/home/pages/HomePage';
import StreakPage from '@/features/study/pages/StreakPage';
import MaterialPage from '@/features/material/pages/MaterialPage';
import MaterialViewerPage from '@/features/material/pages/MaterialViewerPage';
import ChapterListPage from '@/features/syllabus/pages/ChapterListPage';
import SubjectListPage from '@/features/syllabus/pages/SubjectListPage';
import TopicDetailPage from '@/features/syllabus/pages/TopicDetailPage';
import TopicListPage from '@/features/syllabus/pages/TopicListPage';
import PracticeResultPage from '@/features/practice/pages/PracticeResultPage';
import PracticeSessionPage from '@/features/practice/pages/PracticeSessionPage';
import PracticeSetupPage from '@/features/practice/pages/PracticeSetupPage';
import CheckoutPage from '@/features/membership/pages/CheckoutPage';
import MembershipPage from '@/features/membership/pages/MembershipPage';
import PaymentHistoryPage from '@/features/membership/pages/PaymentHistoryPage';
import PaymentProcessingPage from '@/features/membership/pages/PaymentProcessingPage';
import PaymentSuccessPage from '@/features/membership/pages/PaymentSuccessPage';
import MockInstructionsPage from '@/features/mock/pages/MockInstructionsPage';
import MockResultPage from '@/features/mock/pages/MockResultPage';
import MockSessionPage from '@/features/mock/pages/MockSessionPage';
import MockTestsPage from '@/features/mock/pages/MockTestsPage';
import PyqPapersPage from '@/features/pyq/pages/PyqPapersPage';
import PyqViewerPage from '@/features/pyq/pages/PyqViewerPage';
import TestsPage from '@/features/tests/pages/TestsPage';
import PerformancePage from '@/features/analytics/pages/PerformancePage';
import WeakTopicsPage from '@/features/analytics/pages/WeakTopicsPage';
import HistoryPage from '@/features/history/pages/HistoryPage';
import StudyPlanPage from '@/features/plan/pages/StudyPlanPage';
import OmrHistoryPage from '@/features/omr/pages/OmrHistoryPage';
import OmrResultPage from '@/features/omr/pages/OmrResultPage';
import OmrScanPage from '@/features/omr/pages/OmrScanPage';
import DeleteAccountPage from '@/features/profile/pages/DeleteAccountPage';
import EditProfilePage from '@/features/profile/pages/EditProfilePage';
import ProfilePage from '@/features/profile/pages/ProfilePage';
import SettingsPage from '@/features/settings/pages/SettingsPage';
import HelpSupportPage from '@/features/support/pages/HelpSupportPage';
import NotificationsPage from '@/features/notifications/pages/NotificationsPage';
import PrivacyPage from '@/features/legal/pages/PrivacyPage';
import TermsPage from '@/features/legal/pages/TermsPage';
import NotFoundPage from '@/pages/public/NotFoundPage';
import { OnboardingOnly, PublicOnly, RequireAuth, RequireExam } from './guards';
import { PATHS, PATTERNS } from './routePaths';

// Every route from plan.md section 4; every mobile screen now has its page (W10–W12 landed
// the last ones). Use React.lazy for code splitting (W13). Keep this file the only place
// that knows which layout a page uses.

// Dev-only component gallery. `import.meta.env.DEV` is replaced at build time, so the page
// and its imports are dropped from production bundles.
const devRoutes = import.meta.env.DEV
  ? (() => {
      const UiGalleryPage = lazy(() => import('@/pages/dev/UiGalleryPage'));
      return [
        {
          path: '/dev/ui',
          element: (
            <Suspense fallback={<ScreenLoader />}>
              <UiGalleryPage />
            </Suspense>
          ),
        },
      ];
    })()
  : [];

export const router = createBrowserRouter([
  ...devRoutes,

  // ---- public: no session needed ----
  {
    element: <PublicLayout />,
    children: [
      { path: PATHS.terms, element: <TermsPage /> },
      { path: PATHS.privacy, element: <PrivacyPage /> },
    ],
  },

  // login / OTP bring their own full-bleed layout (banner + card)
  {
    element: <PublicOnly />,
    children: [
      { path: PATHS.login, element: <LoginPage /> },
      { path: PATHS.otp, element: <OtpPage /> },
    ],
  },

  // ---- logged in ----
  {
    element: <RequireAuth />,
    children: [
      // no exam chosen yet: this is the only page
      {
        element: <OnboardingOnly />,
        children: [
          {
            path: PATHS.onboardingExam,
            element: <ExamSelectionPage />,
          },
        ],
      },

      // exam chosen: the app
      {
        element: <RequireExam />,
        children: [
          {
            element: <AppLayout />,
            children: [
              { path: PATHS.home, element: <HomePage /> },
              { path: PATHS.syllabus, element: <SubjectListPage /> },
              { path: PATTERNS.subject, element: <ChapterListPage /> },
              { path: PATTERNS.chapter, element: <TopicListPage /> },
              { path: PATTERNS.topic, element: <TopicDetailPage /> },
              { path: PATHS.studyMaterial, element: <MaterialPage /> },
              { path: PATHS.tests, element: <TestsPage /> },
              { path: PATTERNS.practiceSetup, element: <PracticeSetupPage /> },
              { path: PATHS.practiceResult, element: <PracticeResultPage /> },
              { path: PATHS.mocks, element: <MockTestsPage /> },
              {
                path: PATTERNS.mockInstructions,
                element: <MockInstructionsPage />,
              },
              { path: PATHS.mockResult, element: <MockResultPage /> },
              { path: PATHS.pyq, element: <PyqPapersPage /> },
              {
                path: PATHS.omr,
                element: <OmrScanPage />,
              },
              {
                path: PATTERNS.omrResult,
                element: <OmrResultPage />,
              },
              {
                path: PATHS.omrHistory,
                element: <OmrHistoryPage />,
              },
              {
                path: PATHS.history,
                element: <HistoryPage />,
              },
              {
                path: PATHS.plan,
                element: <StudyPlanPage />,
              },
              {
                path: PATHS.performance,
                element: <PerformancePage />,
              },
              {
                path: PATHS.weakTopics,
                element: <WeakTopicsPage />,
              },
              { path: PATHS.streak, element: <StreakPage /> },
              {
                path: PATHS.profile,
                element: <ProfilePage />,
              },
              {
                path: PATHS.profileEdit,
                element: <EditProfilePage />,
              },
              {
                path: PATHS.profileDelete,
                element: <DeleteAccountPage />,
              },
              {
                path: PATHS.settings,
                element: <SettingsPage />,
              },
              {
                path: PATHS.help,
                element: <HelpSupportPage />,
              },
              {
                path: PATHS.notifications,
                element: <NotificationsPage />,
              },
              { path: PATHS.membership, element: <MembershipPage /> },
              { path: PATTERNS.checkout, element: <CheckoutPage /> },
              {
                path: PATHS.paymentProcessing,
                element: <PaymentProcessingPage />,
              },
              { path: PATHS.paymentSuccess, element: <PaymentSuccessPage /> },
              { path: PATHS.paymentHistory, element: <PaymentHistoryPage /> },
            ],
          },

          // immersive pages: no sidebar or tabs
          {
            element: <FocusLayout />,
            children: [
              {
                path: PATHS.ask,
                // The chat pulls in the markdown renderer: load it only when it is opened.
                lazy: async () => ({
                  Component: (
                    await import('@/features/aiTutor/pages/AskAiChatPage')
                  ).default,
                }),
              },
              {
                path: PATHS.examSelect,
                element: <ExamSelectionPage changing />,
              },
              { path: PATTERNS.material, element: <MaterialViewerPage /> },
              { path: PATHS.practiceSession, element: <PracticeSessionPage /> },
              { path: PATHS.mockSession, element: <MockSessionPage /> },
              { path: PATTERNS.pyqViewer, element: <PyqViewerPage /> },
            ],
          },
        ],
      },
    ],
  },

  { path: '*', element: <NotFoundPage /> },
]);
