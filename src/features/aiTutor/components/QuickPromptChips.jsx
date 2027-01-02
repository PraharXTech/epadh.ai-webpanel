import AppIcon from '@/components/common/AppIcon';
import { QUICK_PROMPTS } from '../utils/quickPrompts';

const ICONS = {
  simpler: 'sparkles',
  questions: 'clipboard-list',
  quiz: 'clipboard-check',
  keypoints: 'target',
};

// Canned follow-up prompts (plan.md section 11): small chips under the last AI message, and
// larger cards (`cards`) on the empty state.
export default function QuickPromptChips({ onPress, disabled, cards = false }) {
  return (
    <ul
      aria-label="Quick questions"
      className={
        cards
          ? 'grid grid-cols-2 gap-2 sm:gap-3'
          : 'flex flex-wrap gap-2 px-4 pb-1'
      }>
      {QUICK_PROMPTS.map(prompt => (
        <li key={prompt.id} className={cards ? 'flex' : 'shrink-0'}>
          <button
            type="button"
            disabled={disabled}
            onClick={() => onPress(prompt)}
            className={`border text-xs font-semibold ${
              cards
                ? 'flex w-full flex-col items-start gap-2 rounded-2xl border-slate-200 bg-white p-3 text-left text-slate-700 shadow-sm sm:flex-row sm:items-center sm:gap-2.5'
                : 'rounded-full border-blue-100 bg-white px-3.5 py-2 text-blue-700'
            } ${
              disabled ? 'opacity-40' : 'hover:border-blue-300 hover:bg-blue-50'
            }`}>
            {cards ? (
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                <AppIcon name={ICONS[prompt.id]} size={16} color="#2563eb" />
              </span>
            ) : null}
            <span className="min-w-0">{prompt.text}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
