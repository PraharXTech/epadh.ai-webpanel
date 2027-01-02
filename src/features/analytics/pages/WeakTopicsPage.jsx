import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import FeatureGate from '@/components/gating/FeatureGate';
import usePaywall from '@/hooks/usePaywall';
import { PATHS } from '@/routes/routePaths';
import AccuracyRow from '../components/AccuracyRow';
import ProTeaser from '../components/ProTeaser';
import usePerformance from '../hooks';
import { MIN_TOPIC_QUESTIONS } from '../utils/performance';

const TREND = {
  up: { icon: 'trending-up', color: '#16a34a', label: 'Improving' },
  down: { icon: 'trending-down', color: '#dc2626', label: 'Slipping' },
  flat: { icon: 'minus', color: '#94a3b8', label: 'Steady' },
};

const Action = ({ to, children }) => (
  <Link
    to={to}
    className="rounded-full bg-sky-50 px-3 py-1.5 text-xs font-bold text-blue-700 hover:bg-sky-100">
    {children}
  </Link>
);

const askPath = topic =>
  `${PATHS.ask}?topicId=${encodeURIComponent(topic.id)}&topicName=${encodeURIComponent(topic.name)}`;

// Weak Topics (Pro, mobile plan.md 5.13): ranked by accuracy, each with a revise / practice /
// ask action, and a "practise more" state until there is enough data. Two columns from 1024 px.
export default function WeakTopicsPage() {
  const { weakTopics } = usePerformance('all');
  const { openPaywall } = usePaywall();

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader title="Weak topics" subtitle="Lowest accuracy first" />
      <div className="px-4">
        <FeatureGate
          feature="weakTopics"
          fallback={
            <ProTeaser
              title="Find the topics that cost you marks"
              text="Weak topic analysis is part of Pro."
              onUpgrade={() => openPaywall('weakTopics')}
            />
          }>
          {weakTopics.length === 0 ? (
            <p className="rounded-2xl bg-white p-4 text-sm text-slate-600 shadow-sm">
              {`Nothing weak so far. Answer at least ${MIN_TOPIC_QUESTIONS} questions in a topic and it is ranked here when your accuracy is under 60%.`}
            </p>
          ) : (
            <ul className="grid grid-cols-1 gap-3 lg:grid-cols-2 2xl:grid-cols-3">
              {weakTopics.map(t => {
                const trend = TREND[t.trend] ?? TREND.flat;
                return (
                  <li key={t.id} className="rounded-2xl bg-white p-4 shadow-sm">
                    <AccuracyRow
                      name={t.name}
                      accuracy={t.accuracy}
                      detail={`${t.subjectName} · ${t.attempted} questions`}
                    />
                    <p className="mt-1 mb-2 flex items-center">
                      <AppIcon
                        name={trend.icon}
                        size={14}
                        color={trend.color}
                      />
                      <span className="ml-1 text-xs text-slate-500">
                        {trend.label}
                      </span>
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <Action to={PATHS.topic(t.id)}>Revise</Action>
                      <Action to={PATHS.practiceSetup(t.id)}>Practice</Action>
                      <Action to={askPath(t)}>Ask epadh.ai</Action>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </FeatureGate>
      </div>
    </div>
  );
}
