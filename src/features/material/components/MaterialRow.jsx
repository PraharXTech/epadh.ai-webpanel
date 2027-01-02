import AppIcon from '@/components/common/AppIcon';
import { describeItem } from '../utils/format';
import MaterialTypeIcon from './MaterialTypeIcon';
import SmallProgressRing from './SmallProgressRing';

// Right-hand status, in priority order: watch/read progress, bookmark, saved, download.
function TrailingStatus({ item, bookmarked, downloaded, onDownload }) {
  if (item.progress > 0) {
    return <SmallProgressRing percent={item.progress} />;
  }
  if (bookmarked) {
    return (
      <span role="img" aria-label="Bookmarked">
        <AppIcon name="bookmark" color="#2563eb" size={20} fill="#2563eb" />
      </span>
    );
  }
  if (downloaded) {
    return (
      <button
        type="button"
        onClick={() => onDownload(item)}
        aria-label={`Download ${item.title} again`}
        className="rounded-full p-1 hover:bg-slate-100">
        <span role="img" aria-label="Saved for offline">
          <AppIcon name="circle-check" color="#16a34a" size={20} />
        </span>
      </button>
    );
  }
  return (
    <button
      type="button"
      onClick={() => onDownload(item)}
      aria-label={`Download ${item.title} for offline`}
      className="rounded-full p-1 hover:bg-slate-100">
      <AppIcon name="download" color="#475569" size={20} />
    </button>
  );
}

// One material in a list. The title area opens it; download and the "more" menu are separate
// buttons next to it (a button cannot contain buttons).
export default function MaterialRow({
  item,
  bookmarked,
  downloaded,
  onPress,
  onDownload,
  onMenu,
  showDivider,
}) {
  return (
    <li
      className={`flex items-center px-2.5 py-2 sm:px-3 ${
        showDivider ? 'border-b border-slate-100' : ''
      }`}>
      <button
        type="button"
        onClick={() => onPress?.(item)}
        className="flex min-w-0 flex-1 items-center rounded-lg text-left hover:bg-slate-50">
        <MaterialTypeIcon type={item.type} format={item.format} />
        <span className="ml-2 min-w-0 flex-1 pr-1 sm:ml-2.5 sm:pr-2">
          <span className="block text-xs leading-4 font-semibold sm:text-sm sm:leading-5 break-words text-slate-900">
            {item.title}
          </span>
          <span className="mt-0.5 block text-[11px] leading-4 text-slate-500 sm:text-xs">
            {describeItem(item)}
          </span>
        </span>
      </button>
      <TrailingStatus
        item={item}
        bookmarked={bookmarked}
        downloaded={downloaded}
        onDownload={onDownload}
      />
      <button
        type="button"
        onClick={() => onMenu(item)}
        aria-label={`More options for ${item.title}`}
        className="ml-0.5 rounded-full p-1 hover:bg-slate-100 sm:ml-2">
        <AppIcon name="more-vertical" color="#334155" size={20} />
      </button>
    </li>
  );
}
