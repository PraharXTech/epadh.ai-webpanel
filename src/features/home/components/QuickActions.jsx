import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';

// The tiles under the banner. `toFor(action)` gives each tile's address.
export default function QuickActions({ actions, toFor }) {
  return (
    <nav aria-label="Quick actions">
      <ul className="grid grid-cols-4 gap-2">
        {actions.map(a => (
          <li key={a.id}>
            <Link
              to={toFor(a)}
              style={{ borderColor: `${a.color}40` }}
              className={`flex min-h-20 flex-col items-center justify-center rounded-2xl border px-1 py-2 transition-opacity hover:opacity-80 sm:min-h-24 ${a.bg}`}>
              <span className="mb-1.5 sm:mb-2">
                <AppIcon name={a.icon} color={a.color} size={22} />
              </span>
              <span className="flex min-h-6 items-center text-center text-xs leading-4 font-semibold text-slate-800 sm:min-h-0">
                {a.label}
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
