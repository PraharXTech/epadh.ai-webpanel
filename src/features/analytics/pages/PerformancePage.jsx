import { useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import ScreenHeader from '@/components/common/ScreenHeader';
import FeatureGate from '@/components/gating/FeatureGate';
import Chip from '@/components/ui/Chip';
import usePaywall from '@/hooks/usePaywall';
import { PATHS } from '@/routes/routePaths';
import { selectSyllabusProgress } from '@/store/selectors/syllabusSelectors';
import AccuracyRow from '../components/AccuracyRow';
import ProTeaser from '../components/ProTeaser';
import StatTile from '../components/StatTile';
import usePerformance from '../hooks';
import { RANGES } from '../utils/performance';

const Heading = ({ children }) => (
  <h2 className="mt-5 mb-2 text-sm font-bold text-slate-700">{children}</h2>
);

// Performance (mobile plan.md 5.16): summary numbers for everyone; the subject-wise and
// strong-topic breakdowns are Pro. From 1024 px the tiles sit three to a row and the two
// Pro lists side by side.
export default function PerformancePage() {
  const [range, setRange] = useState('30d');
  const perf = usePerformance(range);
  const syllabus = useSelector(selectSyllabusProgress);
  const { openPaywall } = usePaywall();
  const maxMinutes = Math.max(30, ...perf.activity.map(a => a.minutes));
  const hours = Math.round((perf.studySeconds / 3600) * 10) / 10;

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader title="Performance" />
      <div className="px-4">
        <div
          role="group"
          aria-label="Time range"
          className="mb-3 flex flex-wrap gap-2">
          {RANGES.map(r => (
            <Chip
              key={r.id}
              selected={r.id === range}
              onClick={() => setRange(r.id)}>
              {r.label}
            </Chip>
          ))}
        </div>

        {perf.tests === 0 ? (
          <p className="mb-3 rounded-2xl border border-slate-200 bg-white p-4 text-sm text-slate-600 shadow-sm">
            No tests in this period yet. Take a practice test or a mock and your
            numbers will show here.
          </p>
        ) : null}

        <div className="grid grid-cols-2 gap-2 lg:grid-cols-3 xl:grid-cols-6">
          <StatTile label="Tests taken" value={perf.tests} />
          <StatTile label="Questions answered" value={perf.attempted} />
          <StatTile
            label="Accuracy"
            value={`${perf.accuracy}%`}
            tint="text-green-600"
          />
          <StatTile
            label="Average score"
            value={`${perf.avgScore}%`}
            tint="text-blue-600"
          />
          <StatTile label="Syllabus done" value={`${syllabus.percent}%`} />
          <StatTile label="Study time" value={`${hours} h`} />
        </div>

        <Heading>Study activity, last 7 days</Heading>
        <div
          role="img"
          aria-label={`Study minutes per day: ${perf.activity
            .map(a => `${a.label} ${a.minutes}`)
            .join(', ')}`}
          className="flex items-end rounded-2xl border border-slate-200 bg-white px-3 pt-4 pb-3 shadow-sm">
          {perf.activity.map(a => (
            <div key={a.day} className="flex flex-1 flex-col items-center">
              <span className="mb-1 h-4 text-xs text-slate-400">
                {a.minutes ? `${a.minutes}m` : ''}
              </span>
              <div className="flex h-24 w-4 flex-col justify-end rounded-full bg-slate-100 sm:w-6">
                <div
                  data-bar
                  className="w-full rounded-full bg-blue-600"
                  style={{ height: `${(a.minutes / maxMinutes) * 100}%` }}
                />
              </div>
              <span className="mt-1 text-xs text-slate-500">{a.label}</span>
            </div>
          ))}
        </div>

        <FeatureGate
          feature="weakTopics"
          fallback={
            <div className="mt-4">
              <ProTeaser
                title="Subject and topic breakdown"
                text="See your strong and weak subjects and topics with Pro."
                onUpgrade={() => openPaywall('weakTopics')}
              />
            </div>
          }>
          <div className="grid grid-cols-1 gap-x-4 lg:grid-cols-2">
            <section>
              <Heading>Subjects</Heading>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                {perf.subjects.length === 0 ? (
                  <p className="py-3 text-sm text-slate-500">
                    Nothing to rank yet.
                  </p>
                ) : (
                  perf.subjects.map(s => (
                    <AccuracyRow
                      key={s.name}
                      name={s.name}
                      accuracy={s.accuracy}
                      detail={`${s.attempted} questions`}
                    />
                  ))
                )}
              </div>
            </section>

            <section>
              <Heading>Strong topics</Heading>
              <div className="rounded-2xl border border-slate-200 bg-white px-4 py-2 shadow-sm">
                {perf.strongTopics.length === 0 ? (
                  <p className="py-3 text-sm text-slate-500">
                    Keep practising: topics at 80% or more show here.
                  </p>
                ) : (
                  perf.strongTopics
                    .slice(0, 5)
                    .map(t => (
                      <AccuracyRow
                        key={t.id}
                        name={t.name}
                        accuracy={t.accuracy}
                        detail={t.subjectName}
                      />
                    ))
                )}
              </div>
            </section>
          </div>

          <Link
            to={PATHS.weakTopics}
            className="mt-4 flex items-center justify-center rounded-xl bg-red-50 py-3 text-sm font-bold text-red-600 hover:bg-red-100">
            {`See weak topics${
              perf.weakTopics.length ? ` (${perf.weakTopics.length})` : ''
            }`}
          </Link>
        </FeatureGate>
      </div>
    </div>
  );
}
