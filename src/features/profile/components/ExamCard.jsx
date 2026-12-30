import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import { formatTargetDate } from '../utils/profile';

const countdown = days => {
  if (days === 0) {
    return { big: 'Today', small: 'is your exam day', tone: 'text-red-600' };
  }
  if (days < 0) {
    return {
      big: 'Done',
      small: 'exam date has passed',
      tone: 'text-slate-500',
    };
  }
  return {
    big: String(days),
    small: days === 1 ? 'day to go' : 'days to go',
    tone: days <= 30 ? 'text-orange-600' : 'text-blue-600',
  };
};

// The exams the student is preparing for, with a countdown to the target date.
export default function ExamCard({
  examName,
  targetDate,
  daysLeft,
  changeExamTo,
  setDateTo,
}) {
  const count = daysLeft === null ? null : countdown(daysLeft);
  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm">
      <div className="flex items-center">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50">
          <AppIcon name="graduation-cap" size={18} color="#2563eb" />
        </span>
        <div className="ml-2.5 min-w-0 flex-1">
          <p className="text-[11px] text-slate-500">Preparing for</p>
          <p className="line-clamp-2 text-sm font-bold text-slate-900">
            {examName}
          </p>
        </div>
        <Link
          to={changeExamTo}
          aria-label="Manage exams"
          className="rounded-full bg-blue-50 px-3 py-1 text-[11px] font-bold text-blue-700 hover:bg-blue-100">
          Manage
        </Link>
      </div>

      <Link
        to={setDateTo}
        className="mt-2 flex items-center rounded-xl bg-slate-50 px-3 py-2 hover:bg-slate-100">
        <AppIcon name="calendar" size={16} color="#475569" />
        {count ? (
          <>
            <span className="ml-2.5 flex-1">
              <span className="block text-[11px] text-slate-500">
                Exam date
              </span>
              <span className="block text-sm font-semibold text-slate-900">
                {formatTargetDate(targetDate)}
              </span>
            </span>
            <span className="flex flex-col items-end">
              <span className={`text-base font-extrabold ${count.tone}`}>
                {count.big}
              </span>
              <span className="text-[10px] text-slate-500">{count.small}</span>
            </span>
          </>
        ) : (
          <>
            <span className="ml-2.5 flex-1 text-sm font-semibold text-slate-700">
              Set your exam date
            </span>
            <AppIcon name="chevron-right" size={16} color="#94a3b8" />
          </>
        )}
      </Link>
    </div>
  );
}
