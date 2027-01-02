import { useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenLoader from '@/components/common/ScreenLoader';
import ErrorState from '@/components/feedback/ErrorState';
import BottomSheet from '@/features/material/components/BottomSheet';
import SelectorPill from '@/features/material/components/SelectorPill';
import { fetchMockTests } from '@/features/mock/services/mockService';
import useSyllabus from '@/features/syllabus/hooks/useSyllabus';
import usePaywall from '@/hooks/usePaywall';
import { PATHS } from '@/routes/routePaths';
import {
  selectSelectedExamLabel,
  selectSoleExamName,
} from '@/store/selectors/examSelectors';
import {
  selectMockHistory,
  selectMockSession,
} from '@/store/selectors/mockSelectors';
import {
  selectPracticeHistory,
  selectPracticeSession,
} from '@/store/selectors/practiceSelectors';
import CategoryChips from '../components/CategoryChips';
import FeaturedTestCard from '../components/FeaturedTestCard';
import TestRow from '../components/TestRow';
import TestsStatsRow from '../components/TestsStatsRow';
import {
  CATEGORIES,
  SORTS,
  STATUS_FILTERS,
  buildCatalog,
  computeCatalogStats,
  filterCatalog,
  pickRecommended,
  sortCatalog,
} from '../utils/catalog';

// The Tests hub: every way to test yourself in one place. Mock papers (the Mock Tests feature),
// topic-wise practice (our own engine) and chapter / subject-wide tests built from the
// syllabus. See features/tests/utils/catalog.js for how the sources are combined.
// Web changes: the list is two columns on wide screens; the sort and filter options open in a
// sheet that is a centred dialog from 640 px up.
export default function TestsPage() {
  const navigate = useNavigate();
  const { tree, status, error, refresh, hasData } = useSyllabus();
  const { openPaywall } = usePaywall();
  const session = useSelector(selectPracticeSession);
  const history = useSelector(selectPracticeHistory);
  const mockSession = useSelector(selectMockSession);
  const mockHistory = useSelector(selectMockHistory);

  const examName = useSelector(selectSelectedExamLabel);
  const soleExamName = useSelector(selectSoleExamName); // for titles; null with several exams

  const [mockTests, setMockTests] = useState(null);
  const [mockFailed, setMockFailed] = useState(false);
  const [round, setRound] = useState(0); // bumped by Retry to load the mock tests again
  useEffect(() => {
    let cancelled = false;
    fetchMockTests().then(
      tests => {
        if (!cancelled) {
          setMockTests(tests);
        }
      },
      () => {
        if (!cancelled) {
          setMockFailed(true);
        }
      },
    );
    return () => {
      cancelled = true;
    };
  }, [round]);

  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('default');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sheet, setSheet] = useState(null); // 'sort' | 'filter' | null

  const catalog = useMemo(
    () =>
      hasData && mockTests
        ? buildCatalog({
            tree,
            mockTests,
            history,
            mockHistory,
            examName: soleExamName,
          })
        : [],
    [hasData, mockTests, tree, history, mockHistory, soleExamName],
  );
  const stats = useMemo(() => computeCatalogStats(catalog), [catalog]);
  const { popular, latest } = useMemo(
    () => pickRecommended(mockTests ?? []),
    [mockTests],
  );
  const visible = useMemo(
    () =>
      sortCatalog(
        filterCatalog(catalog, { category, query, status: statusFilter }),
        sort,
      ),
    [catalog, category, query, statusFilter, sort],
  );

  const startMockTest = test => navigate(PATHS.mockInstructions(test.id));
  const openRow = row => {
    if (row.locked) {
      openPaywall('fullSyllabus');
    } else if (row.kind === 'mock' || row.kind === 'subject') {
      navigate(PATHS.mockInstructions(row.mockId));
    } else {
      navigate(PATHS.practiceSetup(row.topicId));
    }
  };

  const loading = !hasData || mockTests === null;

  let body;
  if (loading && (status === 'failed' || mockFailed)) {
    body = (
      <ErrorState
        message={error ?? 'Could not load the tests.'}
        retryLabel="Retry"
        onRetry={() => {
          if (mockFailed) {
            setMockFailed(false);
            setRound(n => n + 1);
          }
          if (status === 'failed') {
            refresh();
          }
        }}
      />
    );
  } else if (loading) {
    body = <ScreenLoader />;
  } else {
    body = (
      <>
        <TestsStatsRow stats={stats} />

        <div className="mx-4 mt-4 flex gap-2 sm:gap-4">
          <div className="flex h-10 min-w-0 flex-1 items-center rounded-xl border border-slate-200 bg-white px-3 shadow-sm focus-within:border-blue-500 sm:px-4">
            <AppIcon name="search" size={17} color="#64748b" />
            <input
              type="search"
              value={query}
              onChange={event => setQuery(event.target.value)}
              placeholder="Search tests or topics…"
              aria-label="Search tests"
              className="ml-3 min-w-0 flex-1 bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
            />
          </div>
          <div className="hidden w-56 shrink-0 md:block">
            <SelectorPill
              icon="landmark"
              label={examName}
              onPress={() => navigate(PATHS.examSelect)}
              className="h-10 border border-slate-200"
            />
          </div>
          <button
            type="button"
            onClick={() => setSheet('filter')}
            aria-label="Filter tests"
            className={`flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl border bg-white px-3 text-sm font-semibold shadow-sm hover:bg-slate-50 sm:px-4 ${
              statusFilter === 'all'
                ? 'border-slate-200 text-slate-800'
                : 'border-blue-600 text-blue-600'
            }`}>
            <AppIcon
              name="sliders-horizontal"
              size={18}
              color={statusFilter === 'all' ? '#334155' : '#2563eb'}
            />
            <span className="hidden sm:inline">Filters</span>
          </button>
        </div>

        <div className="mt-4">
          <CategoryChips
            label="Test type"
            options={CATEGORIES}
            value={category}
            onChange={setCategory}
          />
        </div>

        {session ? (
          <Link
            to={PATHS.practiceSession}
            className="mx-4 mt-3 flex items-center rounded-2xl bg-blue-600 px-4 py-3 hover:bg-blue-700">
            <AppIcon name="clipboard-check" size={20} color="#ffffff" />
            <span className="ml-3 flex-1 text-sm font-semibold text-white">
              Resume your test in progress
            </span>
            <AppIcon name="chevron-right" size={18} color="#ffffff" />
          </Link>
        ) : null}

        {mockSession ? (
          <Link
            to={PATHS.mockSession}
            className="mx-4 mt-3 flex items-center rounded-2xl bg-blue-600 px-4 py-3 hover:bg-blue-700">
            <AppIcon name="file-text" size={20} color="#ffffff" />
            <span className="ml-3 flex-1 text-sm font-semibold text-white">
              Resume your mock test: {mockSession.testName}
            </span>
            <AppIcon name="chevron-right" size={18} color="#ffffff" />
          </Link>
        ) : null}

        {popular ? (
          <>
            <div className="mx-4 mt-4 mb-2 flex items-end justify-between gap-3">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  Start with these tests
                </h2>
                <p className="text-xs text-slate-500">
                  Handpicked for your preparation
                </p>
              </div>
              <Link
                to={PATHS.mocks}
                className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 hover:text-blue-700">
                View all
                <AppIcon name="arrow-right" size={16} color="#2563eb" />
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-3 px-4 md:grid-cols-2">
              <FeaturedTestCard
                kind="popular"
                examName={soleExamName}
                test={popular}
                onStart={startMockTest}
              />
              {latest ? (
                <FeaturedTestCard
                  kind="latest"
                  examName={soleExamName}
                  test={latest}
                  onStart={startMockTest}
                />
              ) : null}
            </div>
          </>
        ) : null}

        <Link
          to={PATHS.pyq}
          aria-label="Previous year papers"
          className="mx-4 mt-4 flex items-center rounded-2xl border border-slate-100 bg-white px-3 py-2.5 shadow-sm hover:bg-slate-50">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-violet-100">
            <AppIcon name="file-text" size={18} color="#7c3aed" />
          </span>
          <span className="ml-4 min-w-0 flex-1">
            <span className="block text-sm font-bold text-slate-900">
              Previous Year Papers
            </span>
            <span className="block text-xs text-slate-500">
              Year-wise papers with answer keys
            </span>
          </span>
          <span className="ml-2 inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600">
            <span className="hidden sm:inline">Explore papers</span>
            <AppIcon name="arrow-right" size={16} color="#2563eb" />
          </span>
        </Link>

        <div className="mx-4 mt-4 mb-2 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-baseline gap-x-3">
            <h2 className="text-sm font-bold text-slate-900">All tests</h2>
            <p className="text-xs text-slate-500">
              {`${visible.length} test${visible.length === 1 ? '' : 's'} available`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => setSheet('sort')}
            aria-label="Sort tests"
            className="flex h-9 items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-800 shadow-sm hover:bg-slate-50">
            <span>Sort: {SORTS.find(s => s.id === sort).label}</span>
            <AppIcon name="chevron-down" size={16} color="#334155" />
          </button>
        </div>
        {visible.length === 0 ? (
          <p className="px-4 pt-6 text-center text-sm text-slate-500">
            No tests match these filters.
          </p>
        ) : (
          <ul className="grid grid-cols-1 gap-3 px-4 xl:grid-cols-2">
            {visible.map(row => (
              <li key={row.id}>
                <TestRow row={row} onPress={openRow} />
              </li>
            ))}
          </ul>
        )}
      </>
    );
  }

  const isSort = sheet === 'sort';
  const sheetOptions = isSort ? SORTS : STATUS_FILTERS;
  const sheetValue = isSort ? sort : statusFilter;
  const sheetSelect = isSort ? setSort : setStatusFilter;

  return (
    <div className="app-page pb-3 lg:pb-8">
      <div className="flex items-start justify-between gap-3 px-4 pt-2 pb-1">
        <div className="min-w-0 flex-1">
          <h1 className="text-base font-extrabold text-slate-900">Tests</h1>
          <p className="text-xs text-slate-500">
            Practice smarter. Get exam-ready.
          </p>
        </div>
        <div className="max-w-[55%] shrink-0">
          <SelectorPill
            icon="landmark"
            label={examName}
            onPress={() => navigate(PATHS.examSelect)}
            className="bg-blue-50 hover:bg-blue-100"
          />
        </div>
      </div>
      {body}

      <BottomSheet
        visible={sheet !== null}
        title={isSort ? 'Sort tests' : 'Filter tests'}
        onClose={() => setSheet(null)}>
        <ul>
          {sheetOptions.map(option => (
            <li key={option.id}>
              <button
                type="button"
                aria-current={option.id === sheetValue ? 'true' : undefined}
                onClick={() => {
                  sheetSelect(option.id);
                  setSheet(null);
                }}
                className="flex w-full items-center justify-between rounded-lg px-1 py-3 hover:bg-slate-50">
                <span
                  className={`text-sm ${
                    option.id === sheetValue
                      ? 'font-bold text-blue-600'
                      : 'text-slate-700'
                  }`}>
                  {option.label}
                </span>
                {option.id === sheetValue ? (
                  <AppIcon name="check" size={18} color="#2563eb" />
                ) : null}
              </button>
            </li>
          ))}
        </ul>
      </BottomSheet>
    </div>
  );
}
