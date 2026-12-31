import AppIcon from '@/components/common/AppIcon';
import { styleOf, timeAgo } from '../utils/notifications';

// One notification: tinted icon, title (bold while unread), body, time, unread dot and a
// small remove button. The row opens it; the remove button sits beside it (no button inside
// a button on the web).
export default function NotificationRow({ item, onPress, onDismiss }) {
  const style = styleOf(item.type);
  return (
    <li
      className={`relative flex min-w-0 rounded-2xl shadow-sm ${
        item.read ? 'bg-white' : 'bg-blue-50'
      }`}>
      <button
        type="button"
        onClick={() => onPress(item)}
        aria-label={`${item.read ? '' : 'Unread. '}${item.title}`}
        className="flex min-w-0 flex-1 rounded-2xl p-3 pr-10 text-left hover:bg-slate-50/60">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.bg}`}>
          <AppIcon name={style.icon} size={18} color={style.color} />
        </span>
        <span className="ml-3 min-w-0 flex-1">
          <span className="flex items-center">
            <span
              className={`min-w-0 flex-1 truncate text-sm text-slate-900 ${
                item.read ? 'font-semibold' : 'font-extrabold'
              }`}>
              {item.title}
            </span>
            {!item.read ? (
              <span className="ml-2 h-2 w-2 shrink-0 rounded-full bg-blue-600" />
            ) : null}
          </span>
          <span className="mt-0.5 line-clamp-3 block text-xs leading-4 text-slate-600">
            {item.body}
          </span>
          <span className="mt-1.5 block text-[11px] text-slate-400">
            {timeAgo(item.createdAt)}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => onDismiss(item)}
        aria-label={`Remove ${item.title}`}
        className="absolute right-2 bottom-2 rounded-full p-1.5 hover:bg-slate-200/60">
        <AppIcon name="close" size={14} color="#94a3b8" />
      </button>
    </li>
  );
}
