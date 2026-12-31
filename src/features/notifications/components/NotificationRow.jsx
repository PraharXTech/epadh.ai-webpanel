import AppIcon from '@/components/common/AppIcon';
import { styleOf, timeAgo } from '../utils/notifications';

// One notification: tinted icon, title (bold while unread), body, time, unread dot and a
// small remove button. The row opens it; the remove button sits beside it (no button inside
// a button on the web).
export default function NotificationRow({ item, onPress, onDismiss }) {
  const style = styleOf(item.type);
  return (
    <li
      className={`relative flex min-w-0 rounded-2xl border shadow-sm transition-shadow hover:shadow-md ${
        item.read ? 'border-slate-100 bg-white' : 'border-blue-200 bg-blue-50'
      }`}>
      <button
        type="button"
        onClick={() => onPress(item)}
        aria-label={`${item.read ? '' : 'Unread. '}${item.title}`}
        className="flex min-w-0 flex-1 items-start rounded-2xl p-3 pr-12 text-left sm:p-4 sm:pr-14">
        <span
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${style.bg}`}>
          <AppIcon name={style.icon} size={18} color={style.color} />
        </span>
        <span className="ml-3 min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span
              className={`min-w-0 text-sm break-words text-slate-900 ${
                item.read ? 'font-semibold' : 'font-extrabold'
              }`}>
              {item.title}
            </span>
            {!item.read ? (
              <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
            ) : null}
          </span>
          <span className="mt-0.5 block text-xs leading-4 break-words text-slate-600">
            {item.body}
          </span>
          <span className="mt-1.5 block text-xs text-slate-400">
            {timeAgo(item.createdAt)}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => onDismiss(item)}
        aria-label={`Remove ${item.title}`}
        className="absolute top-2 right-2 rounded-full p-2 hover:bg-slate-200/60 sm:top-3 sm:right-3">
        <AppIcon name="close" size={14} color="#94a3b8" />
      </button>
    </li>
  );
}
