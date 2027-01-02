import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import FilterBar from '@/components/common/FilterBar';
import ScreenHeader from '@/components/common/ScreenHeader';
import ScreenLoader from '@/components/common/ScreenLoader';
import ErrorState from '@/components/feedback/ErrorState';
import usePaywall from '@/hooks/usePaywall';
import CategoryChips from '@/features/tests/components/CategoryChips';
import FeaturedTestCard from '@/features/tests/components/FeaturedTestCard';
import { PATHS } from '@/routes/routePaths';
import {
  selectSelectedExamLabel,
  selectSoleExamName,
} from '@/store/selectors/examSelectors';
import { selectLastMockAttemptByTest } from '@/store/selectors/mockSelectors';
import MockTestRow from '../components/MockTestRow';
import { fetchMockTests } from '../services/mockService';
import { syncPendingRank } from '../store/mockSlice';
import {
  CATEGORIES,
  SORTS,
  countByCategory,
  visibleTests,
} from '../utils/mockTests';

const HIGHLIGHTS = [
  {
    icon: 'clipboard-check',
    color: '#16a34a',
    bg: 'bg-green-100',
    label: 'Real exam pattern',
  },
  {
    icon: 'chart-column',
    color: '#2563eb',
    bg: 'bg-blue-100',
    label: 'Detailed analysis',
  },
  {
    icon: 'trophy',
    color: '#7c3aed',
    bg: 'bg-violet-100',
    label: 'Rank & performance',
  },
];

function SectionTitle({ children }) {
  return (
    <h2 className="mx-4 mt-5 mb-2 text-sm font-bold text-slate-900">
      {children}
    </h2>
  );
}

