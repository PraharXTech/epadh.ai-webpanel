import AppIcon from '@/components/common/AppIcon';
import { KIND_META } from '../utils/catalog';

function MetaItem({ icon, text }) {
  return (
    <span className="inline-flex items-center gap-1 whitespace-nowrap">
      <AppIcon name={icon} size={13} color="#64748b" />
      {text}
    </span>
  );
}

// One card of the "All tests" list. The whole card opens it; the pill on the right says what
// will happen ("Start Test", or "Unlock Test" for a locked one).
export default function TestRow({ row, onPress }) {
  const meta = KIND_META[row.kind];
  return (
    <button
      type="button"
      onClick={() => onPress(row)}
      className="flex h-full w-full items-center gap-3 rounded-2xl border border-slate-100 bg-white p-2.5 text-left shadow-sm transition-colors hover:border-blue-200 hover:bg-slate-50">
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg sm:h-11 sm:w-11 ${meta.bg}`}>
        <AppIcon name={meta.icon} size={20} color={meta.color} />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold break-words text-slate-900">
          {row.title}
        </span>
        <span className="block text-xs break-words text-slate-500">
          {row.subtitle}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
          {row.questions ? (
            <MetaItem icon="file-text" text={`${row.questions} Questions`} />
          ) : null}
          {row.minutes ? (
            <MetaItem icon="clock" text={`${row.minutes} min`} />
          ) : null}
          {row.marks ? (
            <MetaItem icon="trophy" text={`${row.marks} marks`} />
          ) : null}
          {row.tag ? (
            <span className="rounded-md bg-slate-100 px-2 py-0.5">
              {row.tag}
            </span>
          ) : null}
        </span>
        {row.attempted && row.accuracy !== null ? (
          <span className="mt-1 block text-xs font-semibold text-blue-600">
            {`Last score: ${row.accuracy}%`}
          </span>
        ) : null}
      </span>
      {row.locked ? (
        <span className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-blue-600 px-2.5 py-1.5 text-xs font-bold whitespace-nowrap text-blue-600">
          <AppIcon name="lock" color="#2563eb" size={15} />
          Unlock Test
        </span>
      ) : (
        <span className="shrink-0 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-bold whitespace-nowrap text-white">
          Start Test
        </span>
      )}
    </button>
  );
}
