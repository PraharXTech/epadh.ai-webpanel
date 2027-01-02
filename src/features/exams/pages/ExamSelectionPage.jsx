import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import useGoBack from '@/hooks/useGoBack';
import AppIcon from '@/components/common/AppIcon';
import BrandLogo from '@/components/common/BrandLogo';
import ScreenLoader from '@/components/common/ScreenLoader';
import ErrorState from '@/components/feedback/ErrorState';
import TextField from '@/components/forms/TextField';
import Button from '@/components/ui/Button';
import { confirmLogout } from '@/features/auth/utils/confirmLogout';
import { chooseExam } from '@/features/user/store/userSlice';
import {
  selectExams,
  selectExamsError,
  selectExamsStatus,
} from '@/store/selectors/examSelectors';
import {
  selectExamStatus,
  selectSelectedExamIds,
  selectUserError,
} from '@/store/selectors/userSelectors';
import ExamCard from '../components/ExamCard';
import { loadExams } from '../store/examSlice';

// First run (`/onboarding/exam`): the only page until at least one exam is picked, with a
// way to log out in case the wrong account was used.
// Later (`/exams/select`, from Profile or the sidebar): "Your exams", with a back button.
// A student can prepare for any number of exams; the order they pick them in is kept, and
// the first one is their primary exam.
export default function ExamSelectionPage({ changing = false }) {
  const dispatch = useDispatch();
  const goBack = useGoBack();
  const exams = useSelector(selectExams);
  const examsStatus = useSelector(selectExamsStatus);
  const examsError = useSelector(selectExamsError);
  const currentIds = useSelector(selectSelectedExamIds);
  const saveStatus = useSelector(selectExamStatus);
  const saveError = useSelector(selectUserError);

  const [query, setQuery] = useState('');
  const [selectedIds, setSelectedIds] = useState(currentIds);

  const saving = saveStatus === 'loading';
  const canContinue = selectedIds.length > 0;

  useEffect(() => {
    dispatch(loadExams());
  }, [dispatch]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return q ? exams.filter(e => e.name.toLowerCase().includes(q)) : exams;
  }, [exams, query]);

  const toggle = exam =>
    setSelectedIds(ids =>
      ids.includes(exam.id)
        ? ids.filter(id => id !== exam.id)
        : [...ids, exam.id],
    );

  const handleContinue = async () => {
    const result = await dispatch(chooseExam({ examIds: selectedIds }));
    // First run: the route guard sends the student Home by itself once an exam is set.
    if (chooseExam.fulfilled.match(result) && changing) {
      goBack();
    }
  };

  const buttonLabel = changing ? 'Save changes' : 'Continue';
  const firstLoad = examsStatus === 'loading' && exams.length === 0;
  const failed = examsStatus === 'failed' && exams.length === 0;
  const count = selectedIds.length;
  // in the order they were picked: the first one is the primary exam
  const chosen = selectedIds
    .map(id => exams.find(e => e.id === id))
    .filter(Boolean);

  // Search and list on the left, "Your selection" on the right. Below 1024 px the selection
  // panel shrinks to the button, stuck to the bottom (above the tab bar inside the app).
  return (
    <div
      className={`flex flex-col bg-white ${changing ? 'min-h-full' : 'min-h-dvh'}`}>
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-4 sm:px-6 lg:px-8">
        <div className="mb-3 flex items-center justify-between">
          {changing ? (
            <button
              type="button"
              onClick={() => goBack()}
              aria-label="Back"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 hover:bg-slate-50">
              <AppIcon name="arrow-left" color="#0f172a" size={18} />
            </button>
          ) : (
            <>
              <BrandLogo size={26} />
              <button
                type="button"
                onClick={() => confirmLogout(dispatch)}
                className="text-sm font-semibold text-slate-600 hover:text-slate-900">
                Log out
              </button>
            </>
          )}
        </div>
        <h1 className="text-xl font-extrabold text-slate-900 sm:text-2xl">
          {changing ? 'Your exams' : 'Choose your exams'}
        </h1>
        <p className="mt-1 mb-4 text-xs text-slate-500 sm:text-sm">
          Select the exams you&apos;re preparing for. We&apos;ll personalise
          your learning.
        </p>

        <div className="flex flex-1 flex-col lg:grid lg:flex-none lg:grid-cols-[minmax(0,1fr)_19rem] lg:items-start lg:gap-5 lg:pb-8">
          <div className="min-w-0 flex-1">
            <TextField
              label="Search exams"
              hideLabel
              icon="search"
              placeholder="Search exams"
              value={query}
              onChange={event => setQuery(event.target.value)}
              className="[&_label+div]:h-11 [&_label+div]:rounded-xl [&_label+div]:px-4"
            />

            {firstLoad ? (
              <ScreenLoader />
            ) : failed ? (
              <ErrorState
                message={examsError}
                retryLabel="Retry"
                onRetry={() => dispatch(loadExams())}
              />
            ) : (
              <ul className="mt-3 flex flex-col gap-2.5 pb-4 lg:pb-0">
                {filtered.map(exam => (
                  <li key={exam.id}>
                    <ExamCard
                      exam={exam}
                      selected={selectedIds.includes(exam.id)}
                      onPress={toggle}
                    />
                  </li>
                ))}
                {filtered.length === 0 ? (
                  <li className="mt-2 text-center text-sm text-slate-500">
                    No exams match &quot;{query}&quot;.
                  </li>
                ) : null}
              </ul>
            )}
          </div>

          <aside
            aria-label="Your selection"
            className={`sticky -mx-4 border-t border-slate-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:top-20 lg:bottom-auto lg:mx-0 lg:rounded-xl lg:border lg:p-4 lg:shadow-sm ${
              changing ? 'bottom-14' : 'bottom-0'
            }`}>
            <h2 className="hidden border-l-2 border-blue-600 pl-2 text-sm font-extrabold text-slate-900 lg:block">
              Your selection
            </h2>
            <div aria-live="polite" className="hidden lg:block">
              <p className="mt-3 text-4xl font-extrabold text-blue-600">
                {String(count).padStart(2, '0')}
              </p>
              <p className="text-xs text-slate-500">
                {count === 1 ? 'exam' : 'exams'} selected
              </p>
            </div>
            {chosen.length ? (
              <ul className="mt-3 hidden flex-wrap gap-2 border-t border-slate-100 pt-3 lg:flex">
                {chosen.map(exam => (
                  <li
                    key={exam.id}
                    className="flex items-center gap-1.5 rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-slate-800">
                    <AppIcon name={exam.icon} size={14} color="#2563eb" />
                    {exam.name}
                  </li>
                ))}
              </ul>
            ) : null}
            <p className="mt-3 hidden border-t border-slate-100 pt-3 text-xs leading-[18px] text-slate-500 lg:block">
              Your syllabus and practice will match your selected exams.
            </p>
            {saveError ? (
              <p role="alert" className="mb-2 text-sm text-red-500 lg:mt-2">
                {saveError}
              </p>
            ) : null}
            <Button
              fullWidth
              className="rounded-lg! lg:mt-3"
              loading={saving}
              disabled={!canContinue}
              onClick={handleContinue}>
              {canContinue ? buttonLabel : 'Select at least one exam'}
              {canContinue ? (
                <AppIcon name="arrow-right" color="currentColor" size={18} />
              ) : null}
            </Button>
            <p className="mt-2 text-center text-[11px] text-slate-400">
              {count > 0 ? (
                <span className="lg:hidden">
                  {count} {count === 1 ? 'exam' : 'exams'} selected ·{' '}
                </span>
              ) : null}
              You can change your selection anytime.
            </p>
          </aside>
        </div>
      </div>
    </div>
  );
}
