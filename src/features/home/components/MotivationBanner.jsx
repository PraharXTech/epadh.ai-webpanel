import AppIcon from '@/components/common/AppIcon';

export default function MotivationBanner({ message }) {
  return (
    <aside className="flex items-center rounded-2xl bg-green-100 px-3 py-2 sm:px-4 sm:py-3">
      <span className="mr-2 shrink-0 sm:mr-3" aria-hidden="true">
        <AppIcon name="trophy" color="#15803d" size={18} />
      </span>
      <p className="text-xs leading-4 font-semibold text-green-800 sm:text-sm">
        {message}
      </p>
    </aside>
  );
}
