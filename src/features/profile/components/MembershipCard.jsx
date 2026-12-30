import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import { formatTargetDate } from '../utils/profile';

const Usage = ({ label, used, limit }) => {
  const percent = limit ? Math.min(100, (used / limit) * 100) : 0;
  return (
    <span className="mt-2 block">
      <span className="flex justify-between">
        <span className="text-[11px] text-slate-300">{label}</span>
        <span className="text-[11px] font-semibold text-white">
          {used}/{limit} today
        </span>
      </span>
      <span
        role="progressbar"
        aria-label={`${label} used today`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(percent)}
        className="mt-1 block h-1.5 overflow-hidden rounded-full bg-white/20">
        <span
          className="block h-full rounded-full bg-blue-400"
          style={{ width: `${percent}%` }}
        />
      </span>
    </span>
  );
};

// Pro: plan and expiry. Free: today's usage against the daily limits and an upgrade button.
export default function MembershipCard({
  pro,
  validTill,
  expiryDays,
  mcq,
  ai,
  to,
}) {
  const expiring = pro && expiryDays !== null && expiryDays <= 7;
  return (
    <Link
      to={to}
      className="relative block overflow-hidden rounded-2xl bg-slate-900 p-3.5 shadow-md hover:bg-slate-800">
      <span className="absolute -top-8 -right-8 h-32 w-32 rounded-full bg-blue-500/30" />
      <span className="absolute right-16 -bottom-10 h-24 w-24 rounded-full bg-amber-400/20" />

      <span className="relative flex items-center">
        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-amber-400/20">
          <AppIcon name="crown" size={16} color="#fbbf24" />
        </span>
        <span className="ml-3 flex-1">
          <span className="block text-[10px] tracking-wider text-slate-400 uppercase">
            Membership
          </span>
          <span className="block text-base font-extrabold text-white">
            {pro ? 'epadh.ai Pro' : 'Free plan'}
          </span>
        </span>
        <AppIcon name="chevron-right" size={16} color="#94a3b8" />
      </span>

      {pro ? (
        <span className="relative mt-2 block">
          <span className="block text-xs text-slate-300">
            {validTill
              ? `Valid till ${formatTargetDate(validTill.slice(0, 10))}`
              : 'All Pro features are unlocked'}
          </span>
          {expiring ? (
            <span className="mt-1 block text-xs font-semibold text-amber-300">
              {expiryDays <= 0
                ? 'Expired — renew to keep Pro'
                : `Expires in ${expiryDays} day${
                    expiryDays === 1 ? '' : 's'
                  } — click to renew`}
            </span>
          ) : null}
        </span>
      ) : (
        <span className="relative block">
          {mcq.limit != null ? (
            <Usage
              label="Practice questions"
              used={mcq.used}
              limit={mcq.limit}
            />
          ) : null}
          {ai.limit != null ? (
            <Usage label="Ask epadh.ai" used={ai.used} limit={ai.limit} />
          ) : null}
          <span className="mt-3 flex items-center justify-center rounded-full bg-amber-400 py-2 text-xs font-extrabold text-slate-900">
            Upgrade to Pro
          </span>
        </span>
      )}
    </Link>
  );
}
