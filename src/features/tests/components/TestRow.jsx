import AppIcon from '@/components/common/AppIcon';
import { KIND_META } from '../utils/catalog';

function MetaItem({ icon, text }) {
  return (
    <span className="mr-2 inline-flex items-center whitespace-nowrap sm:mr-3">
      <AppIcon name={icon} size={12} color="#64748b" />
      <span className="ml-1 text-xs text-slate-500">{text}</span>
    </span>
  );
}

// One row of the "All Tests" list: mock / subject / practice tests get a "Start Test"
// pill, a chapter test a lighter "Practice" badge. The whole row opens it either way; a
// locked chapter shows a lock instead.
export default function TestRow({ row, onPress }) {
  const meta = KIND_META[row.kind];
  return (
    <button
      type="button"
      onClick={() => onPress(row)}
      className="flex h-full w-full items-center rounded-2xl bg-white p-2.5 text-left shadow-sm transition-colors hover:bg-slate-50 sm:p-3">
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-12 sm:w-12 ${meta.bg}`}>
        <AppIcon name={meta.icon} size={20} color={meta.color} />
      </span>
      <span className="ml-2.5 min-w-0 flex-1 sm:ml-3">
        <span className="block text-sm leading-4 font-bold break-words text-slate-900">
          {row.title}
        </span>
        <span className="mt-0.5 block text-xs break-words text-slate-500">
          {row.subtitle}
        </span>
        <span className="mt-1 flex flex-wrap items-center">
          {row.questions ? (
            <MetaItem icon="file-text" text={`${row.questions} Qs`} />
          ) : null}
          {row.minutes ? (
            <MetaItem icon="clock" text={`${row.minutes} Mins`} />
          ) : null}
          <span className="text-xs text-slate-500">{row.tag}</span>
        </span>
        {row.attempted && row.accuracy !== null ? (
          <span className="mt-1 block text-xs font-semibold text-blue-600">
            {`Last score: ${row.accuracy}%`}
          </span>
        ) : null}
      </span>
      <span className="ml-2 flex shrink-0 flex-col items-end gap-1.5">
        {row.locked ? (
          <>
            <AppIcon name="lock" color="#b45309" size={18} />
            <span className="sr-only">Pro only</span>
          </>
        ) : meta.cta === 'button' ? (
          <span className="rounded-full bg-amber-500 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white shadow-sm sm:px-3.5">
            Start Test
          </span>
        ) : (
          <span
            className={`rounded-full px-2.5 py-1 text-xs font-semibold ${meta.tagBg} ${meta.tagText}`}>
            Practice
          </span>
        )}
        <AppIcon
          name="chevron-right"
          size={16}
          color="#94a3b8"
          className="hidden sm:block"
        />
      </span>
    </button>
  );
}
