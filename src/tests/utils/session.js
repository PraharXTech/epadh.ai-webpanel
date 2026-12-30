import { fetchMe } from '@/features/user/store/userSlice';
import { store } from '@/store';

// Signs the (real) store in as a student on the given plan, the way a `GET /me` reply would.
//   setPlan('pro')    setPlan('free')    setPlan('pro', { validTill: '2099-01-01T00:00:00Z' })
export const setPlan = (
  plan,
  { features = {}, validTill = null, profile, limits = {} } = {},
) =>
  store.dispatch({
    type: fetchMe.fulfilled.type,
    payload: {
      profile: profile ?? {
        id: 'u1',
        name: 'Asha Verma',
        mobile: '9876543210',
      },
      selectedExamId: 'pet',
      entitlements: { plan, validTill, features, ...limits },
    },
  });

// Where a memory router is now: "/path?query".
export const where = router =>
  `${router.state.location.pathname}${router.state.location.search}`;

// A practice-history entry as the practice slice stores it after a finished test.
export const practiceEntry = (id, topicName, extra = {}) => ({
  id,
  topicId: `t-${id}`,
  topicName,
  subjectName: 'Quantitative Aptitude',
  mode: 'practice',
  total: 10,
  correct: 7,
  wrong: 3,
  skipped: 0,
  score: 7,
  accuracy: 70,
  finishedAt: Date.now(),
  ...extra,
});

// Replaces the saved practice / mock history, as a reload from storage would.
export const restorePractice = ({ history, savedResults = [] }) =>
  store.dispatch({
    type: 'persist/REHYDRATE',
    key: 'practice',
    payload: {
      history,
      savedResults,
      totalAttempted: history.reduce((n, h) => n + h.total, 0),
      daily: { date: null, count: 0 },
      bookmarks: {},
      reported: {},
      session: null,
      result: null,
    },
  });

export const restoreMock = ({ history, savedResults = [] }) =>
  store.dispatch({
    type: 'persist/REHYDRATE',
    key: 'mock',
    payload: {
      history,
      savedResults,
      session: null,
      result: null,
      pendingRank: {},
    },
  });
