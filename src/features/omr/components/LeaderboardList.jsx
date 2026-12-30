import AppIcon from '@/components/common/AppIcon';
import { MIN_PARTICIPANTS, formatMarks, initialsOf } from '../utils/omrResult';

const PODIUM = {
  1: {
    bg: 'bg-amber-100',
    ring: 'border-amber-400',
    icon: '#d97706',
    height: 'h-28',
  },
  2: {
    bg: 'bg-slate-100',
    ring: 'border-slate-400',
    icon: '#64748b',
    height: 'h-20',
  },
  3: {
    bg: 'bg-orange-100',
    ring: 'border-orange-400',
    icon: '#c2410c',
    height: 'h-16',
  },
};

const PodiumSpot = ({ entry }) => {
  const style = PODIUM[entry.rank] ?? PODIUM[3];
  return (
    <li className="flex min-w-0 flex-1 flex-col items-center">
      <span
        className={`flex h-12 w-12 items-center justify-center rounded-full border-2 ${style.ring} ${style.bg}`}>
        <span className="text-sm font-extrabold text-slate-800">
          {initialsOf(entry.name)}
        </span>
      </span>
      <span className="mt-1 max-w-full truncate text-xs font-semibold text-slate-900">
        {entry.isYou ? 'You' : entry.name}
      </span>
      <span className="text-xs font-bold text-blue-600">
        {formatMarks(entry.score)}
      </span>
      <span
        className={`mt-1 flex w-full flex-col items-center justify-start rounded-t-xl pt-2 ${style.bg} ${style.height}`}>
        <AppIcon name="trophy" size={18} color={style.icon} />
        <span className="mt-0.5 text-sm font-extrabold text-slate-700">
          {`#${entry.rank}`}
        </span>
      </span>
    </li>
  );
};

const Row = ({ entry }) => (
  <li
    className={`flex items-center rounded-xl px-3 py-2.5 ${
      entry.isYou ? 'bg-blue-50' : ''
    }`}>
    <span className="w-10 text-sm font-bold text-slate-500">{`#${entry.rank}`}</span>
    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-600">
      {initialsOf(entry.name)}
    </span>
    <span className="ml-3 min-w-0 flex-1">
      <span className="block truncate text-sm font-semibold text-slate-900">
        {entry.isYou ? `${entry.name} (You)` : entry.name}
      </span>
      <span className="block text-[11px] text-slate-400">{`${entry.accuracy}% accuracy`}</span>
    </span>
    <span className="text-sm font-extrabold text-slate-900">
      {formatMarks(entry.score)}
    </span>
  </li>
);

// Top scorers for the answer key this sheet was checked against: a podium for the first
// three, the rest as rows, and the student's own place pinned on top (and again below the
// list when they are outside it). Other students are shown by masked name.
export default function LeaderboardList({ leaderboard }) {
  const { entries, me, participants } = leaderboard;

  if (participants < MIN_PARTICIPANTS) {
    return (
      <p className="rounded-2xl bg-white p-4 text-sm text-slate-600 shadow-sm">
        {`The leaderboard opens once ${MIN_PARTICIPANTS} students have taken this test. ${participants} so far.`}
      </p>
    );
  }

  const podium = [entries[1], entries[0], entries[2]].filter(Boolean);
  const rest = entries.slice(3);
  const meListed = entries.some(e => e.isYou);

  // From 1024 px: your place and the podium on the left, the list on the right (the same
  // split as the Result tab).
  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] lg:items-start lg:gap-6">
      <div>
        {me ? (
          <div className="mb-3 flex items-center rounded-2xl bg-blue-600 px-4 py-3">
            <AppIcon name="medal" size={22} color="#fde68a" />
            <div className="ml-3 flex-1">
              <p className="text-sm font-bold text-white">
                {`You are #${me.rank} of ${participants}`}
              </p>
              <p className="text-xs text-blue-100">
                {`${formatMarks(me.score)} marks · ${me.accuracy}% accuracy`}
              </p>
            </div>
          </div>
        ) : null}

        <ol
          aria-label="Top three"
          className="mb-3 flex items-end gap-2 rounded-2xl bg-white px-3 pt-4 shadow-sm">
          {podium.map(entry => (
            <PodiumSpot key={entry.id} entry={entry} />
          ))}
        </ol>
      </div>

      <div>
        <ol
          aria-label="Leaderboard"
          className="rounded-2xl bg-white p-2 shadow-sm">
          {rest.map(entry => (
            <Row key={entry.id} entry={entry} />
          ))}
          {me && !meListed ? (
            <>
              <li
                aria-hidden="true"
                className="py-1 text-center text-xs text-slate-300">
                • • •
              </li>
              <Row entry={me} />
            </>
          ) : null}
        </ol>

        <p className="mt-2 text-[11px] leading-4 text-slate-400">
          Ranking is among epadh.ai&apos;s own participants, not an official
          national rank. Other students appear by first name and initial only.
        </p>
      </div>
    </div>
  );
}
