import AppIcon from '@/components/common/AppIcon';
import { describePaper, paperLabel } from '../utils/pyq';

// One uploaded paper: year + shift as the headline, then language / size, with a lock when it
// is Pro only, a tick once opened and a bookmark to keep it handy. `showExam` adds the exam's
// name above the headline, for a list that mixes several exams.
// The bookmark is a sibling of the row button (a button cannot sit inside a button).
export default function PaperRow({
  paper,
  locked,
  saved,
  viewed,
  showExam = false,
  onPress,
  onToggleSaved,
}) {
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => onPress(paper)}
        aria-label={`Open ${paper.title}`}
        className="flex w-full items-center rounded-2xl bg-white py-2.5 pr-12 pl-2.5 text-left shadow-sm transition-colors hover:bg-slate-50 sm:py-3 sm:pr-14 sm:pl-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-100 sm:h-11 sm:w-11">
          <AppIcon
            name={locked ? 'lock' : 'file-text'}
            size={20}
            color="#7c3aed"
          />
        </span>
        <span className="ml-2.5 min-w-0 flex-1 sm:ml-3">
          {showExam ? (
            <span className="mb-0.5 block text-xs font-bold break-words text-violet-600">
              {paper.examName}
            </span>
          ) : null}
          <span className="flex items-center">
            <span className="shrink text-sm font-bold break-words text-slate-900">
              {paperLabel(paper)}
            </span>
            {paper.premium ? (
              <span className="ml-2 rounded-full bg-amber-100 px-2 py-0.5 text-xs font-extrabold text-amber-700">
                PRO
              </span>
            ) : null}
            {viewed ? (
              <span className="ml-2 inline-flex items-center">
                <AppIcon name="circle-check" size={13} color="#16a34a" />
                <span className="ml-0.5 text-xs font-semibold text-green-700">
                  Viewed
                </span>
              </span>
            ) : null}
          </span>
          <span className="mt-0.5 block text-xs leading-4 text-slate-500">
            {describePaper(paper)}
          </span>
          {paper.answerKeyUrl ? (
            <span className="mt-0.5 block text-xs font-semibold text-blue-600">
              Answer key included
            </span>
          ) : null}
        </span>
      </button>
      <button
        type="button"
        onClick={() => onToggleSaved(paper.id)}
        aria-label={
          saved ? `Remove ${paper.title} from saved` : `Save ${paper.title}`
        }
        aria-pressed={saved}
        className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-2.5 hover:bg-slate-100">
        <AppIcon
          name="bookmark"
          size={20}
          color={saved ? '#2563eb' : '#94a3b8'}
          fill={saved ? '#2563eb' : 'none'}
        />
      </button>
    </div>
  );
}
