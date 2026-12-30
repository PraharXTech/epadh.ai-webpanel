import { PATHS } from './routePaths';

// Data shared with the mobile app names a SCREEN, not a URL: a notification's `link`
// ({ name, params }, from the server) and a help answer's `action` ({ label, name }). This
// turns such a name into the web path. Unknown names return null, so the caller just stays
// put. A server that already sends `{ path }` wins.
const TAB_PATHS = {
  Home: PATHS.home,
  Exams: PATHS.syllabus,
  Tests: PATHS.tests,
  'Study Material': PATHS.studyMaterial,
  Profile: PATHS.profile,
};

const STATIC = {
  Home: PATHS.home,
  Login: PATHS.login,
  Terms: PATHS.terms,
  Privacy: PATHS.privacy,
  ExamSelection: PATHS.examSelect,
  MockTests: PATHS.mocks,
  PyqPapers: PATHS.pyq,
  OmrScan: PATHS.omr,
  OmrHistory: PATHS.omrHistory,
  History: PATHS.history,
  StudyPlan: PATHS.plan,
  Performance: PATHS.performance,
  WeakTopics: PATHS.weakTopics,
  Streak: PATHS.streak,
  EditProfile: PATHS.profileEdit,
  DeleteAccount: PATHS.profileDelete,
  Settings: PATHS.settings,
  HelpSupport: PATHS.help,
  Notifications: PATHS.notifications,
  PaymentHistory: PATHS.paymentHistory,
};

const query = params => {
  const clean = Object.entries(params ?? {}).filter(
    ([, value]) => value != null && value !== '',
  );
  return clean.length ? `?${new URLSearchParams(clean)}` : '';
};

export const screenPath = (name, params = {}) => {
  if (!name) {
    return null;
  }
  if (name === 'MainTabs') {
    return TAB_PATHS[params?.screen] ?? PATHS.home;
  }
  if (TAB_PATHS[name]) {
    return TAB_PATHS[name];
  }
  if (STATIC[name]) {
    return STATIC[name];
  }
  switch (name) {
    case 'Membership':
      return `${PATHS.membership}${query({ feature: params?.feature })}`;
    case 'TopicDetail':
      return params?.topicId ? PATHS.topic(params.topicId) : null;
    case 'PracticeSetup':
      return params?.topicId ? PATHS.practiceSetup(params.topicId) : null;
    case 'MockInstructions':
      return params?.testId ? PATHS.mockInstructions(params.testId) : null;
    case 'PyqViewer':
      return params?.paperId ? PATHS.pyqViewer(params.paperId) : null;
    case 'OmrResult':
      return params?.scanId ? PATHS.omrResult(params.scanId) : null;
    case 'MaterialViewer':
      return params?.itemId ? PATHS.material(params.itemId) : null;
    case 'AskAiChat':
      return `${PATHS.ask}${query({
        topicId: params?.topicId,
        topicName: params?.topicName,
      })}`;
    default:
      return null;
  }
};

// `{ path }` from a web-aware server, else the mobile screen name.
export const linkPath = link =>
  link?.path ?? (link?.name ? screenPath(link.name, link.params) : null);
