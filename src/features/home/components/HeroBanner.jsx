import AppIcon from '@/components/common/AppIcon';
import banner from '@/assets/images/homebanner.webp';

// The welcome banner. `onStart` resumes the last activity, or opens the syllabus when there
// is none (decided by the page).
export default function HeroBanner({ hero, onStart }) {
  return (
    <section
      aria-label="Welcome"
      className="relative overflow-hidden rounded-3xl bg-sky-100 sm:min-h-56 lg:min-h-60">
      <img
        src={banner}
        alt=""
        width="1600"
        height="533"
        className="block h-40 w-full object-cover object-right sm:absolute sm:inset-0 sm:h-full sm:object-[right_35%]"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 hidden bg-linear-to-r from-sky-50/95 via-sky-50/60 via-35% to-transparent to-55% sm:block"
      />
      <div className="relative flex h-full flex-col justify-between gap-3 p-4 sm:p-5">
        <div className="sm:w-3/5 sm:max-w-md">
          <p className="inline-flex items-center rounded-full bg-white/80 px-3 py-1 text-xs font-medium text-blue-600">
            <AppIcon name="sparkles" color="#2563eb" size={12} />
            <span className="ml-1">{hero.badge}</span>
          </p>
          <p className="mt-2 text-sm sm:text-base leading-6 font-extrabold text-slate-900">
            {hero.title}
            <br />
            with <span className="text-blue-600">{hero.brand}</span>
          </p>
          <p className="mt-1 text-xs leading-5 text-slate-600 sm:text-sm">
            {hero.subtitle}
          </p>
        </div>
        <button
          type="button"
          onClick={onStart}
          className="inline-flex items-center self-start rounded-full bg-blue-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 sm:px-5 sm:py-2.5 sm:text-sm">
          <span className="mr-2">{hero.cta}</span>
          <AppIcon name="arrow-right" color="#ffffff" size={16} />
        </button>
      </div>
    </section>
  );
}
