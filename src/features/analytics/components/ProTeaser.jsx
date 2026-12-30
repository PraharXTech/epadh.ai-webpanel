import AppIcon from '@/components/common/AppIcon';

// Locked-feature card for Free students; clicking it opens the paywall.
export default function ProTeaser({ title, text, onUpgrade }) {
  return (
    <button
      type="button"
      onClick={onUpgrade}
      className="flex w-full items-center rounded-2xl bg-white p-4 text-left shadow-sm transition-colors hover:bg-amber-50/40">
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-amber-100">
        <AppIcon name="lock" size={18} color="#d97706" />
      </span>
      <span className="ml-3 min-w-0 flex-1">
        <span className="block text-sm font-bold text-slate-900">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-500">{text}</span>
      </span>
      <span className="ml-2 text-xs font-bold whitespace-nowrap text-blue-600">
        See Pro
      </span>
    </button>
  );
}
