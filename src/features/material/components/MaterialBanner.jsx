import banner from '@/assets/images/herobanner.webp';

// Decorative banner. Swap the image once a study-material specific one exists.
export default function MaterialBanner() {
  return (
    <div className="mx-4 overflow-hidden rounded-xl bg-sky-100">
      <img
        src={banner}
        alt=""
        className="mx-auto h-auto max-h-56 w-full object-contain"
        width="1200"
        height="446"
      />
    </div>
  );
}
