import AppIcon from '@/components/common/AppIcon';
import ProgressBar from '@/components/common/ProgressBar';

export const GOAL_STEP = 15;

const Step = ({ icon, label, onPress, disabled }) => (
  <button
    type="button"
    onClick={onPress}
    disabled={disabled}
    aria-label={label}
    className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40">
    <AppIcon name={icon} size={16} color="#2563eb" />
  </button>
);

// Today's study minutes against the daily goal, with a stepper to change the goal.
export default function DailyGoalCard({
  minutesToday,
  targetMinutes,
  onChangeTarget,
}) {
  const percent = Math.min(
    100,
    Math.round((minutesToday / targetMinutes) * 100),
  );
  const reached = minutesToday >= targetMinutes;
  return (
    <div className="rounded-2xl bg-white p-3 shadow-sm">
      <div className="flex items-center">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-green-50">
          <AppIcon
            name={reached ? 'trophy' : 'zap'}
            size={18}
            color="#16a34a"
          />
        </span>
        <div className="ml-3 min-w-0 flex-1">
          <p className="text-sm font-bold text-slate-900">Daily study goal</p>
          <p className="text-[11px] text-slate-500">
            {reached
              ? 'Goal reached — great work today!'
              : `${targetMinutes - minutesToday} min to go`}
          </p>
        </div>
        <div className="flex items-center">
          <Step
            icon="minus"
            label="Lower daily goal"
            disabled={targetMinutes <= GOAL_STEP}
            onPress={() => onChangeTarget(targetMinutes - GOAL_STEP)}
          />
          <span
            aria-live="polite"
            className="mx-2 min-w-[44px] text-center text-sm font-extrabold text-slate-900">
            {targetMinutes}m
          </span>
          <Step
            icon="plus"
            label="Raise daily goal"
            disabled={targetMinutes >= 480}
            onPress={() => onChangeTarget(targetMinutes + GOAL_STEP)}
          />
        </div>
      </div>
      <ProgressBar
        percent={percent}
        label="Daily goal progress"
        className="mt-2"
      />
      <p className="mt-1 text-[11px] text-slate-500">
        {minutesToday} of {targetMinutes} minutes studied today
      </p>
    </div>
  );
}
