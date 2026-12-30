import AppIcon from '@/components/common/AppIcon';
import Ring from '@/components/charts/Ring';
import { MIN_PARTICIPANTS, formatMarks } from '../utils/omrResult';

const Chip = ({ icon, label, value }) => (
  <div className="flex min-w-0 flex-1 items-center rounded-xl bg-white/15 px-3 py-2">
    <AppIcon name={icon} size={16} color="#fde68a" />
    <div className="ml-2 min-w-0 flex-1">
      <p className="truncate text-sm font-bold text-white">{value}</p>
      <p className="text-[10px] text-blue-100">{label}</p>
    </div>
  </div>
);

// The headline of the result: score out of the maximum in a ring, with rank and percentile
// underneath. A negative score draws an empty ring, not a backwards one.
export default function ScoreHero({ result }) {
  const fraction = Math.min(1, Math.max(0, result.score / result.maxScore));
  const ranked = result.participants >= MIN_PARTICIPANTS;

  return (
    <div className="rounded-3xl bg-blue-600 px-4 pt-5 pb-4">
      <div className="flex flex-col items-center">
        <Ring
          percent={fraction * 100}
          size={132}
          stroke={12}
          color="#fde68a"
          track="rgba(255,255,255,0.22)"
          label="Score">
          <div className="flex flex-col items-center">
            <span className="text-3xl font-extrabold text-white">
              {formatMarks(result.score)}
            </span>
            <span className="text-xs text-blue-100">
              {`out of ${formatMarks(result.maxScore)}`}
            </span>
          </div>
        </Ring>
        <p className="mt-3 text-center text-base font-bold text-white">
          {result.testName}
        </p>
        <p className="mt-0.5 text-center text-xs text-blue-100">
          {`Checked against answer key ${result.answerKey.id}`}
        </p>
      </div>

      <div className="mt-4 flex gap-2">
        {ranked ? (
          <>
            <Chip
              icon="trophy"
              label="Your rank"
              value={`#${result.rank} / ${result.participants}`}
            />
            <Chip
              icon="medal"
              label="Percentile"
              value={`${result.percentile}%`}
            />
          </>
        ) : (
          <Chip
            icon="medal"
            label="Rank"
            value={`Shown after ${MIN_PARTICIPANTS} students`}
          />
        )}
      </div>
    </div>
  );
}