// Mock tests of the selected exam: filter by kind, the recommended ones, then the full list.
// Web changes: the category tiles and the list use the wider layout (a 2-column list from
// 768 px), and every "navigate" is a router link or `navigate()`.
export default function MockTestsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [tests, setTests] = useState(null);
  const [failed, setFailed] = useState(false);
  const [round, setRound] = useState(0); // bumped by Retry to load again
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('latest');
  const [query, setQuery] = useState('');
  const [attempted, setAttempted] = useState('');
  const [access, setAccess] = useState('');

  const examName = useSelector(selectSelectedExamLabel);
  const soleExamName = useSelector(selectSoleExamName); // for titles; null with several exams
  const lastAttempt = useSelector(selectLastMockAttemptByTest);
  const { canUse, openPaywall } = usePaywall();

  useEffect(() => {
    let cancelled = false;
    fetchMockTests().then(
      found => {
        if (!cancelled) {
          setTests(found);
        }
      },
      () => {
        if (!cancelled) {
          setFailed(true);
        }
      },
    );
    // Ranks of attempts submitted offline are fetched once the list is opened.
    dispatch(syncPendingRank());
    return () => {
      cancelled = true;
    };
  }, [dispatch, round]);
  const retry = () => {
    setFailed(false);
    setRound(n => n + 1);
  };

  // A real attempt's accuracy replaces the seed `progress`; null (not attempted) until the
  // student has taken that test.
  const withProgress = useMemo(() => {
    if (!tests) {
      return null;
    }
    return tests.map(t => {
      const last = lastAttempt.get(t.id);
      return last ? { ...t, progress: last.accuracy } : t;
    });
  }, [tests, lastAttempt]);

  const list = useMemo(
    () => (withProgress ? visibleTests(withProgress, category, sort) : []),
    [withProgress, category, sort],
  );
  // Recommendations are full-length tests: the best liked and the newest.
  const popular = useMemo(
    () =>
      withProgress
        ? withProgress
            .filter(t => t.type === 'full')
            .sort((a, b) => b.popularity - a.popularity)[0]
        : null,
    [withProgress],
  );
  const latest = useMemo(
    () =>
      withProgress
        ? withProgress
            .filter(t => t.type === 'full')
            .sort((a, b) => b.order - a.order)[0]
        : null,
    [withProgress],
  );

  const isLocked = test => Boolean(test.premium) && !canUse('advancedMocks');
  const needle = query.trim().toLowerCase();
  const matches = list.filter(
    t =>
      (!needle || `${t.name} ${t.subtitle}`.toLowerCase().includes(needle)) &&
      (!attempted || (attempted === 'yes') === (t.progress != null)) &&
      (!access || (access === 'pro') === Boolean(t.premium)),
  );
  const openTest = test =>
    isLocked(test)
      ? openPaywall('advancedMocks')
      : navigate(PATHS.mockInstructions(test.id));

  let body;
  if (failed) {
    body = (
      <ErrorState
        message="Could not load the mock tests."
        retryLabel="Retry"
        onRetry={retry}
      />
    );
  } else if (!tests) {
    body = <ScreenLoader />;
  } else {
    body = (
      <>
        <section className="relative mx-4 overflow-hidden rounded-2xl bg-[#2563eb] p-4 sm:p-5">
          <span
            aria-hidden="true"
            className="absolute -top-10 -right-8 h-36 w-36 rounded-full bg-white/10"
          />
          <span
            aria-hidden="true"
            className="absolute right-24 -bottom-14 h-28 w-28 rounded-full bg-white/10"
          />
          <p className="relative text-xs font-semibold text-blue-100">
            Test Your Preparation
          </p>
          <h2 className="relative text-base font-extrabold text-white sm:text-lg">
            Take Mock Tests. Improve Your Score.
          </h2>
          <ul className="relative mt-3 flex flex-wrap gap-2">
            {HIGHLIGHTS.map(h => (
              <li
                key={h.icon}
                className="flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1.5">
                <AppIcon name={h.icon} size={14} color="#ffffff" />
                <span className="text-xs font-semibold text-white">
                  {h.label}
                </span>
              </li>
            ))}
          </ul>
        </section>

        <div
          role="group"
          aria-label="Test type"
          className="mx-4 mt-3 flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1 sm:grid sm:grid-cols-5 sm:overflow-visible">
          {CATEGORIES.map(c => {
            const active = c.id === category;
            return (
              <button
                key={c.id}
                type="button"
                aria-pressed={active}
                onClick={() => setCategory(c.id)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition-colors sm:min-w-0 ${
                  active
                    ? 'border-blue-600 bg-blue-50'
                    : 'border-slate-200 bg-white hover:border-blue-200'
                }`}>
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${c.bg}`}>
                  <AppIcon name={c.icon} size={16} color={c.color} />
                </span>
                <span className="min-w-0">
                  <span
                    className={`block text-xs leading-4 font-bold ${
                      active ? 'text-blue-700' : 'text-slate-800'
                    }`}>
                    {c.label}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {countByCategory(tests, c.id)}
                  </span>
                </span>
              </button>
            );
          })}
        </div>

        {popular ? (
          <>
            <SectionTitle>Recommended Mock Tests</SectionTitle>
            <div className="grid grid-cols-1 gap-3 px-4 md:grid-cols-2">
              <FeaturedTestCard
                kind="popular"
                examName={soleExamName}
                test={popular}
                onStart={openTest}
              />
              {latest ? (
                <FeaturedTestCard
                  kind="latest"
                  label="Latest"
                  examName={soleExamName}
                  test={latest}
                  onStart={openTest}
                />
              ) : null}
            </div>
          </>
        ) : null}

        <div className="mx-4 mt-5 mb-2 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-slate-900">All Mock Tests</h2>
          <div className="-mx-4">
            <CategoryChips
              label="Sort"
              options={SORTS}
              value={sort}
              onChange={setSort}
            />
          </div>
        </div>
        <FilterBar
          className="mx-4 mb-3"
          query={query}
          onQuery={setQuery}
          placeholder="Search mock tests"
          selects={[
            {
              label: 'Status',
              value: attempted,
              onChange: setAttempted,
              options: [
                { id: '', label: 'Any status' },
                { id: 'yes', label: 'Attempted' },
                { id: 'no', label: 'Not attempted' },
              ],
            },
            {
              label: 'Access',
              value: access,
              onChange: setAccess,
              options: [
                { id: '', label: 'Free and Pro' },
                { id: 'free', label: 'Free only' },
                { id: 'pro', label: 'Pro only' },
              ],
            },
          ]}
        />
        {list.length > 0 && matches.length === 0 ? (
          <p className="px-8 pt-4 text-center text-sm text-slate-500">
            No tests match your filters.
          </p>
        ) : list.length === 0 ? (
          <p className="px-8 pt-4 text-center text-sm text-slate-500">
            No tests in this category yet.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 px-4 xl:grid-cols-2">
            {matches.map(t => (
              <li key={t.id} className="min-w-0">
                <MockTestRow
                  examName={soleExamName}
                  test={t}
                  locked={isLocked(t)}
                  onPress={openTest}
                />
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader
        title="Mock Tests"
        subtitle="Practice like the real exam"
        right={
          <Link
            to={PATHS.examSelect}
            aria-label={`Exam: ${examName}. Change`}
            className="ml-2 flex h-11 max-w-44 items-center rounded-xl bg-white px-3 shadow-sm hover:bg-slate-50">
            <AppIcon name="landmark" color="#1e3a8a" size={18} />
            <span className="mx-2 min-w-0 text-sm font-semibold break-words text-slate-900">
              {examName}
            </span>
            <AppIcon name="chevron-down" color="#334155" size={16} />
          </Link>
        }
      />
      {body}
    </div>
  );
}
