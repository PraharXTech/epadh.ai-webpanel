import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import { PATHS } from '@/routes/routePaths';

// Available / Attempted / insights strip, worked out from the student's own data (no
// invented numbers). On phones the insights block drops to its own line, button full width.
export default function TestsStatsRow({ stats }) {
  const tiles = [
    {
      id: 'available',
      icon: 'file-text',
      color: '#2563eb',
      value: stats.available,
      label: 'Available tests',
    },
    {
      id: 'attempted',
      icon: 'circle-check',
      color: '#16a34a',
      value: stats.attempted,
      label: 'Tests attempted',
    },
  ];
  return (
    <section
      aria-label="Your test stats"
      className="mx-4 mt-3 flex flex-wrap items-center rounded-2xl border border-slate-100 bg-white py-2 shadow-sm">
      {tiles.map((tile, i) => (
        <div
          key={tile.id}
          className={`flex flex-1 items-center justify-center gap-3 px-3 lg:flex-none lg:basis-1/4 ${
            i > 0 ? 'border-l border-slate-200' : ''
          }`}>
          <AppIcon name={tile.icon} size={22} color={tile.color} />
          <p className="flex flex-col">
            <span className="text-base leading-5 font-extrabold text-slate-900">
              {tile.value}
            </span>
            <span className="text-xs text-slate-500">{tile.label}</span>
          </p>
        </div>
      ))}
      <div className="mt-3 flex basis-full flex-wrap items-center gap-x-3 gap-y-3 border-t border-slate-100 px-4 pt-3 lg:mt-0 lg:flex-1 lg:basis-0 lg:border-t-0 lg:border-l lg:border-slate-200 lg:px-6 lg:pt-0">
        <AppIcon name="chart-column" size={20} color="#2563eb" />
        <p className="min-w-0 flex-1 text-xs font-bold text-slate-900">
          {stats.averageScore === null
            ? 'Take your first test to unlock insights'
            : `Your average score is ${stats.averageScore}%`}
        </p>
        <Link
          to={PATHS.performance}
          className="inline-flex h-8 w-full items-center justify-center gap-1 rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white hover:bg-blue-700 sm:w-auto">
          View progress
          <AppIcon name="arrow-right" size={14} color="#ffffff" />
        </Link>
      </div>
    </section>
  );
}
