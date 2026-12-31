import AppIcon from '@/components/common/AppIcon';
import banner from '@/assets/images/herobanner.webp';

// The welcome banner. `onStart` resumes the last activity, or opens the syllabus when there
// is none (decided by the page).
export default function HeroBanner({ hero, onStart }) {
  return (
    <section
      aria-label="Welcome"
      className="relative overflow-hidden rounded-3xl bg-sky-100 sm:aspect-[1200/446]">
      <img
        src={banner}
        alt=""
        width="1200"
        height="446"
        className="block h-auto w-full sm:absolute sm:inset-0 sm:h-full sm:object-cover"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-linear-to-r from-sky-50/95 via-sky-50/70 via-55% to-transparent to-80% sm:block"
      />
      <div className="relative flex h-full flex-col justify-between gap-3 p-4 sm:p-5">
        <div className="sm:w-3/5 sm:max-w-md">
          <p className="inline-flex items-center rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-blue-600">
            <AppIcon name="sparkles" color="#2563eb" size={12} />
            <span className="ml-1">{hero.badge}</span>
          </p>
          <p className="mt-2 text-lg leading-9 font-extrabold text-slate-900">
            {hero.title}
            <br />
            with <span className="text-blue-600">{hero.brand}</span>
          </p>
          <p className="mt-1 text-sm leading-5 text-slate-600">
            {hero.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center self-start rounded-full bg-blue-600 px-4 py-2 text-base font-semibold text-white transition-colors hover:bg-blue-700 sm:px-5 sm:py-2.5">
          <span className="mr-2">{hero.cta}</span>
          <AppIcon name="arrow-right" color="#ffffff" size={16} />
        </button>
      </div>
    </section>
  );
}
