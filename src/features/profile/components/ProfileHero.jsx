import AppIcon from '@/components/common/AppIcon';
import { initialsOf } from '../utils/profile';

// Avatar (click the camera badge to change it), name, contact lines and the plan chip.
export default function ProfileHero({
  profile,
  pro,
  onEdit,
  onChangePhoto,
  onPlanPress,
}) {
  const name = profile?.name?.trim() || 'Student';

  return (
    <div className="relative overflow-hidden rounded-b-[28px] bg-white pt-4 pb-12 lg:rounded-[28px]">
      {/* Soft decorative blobs */}
      <div className="absolute -top-12 -right-12 h-48 w-48 rounded-full bg-blue-100" />
      <div className="absolute top-24 -left-16 h-40 w-40 rounded-full bg-sky-100" />
      <div className="absolute top-40 right-10 h-14 w-14 rounded-full bg-amber-100" />

      <div className="relative flex items-center justify-between px-4">
        <h1 className="text-lg font-extrabold text-slate-900">Profile</h1>
        <button
          type="button"
          onClick={onEdit}
          aria-label="Edit profile"
          className="flex items-center rounded-full bg-blue-600 px-3 py-1.5 hover:bg-blue-700">
          <AppIcon name="pencil" size={12} color="#ffffff" />
          <span className="ml-1 text-[11px] font-bold text-white">Edit</span>
        </button>
      </div>

      <div className="relative mt-3 flex flex-col items-center px-4">
        <div className="relative">
          <div className="flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border-2 border-white bg-blue-600 shadow-md">
            {profile?.avatarUrl ? (
              <img
                src={profile.avatarUrl}
                alt="Profile photo"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-2xl font-extrabold text-white">
                {initialsOf(profile?.name)}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onChangePhoto}
            aria-label="Change profile photo"
            className="absolute right-0 bottom-0 flex h-7 w-7 items-center justify-center rounded-full border-2 border-white bg-blue-600 hover:bg-blue-700">
            <AppIcon name="camera" size={13} color="#ffffff" />
          </button>
        </div>

        <p className="mt-2 max-w-full truncate text-xl font-extrabold text-slate-900">
          {name}
        </p>

        <div className="mt-1 flex flex-col items-center">
          {profile?.mobile ? (
            <p className="flex items-center">
              <AppIcon name="phone" size={11} color="#64748b" />
              <span className="ml-1.5 text-xs text-slate-600">
                +91 {profile.mobile}
              </span>
            </p>
          ) : null}
          {profile?.email ? (
            <p className="mt-0.5 flex items-center">
              <AppIcon name="mail" size={11} color="#64748b" />
              <span className="ml-1.5 text-xs text-slate-600">
                {profile.email}
              </span>
            </p>
          ) : null}
        </div>

        <button
          type="button"
          onClick={onPlanPress}
          className={`mt-2 flex items-center rounded-full px-3 py-1 ${
            pro ? 'bg-slate-900' : 'bg-blue-50 hover:bg-blue-100'
          }`}>
          {pro ? <AppIcon name="crown" size={11} color="#fbbf24" /> : null}
          <span
            className={`text-[10px] font-bold uppercase ${
              pro ? 'ml-1.5 text-amber-300' : 'text-blue-700'
            }`}>
            {pro ? 'Pro member' : 'Free plan · Upgrade'}
          </span>
        </button>
      </div>
    </div>
  );
}
