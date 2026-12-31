import AppIcon from '@/components/common/AppIcon';

// Locked-feature card for Free students; clicking it opens the paywall. When the card is too
// narrow for one line, the "See Pro" button moves below the text and takes the full width.
export default function ProTeaser({ title, text, onUpgrade }) {
  return (
    <button
      type="button"
      onClick={onUpgrade}
      className="group flex w-full flex-wrap items-center gap-3 rounded-2xl border border-amber-200 bg-linear-to-r from-amber-50 to-white p-4 text-left shadow-sm transition-shadow hover:shadow-md">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100">
        <AppIcon name="lock" size={18} color="#d97706" />
      </span>
      <span className="min-w-0 flex-[999_1_10rem]">
        <span className="block text-sm font-bold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
      </span>
      <span className="flex flex-[1_0_auto] items-center justify-center gap-1.5 rounded-full bg-amber-500 px-5 py-2.5 text-sm font-bold whitespace-nowrap text-white shadow-sm transition-colors group-hover:bg-amber-600">
        <AppIcon name="crown" size={14} color="#ffffff" />
        See Pro
        <AppIcon name="arrow-right" size={14} color="#ffffff" />
      </span>
    </button>
  );
}
