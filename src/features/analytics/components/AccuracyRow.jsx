import ProgressBar from '@/components/common/ProgressBar';

// One subject or topic: name, accuracy %, a bar, and a small detail line.
export default function AccuracyRow({ name, detail, accuracy }) {
  let tint = 'text-red-600';
  if (accuracy >= 80) {
    tint = 'text-green-600';
  } else if (accuracy >= 60) {
    tint = 'text-amber-600';
  }
  return (
    <div className="py-2">
      <div className="flex items-center justify-between">
        <p className="min-w-0 flex-1 truncate text-sm font-semibold text-slate-900">
          {name}
        </p>
        <p className={`ml-2 text-sm font-bold ${tint}`}>{`${accuracy}%`}</p>
      </div>
      <ProgressBar
        percent={accuracy}
        label={`${name} accuracy`}
        className="mt-1.5"
      />
      {detail ? (
        <p className="mt-1 text-[11px] text-slate-400">{detail}</p>
      ) : null}
    </div>
  );
}
