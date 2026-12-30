import AppIcon from '@/components/common/AppIcon';

const Stat = ({ icon, color, bg, value, label }) => (
  <div className="flex flex-1 flex-col items-center">
    <span
      className={`flex h-8 w-8 items-center justify-center rounded-full ${bg}`}>
      <AppIcon name={icon} size={15} color={color} />
    </span>
    <span className="mt-1 text-sm font-extrabold text-slate-900">{value}</span>
    <span className="text-[10px] text-slate-500">{label}</span>
  </div>
);

// Four headline numbers, overlapping the bottom edge of the hero.
export default function StatsCard({ streak, tests, accuracy, studyTime }) {
  return (
    <div className="relative mx-4 -mt-8 flex rounded-2xl bg-white px-1 py-3 shadow-md">
      <Stat
        icon="flame"
        color="#f97316"
        bg="bg-orange-50"
        value={streak}
        label="Day streak"
      />
      <Stat
        icon="clipboard-check"
        color="#2563eb"
        bg="bg-blue-50"
        value={tests}
        label="Tests"
      />
      <Stat
        icon="target"
        color="#16a34a"
        bg="bg-green-50"
        value={`${accuracy}%`}
        label="Accuracy"
      />
      <Stat
        icon="clock"
        color="#7c3aed"
        bg="bg-violet-50"
        value={studyTime}
        label="Studied"
      />
    </div>
  );
}
