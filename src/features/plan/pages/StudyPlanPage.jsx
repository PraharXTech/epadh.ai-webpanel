import { useState } from 'react';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ProgressBar from '@/components/common/ProgressBar';
import ScreenHeader from '@/components/common/ScreenHeader';
import Tabs, { TabPanel } from '@/components/ui/Tabs';
import ProTeaser from '@/features/analytics/components/ProTeaser';
import usePaywall from '@/hooks/usePaywall';
import usePlan from '../hooks';
import { TASK_TYPES } from '../utils/planBuilder';
import { taskPath } from '../utils/taskLinks';

const TABS = [
  { id: 'today', label: 'Today' },
  { id: 'week', label: 'This week' },
];

function TaskBody({ task, disabled }) {
  const kind = TASK_TYPES[task.type];
  return (
    <>
      <span
        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${kind.bg}`}>
        <AppIcon name={kind.icon} size={18} color={kind.color} />
      </span>
      <span className="ml-3 min-w-0 flex-1">
        <span
          className={`block text-sm font-bold break-words ${
            task.done ? 'text-slate-400 line-through' : 'text-slate-900'
          }`}>
          {`${kind.label}: ${task.title}`}
        </span>
        <span className="mt-0.5 block text-xs break-words text-slate-500">
          {`${task.minutes} min · ${task.subtitle}`}
        </span>
      </span>
      {task.done ? (
        <AppIcon name="circle-check" size={22} color="#16a34a" />
      ) : disabled ? null : (
        <AppIcon name="chevron-right" size={18} color="#94a3b8" />
      )}
    </>
  );
}

// A task of today links to its page; the days ahead are only a preview (as on mobile).
function TaskRow({ task, disabled }) {
  const className =
    'flex h-full items-center rounded-2xl border border-slate-100 bg-white p-3 shadow-sm sm:p-4';
  if (disabled) {
    return (
      <li className={className}>
        <TaskBody task={task} disabled />
      </li>
    );
  }
  return (
    <li>
      <Link
        to={taskPath(task)}
        className={`${className} transition-shadow hover:shadow-md`}
        aria-label={`${TASK_TYPES[task.type].label}: ${task.title}${
          task.done ? ' (done)' : ''
        }`}>
        <TaskBody task={task} />
      </Link>
    </li>
  );
}

// Study Plan (mobile plan.md 5.14): a basic rule-based plan for Free, the personalised plan
// (weak topics first, this week, regenerate) for Pro. The week is a grid from 1024 px.
export default function StudyPlanPage() {
  const [tab, setTab] = useState('today');
  const { pro, tasks, week, doneCount, minutes, regenerate } = usePlan();
  const { openPaywall } = usePaywall();

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader
        title="Study plan"
        subtitle={pro ? 'Personal planner' : 'Basic daily plan'}
        right={
          pro ? (
            <button
              type="button"
              onClick={regenerate}
              aria-label="Regenerate plan"
              title="Regenerate plan"
              className="rounded-full p-2 hover:bg-blue-50">
              <AppIcon name="repeat" size={20} color="#2563eb" />
            </button>
          ) : null
        }
      />

      <div className="px-4">
        <Tabs
          id="plan"
          label="Plan view"
          variant="pill"
          items={TABS}
          value={tab}
          onChange={setTab}
          className="mb-3"
        />

        <TabPanel tabsId="plan" id="today" value={tab}>
          <div className="mb-3 rounded-2xl bg-blue-600 p-4 shadow-sm">
            <p className="text-base font-extrabold text-white">
              {tasks.length
                ? `${doneCount} of ${tasks.length} done`
                : 'No plan yet'}
            </p>
            <p className="mt-0.5 text-xs text-blue-100">
              {tasks.length
                ? `About ${minutes} minutes today`
                : 'Open a topic in the syllabus to get started.'}
            </p>
            {tasks.length ? (
              <ProgressBar
                percent={Math.round((doneCount / tasks.length) * 100)}
                label="Today's plan progress"
                className="mt-3 bg-blue-400! [&>div]:bg-white!"
              />
            ) : null}
          </div>
          <ul className="flex flex-col gap-2">
            {tasks.map(task => (
              <TaskRow key={task.id} task={task} />
            ))}
          </ul>
          {!pro ? (
            <div className="mt-3">
              <ProTeaser
                title="Plan built around your weak topics"
                text="Pro adds a weekly plan that adapts to how you score."
                onUpgrade={() => openPaywall('studyPlanner')}
              />
            </div>
          ) : null}
        </TabPanel>

        <TabPanel tabsId="plan" id="week" value={tab}>
          {pro ? (
            <div className="grid grid-cols-1 gap-x-4 lg:grid-cols-2 2xl:grid-cols-3">
              {week.map((d, i) => (
                <section key={d.day} className="mb-3">
                  <h2 className="mb-1.5 text-sm font-bold text-slate-700">
                    {i === 0
                      ? 'Today'
                      : d.date.toLocaleDateString('en-US', {
                          weekday: 'long',
                          day: 'numeric',
                          month: 'short',
                        })}
                  </h2>
                  <ul className="flex flex-col gap-2">
                    {(i === 0 ? tasks : d.tasks).map(task => (
                      <TaskRow key={task.id} task={task} disabled={i > 0} />
                    ))}
                  </ul>
                </section>
              ))}
            </div>
          ) : (
            <ProTeaser
              title="Weekly study plan"
              text="See the next 7 days planned for you with Pro."
              onUpgrade={() => openPaywall('studyPlanner')}
            />
          )}
        </TabPanel>
      </div>
    </div>
  );
}
