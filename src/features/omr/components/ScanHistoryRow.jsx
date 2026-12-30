import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import { PATHS } from '@/routes/routePaths';
import { MIN_PARTICIPANTS, formatMarks, toneOf } from '../utils/omrResult';

const dateOf = value =>
  new Date(value).toLocaleDateString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

// One past scan: test, date, score out of the maximum, accuracy and rank. The row is a link
// to the result; the remove button sits beside it (no button inside a link on the web).
export default function ScanHistoryRow({ scan, onRemove }) {
  const percent = scan.maxScore
    ? Math.max(0, Math.round((scan.score / scan.maxScore) * 100))
    : 0;
  const ranked = scan.rank && scan.participants >= MIN_PARTICIPANTS;

  return (
    <li className="rounded-2xl bg-white shadow-sm">
      <Link
        to={PATHS.omrResult(scan.scanId)}
        aria-label={`Open result of ${scan.testName}`}
        className="flex items-center rounded-t-2xl p-3 hover:bg-slate-50">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50">
          <AppIcon name="scan" size={22} color="#2563eb" />
        </span>
        <span className="ml-3 min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-slate-900">
            {scan.testName}
          </span>
          <span className="mt-0.5 block text-[11px] text-slate-400">
            {dateOf(scan.scannedAt)}
          </span>
        </span>
        <span className="flex flex-col items-end">
          <span className="text-base font-extrabold text-slate-900">
            {`${formatMarks(scan.score)}/${formatMarks(scan.maxScore)}`}
          </span>
          <span className={`text-xs font-semibold ${toneOf(percent).text}`}>
            {`${percent}%`}
          </span>
        </span>
        <AppIcon name="chevron-right" size={18} color="#94a3b8" />
      </Link>

      <div className="mx-3 flex items-center border-t border-slate-100 py-2.5">
        <span className="text-[11px] text-green-600">{`${scan.correct} correct`}</span>
        <span className="ml-3 text-[11px] text-red-600">{`${scan.wrong} wrong`}</span>
        <span className="ml-3 text-[11px] text-slate-500">
          {`${scan.unattempted} blank`}
        </span>
        <span className="flex-1" />
        {ranked ? (
          <span className="text-[11px] font-semibold text-violet-600">
            {`Rank ${scan.rank} of ${scan.participants}`}
          </span>
        ) : null}
        {onRemove ? (
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${scan.testName} from history`}
            className="ml-2 rounded-full p-1.5 hover:bg-slate-100">
            <AppIcon name="trash" size={14} color="#94a3b8" />
          </button>
        ) : null}
      </div>
    </li>
  );
}
