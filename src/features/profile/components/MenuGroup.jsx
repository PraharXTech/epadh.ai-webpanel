import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';

const rowClass = (index, danger) =>
  `flex min-h-14 w-full items-center px-3 py-2 text-left hover:bg-slate-50 ${
    index > 0 ? 'border-t border-slate-100' : ''
  } ${danger ? 'hover:bg-red-50' : ''}`;

const Body = ({ item }) => (
  <>
    <span
      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
        item.danger ? 'bg-red-50' : 'bg-blue-50'
      }`}>
      <AppIcon
        name={item.icon}
        size={16}
        color={item.danger ? '#dc2626' : '#2563eb'}
      />
    </span>
    <span className="ml-3 min-w-0 flex-1">
      <span
        className={`block text-sm font-semibold ${
          item.danger ? 'text-red-600' : 'text-slate-900'
        }`}>
        {item.label}
      </span>
      {item.hint ? (
        <span className="block text-xs text-slate-500">{item.hint}</span>
      ) : null}
    </span>
  </>
);

// A titled card of rows. Each item: { id, icon, label, hint?, to } for a link,
// { id, icon, label, hint?, onPress } for an action, or { id, icon, label, hint?, value,
// onToggle } for a switch. `danger: true` paints a row red.
export default function MenuGroup({ title, items }) {
  return (
    <section className="flex flex-col">
      <h2 className="mb-1.5 ml-1 text-xs font-bold tracking-wider text-slate-500 uppercase">
        {title}
      </h2>
      <ul className="flex-1 overflow-hidden rounded-2xl bg-white shadow-sm">
        {items.map((item, index) => {
          if (typeof item.onToggle === 'function') {
            return (
              <li key={item.id}>
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(item.value)}
                  onClick={() => item.onToggle(!item.value)}
                  className={rowClass(index, item.danger)}>
                  <Body item={item} />
                  <span
                    aria-hidden="true"
                    className={`relative h-6 w-10 rounded-full transition-colors ${
                      item.value ? 'bg-blue-600' : 'bg-slate-300'
                    }`}>
                    <span
                      className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${
                        item.value ? 'left-[18px]' : 'left-0.5'
                      }`}
                    />
                  </span>
                </button>
              </li>
            );
          }
          const chevron = (
            <AppIcon name="chevron-right" size={16} color="#94a3b8" />
          );
          return (
            <li key={item.id}>
              {item.to ? (
                <Link to={item.to} className={rowClass(index, item.danger)}>
                  <Body item={item} />
                  {chevron}
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={item.onPress}
                  className={rowClass(index, item.danger)}>
                  <Body item={item} />
                  {chevron}
                </button>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
