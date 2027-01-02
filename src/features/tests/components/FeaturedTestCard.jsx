import AppIcon from '@/components/common/AppIcon';

const LOOKS = {
  popular: {
    label: 'Most Popular',
    icon: 'flame',
    color: '#c2410c',
    badge: 'bg-orange-100 text-orange-700',
  },
  latest: {
    label: 'New',
    icon: 'sparkles',
    color: '#1d4ed8',
    badge: 'bg-blue-100 text-blue-700',
  },
};

// A large "start with these" card on the Tests hub. `kind` picks the badge.
export default function FeaturedTestCard({
  kind,
  label,
  examName,
  test,
  onStart,
}) {
  const look = { ...LOOKS[kind], ...(label ? { label } : null) };
  const title = examName ? `${examName} ${test.name}` : test.name;
  const meta = [
    { icon: 'file-text', text: `${test.questions} Questions` },
    { icon: 'clock', text: `${test.minutes} min` },
    { icon: 'trophy', text: `${test.marks} marks` },
  ];
  return (
    <article
      aria-label={`${look.label}: ${title}`}
      className="flex h-full flex-col rounded-2xl border border-blue-100 bg-blue-50 p-3">
      <span
        className={`inline-flex items-center gap-1 self-start rounded-full px-2.5 py-0.5 text-xs font-bold ${look.badge}`}>
        <AppIcon name={look.icon} size={14} color={look.color} />
        {look.label}
      </span>
      <div className="mt-2 flex flex-1 items-start gap-3">
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
          <AppIcon name="file-text" size={20} color="#2563eb" />
        </span>
        <div className="min-w-0 flex-1">
          <h3 className="text-sm font-extrabold break-words text-slate-900">
            {title}
          </h3>
          <p className="text-xs text-slate-500">Complete exam practice</p>
          <ul className="mt-2 flex flex-wrap items-center gap-y-1 text-xs text-slate-600">
            {meta.map(item => (
              <li
                key={item.icon}
                className="mr-3 inline-flex items-center gap-1.5 border-r border-slate-300 pr-3 whitespace-nowrap last:mr-0 last:border-r-0 last:pr-0">
                <AppIcon name={item.icon} size={13} color="#475569" />
                {item.text}
              </li>
            ))}
          </ul>
        </div>
      </div>
      <button
        type="button"
        onClick={() => onStart(test)}
        aria-label={`Start ${title}`}
        className="mt-2.5 flex h-9 w-full items-center justify-center gap-2 rounded-xl bg-blue-600 text-sm font-bold text-white hover:bg-blue-700">
        Start Test
        <AppIcon name="arrow-right" size={15} color="#ffffff" />
      </button>
    </article>
  );
}
