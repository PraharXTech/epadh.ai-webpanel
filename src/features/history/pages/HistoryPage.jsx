import { useMemo, useState } from 'react';
import { shallowEqual, useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import EmptyState from '@/components/feedback/EmptyState';
import Button from '@/components/ui/Button';
import Chip from '@/components/ui/Chip';
import Tabs from '@/components/ui/Tabs';
import { openSavedResult as openMockResult } from '@/features/mock/store/mockSlice';
import { openSavedResult as openPracticeResult } from '@/features/practice/store/practiceSlice';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import { selectOmrHistory } from '@/store/selectors/omrSelectors';
import {
  selectMockHistory,
  selectMockSavedIds,
} from '@/store/selectors/mockSelectors';
import {
  selectPracticeHistory,
  selectPracticeSavedIds,
} from '@/store/selectors/practiceSelectors';
import {
  DATE_FILTERS,
  PAGE_SIZE,
  TABS,
  buildHistoryRows,
  practiceSubjects,
} from '../utils/history';

const dateOf = ts =>
  new Date(ts).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// History (mobile plan.md 5.17): every finished practice test, mock and OMR scan, newest
// first, with a date filter, a subject filter for practice, paging and a click to reopen the
// result. Mobile loaded the next page on scroll; the web shows a "Show more" button, which a
// keyboard can reach.
export default function HistoryPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const practice = useSelector(selectPracticeHistory);
  const mock = useSelector(selectMockHistory);
  const omr = useSelector(selectOmrHistory);
  const practiceSaved = useSelector(selectPracticeSavedIds, shallowEqual);
  const mockSaved = useSelector(selectMockSavedIds, shallowEqual);

  const [tab, setTab] = useState('all');
  const [dateId, setDateId] = useState('all');
  const [subject, setSubject] = useState(null);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const subjects = useMemo(() => practiceSubjects(practice), [practice]);
  const rows = useMemo(
    () =>
      buildHistoryRows({
        tab,
        practice,
        mock,
        omr,
        days: DATE_FILTERS.find(f => f.id === dateId).days,
        subject: tab === 'practice' ? subject : null,
      }),
    [tab, practice, mock, omr, dateId, subject],
  );

  const reset = fn => value => {
    fn(value);
    setVisible(PAGE_SIZE);
  };

  // OMR results are re-fetched by scan id, so they are always openable.
  const isSaved = row => {
    if (row.kind === 'omr') {
      return true;
    }
    return (row.kind === 'practice' ? practiceSaved : mockSaved).includes(
      row.id,
    );
  };

  const open = row => {
    if (!isSaved(row)) {
      showAlert(
        'Details not kept',
        'The full review is kept only for your latest tests. The score and accuracy stay here.',
        null,
        { icon: 'clock' },
      );
      return;
    }
    if (row.kind === 'omr') {
      navigate(PATHS.omrResult(row.id));
    } else if (row.kind === 'practice') {
      dispatch(openPracticeResult(row.id));
      navigate(PATHS.practiceResult);
    } else {
      dispatch(openMockResult(row.id));
      navigate(PATHS.mockResult);
    }
  };

  return (
    <div className="app-page pb-8">
      <ScreenHeader title="History" />
      <div className="px-4">
        <Tabs
          id="history"
          label="Test type"
          variant="pill"
          items={TABS}
          value={tab}
          onChange={id => reset(setTab)(id)}
          className="mb-3 max-w-lg [&>button]:min-w-0 [&>button]:px-1 [&>button]:text-center [&>button]:text-xs [&>button]:leading-4 sm:[&>button]:px-3 sm:[&>button]:text-sm"
        />

        <div className="mb-3">
          <div role="group" aria-label="Date" className="flex flex-wrap gap-2">
            {DATE_FILTERS.map(f => (
              <Chip
                key={f.id}
                selected={f.id === dateId}
                onClick={() => reset(setDateId)(f.id)}>
                {f.label}
              </Chip>
            ))}
          </div>
          {tab === 'practice' && subjects.length > 1 ? (
            <div
              role="group"
              aria-label="Subject"
              className="mt-2 flex [scrollbar-width:none] gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:overflow-visible [&>button]:shrink-0">
              <Chip
                selected={subject === null}
                onClick={() => reset(setSubject)(null)}>
                All subjects
              </Chip>
              {subjects.map(s => (
                <Chip
                  key={s}
                  selected={subject === s}
                  onClick={() => reset(setSubject)(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          ) : null}
        </div>

        {rows.length === 0 ? (
          <EmptyState
            icon={tab === 'omr' ? 'camera' : 'clock'}
            title="Nothing here yet"
            message={
              tab === 'omr'
                ? 'No OMR scans yet. Scan a sheet and it is listed here.'
                : 'Nothing here yet. Finished tests show up in this list.'
            }
          />
        ) : (
          <>
            <ul className="grid grid-cols-1 gap-2 lg:grid-cols-2">
              {rows.slice(0, visible).map(item => (
                <li key={`${item.kind}-${item.id}`} className="min-w-0">
                  <button
                    type="button"
                    onClick={() => open(item)}
                    className="flex h-full w-full items-center rounded-2xl bg-white p-3 text-left shadow-sm hover:bg-slate-50">
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-bold break-words text-slate-900">
                        {item.title}
                      </span>
                      <span className="mt-0.5 block text-xs break-words text-slate-500">
                        {item.subtitle}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-400">
                        {dateOf(item.finishedAt)}
                      </span>
                    </span>
                    <span className="ml-2 flex shrink-0 flex-col items-end">
                      <span className="text-sm font-extrabold whitespace-nowrap text-slate-900 sm:text-base">
                        {item.scoreText}
                      </span>
                      <span className="text-xs text-slate-500">{`${item.accuracy}%`}</span>
                    </span>
                    {isSaved(item) ? (
                      <AppIcon
                        name="chevron-right"
                        size={18}
                        color="#94a3b8"
                        className="shrink-0"
                      />
                    ) : (
                      <span className="w-[18px] shrink-0" />
                    )}
                  </button>
                </li>
              ))}
            </ul>
            {rows.length > visible ? (
              <div className="mt-4 flex justify-center">
                <Button
                  variant="outline"
                  onClick={() => setVisible(v => v + PAGE_SIZE)}>
                  {`Show more (${rows.length - visible} left)`}
                </Button>
              </div>
            ) : null}
          </>
        )}
      </div>
    </div>
  );
}
