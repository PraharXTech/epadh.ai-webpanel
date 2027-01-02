import { formatMarks } from '../utils/omrResult';

const Tile = ({ label, value, tint }) => (
  <div className="rounded-2xl bg-white px-4 py-3 shadow-sm">
    <p className={`text-base font-extrabold ${tint}`}>{value}</p>
    <p className="mt-0.5 text-xs text-slate-500">{label}</p>
  </div>
);

// Counts behind the score. The negative-marks line only appears when marks were lost.
export default function ResultStats({ result }) {
  return (
    <div className="mt-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <Tile label="Correct" value={result.correct} tint="text-green-600" />
        <Tile label="Wrong" value={result.wrong} tint="text-red-600" />
        <Tile
          label="Left blank"
          value={result.unattempted}
          tint="text-slate-500"
        />
        <Tile
          label="Accuracy"
          value={`${result.accuracy}%`}
          tint="text-blue-600"
        />
      </div>
      {result.negativeMarks > 0 ? (
        <p className="mt-2 text-xs text-slate-500">
          {`Includes −${formatMarks(result.negativeMarks)} marks for wrong answers (${
            result.marking.wrong
          } each).`}
        </p>
      ) : null}
    </div>
  );
}
