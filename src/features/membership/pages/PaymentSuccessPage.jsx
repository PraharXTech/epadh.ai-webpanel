import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Navigate, useNavigate } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import {
  selectCheckout,
  selectPlans,
} from '@/store/selectors/membershipSelectors';
import { formatPrice } from '../utils/price';
import SuccessConfetti from '../components/SuccessConfetti';
import { clearCheckout } from '../store/membershipSlice';

const formatDateTime = iso =>
  new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  });

// A generic "what you get" summary, not the live entitlements matrix: the exact gating is in
// ComparisonTable; this is the four highlights worth celebrating.
const INCLUDED = [
  {
    icon: 'file-text',
    label: 'Full Syllabus',
    hint: 'Complete coverage of the entire exam syllabus',
    bg: 'bg-blue-100',
    color: '#2563eb',
  },
  {
    icon: 'chart-column',
    label: 'Unlimited Mocks',
    hint: 'Practice with no limits to boost your score',
    bg: 'bg-orange-100',
    color: '#ea580c',
  },
  {
    icon: 'bot',
    label: 'AI Tutor',
    hint: 'Instant, personalised study help anytime',
    bg: 'bg-violet-100',
    color: '#7c3aed',
  },
  {
    icon: 'download',
    label: 'Downloads',
    hint: 'Study materials offline, anytime',
    bg: 'bg-emerald-100',
    color: '#16a34a',
  },
];

// The last stop of the payment flow. Entitlements are already unlocked by the time this shows
// (userSlice applies them the moment verification succeeds). The receipt lives in the
// transient checkout state, so a reload goes to Membership, where the plan and the receipt (in
// Payment History) are.
export default function PaymentSuccessPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { receipt } = useSelector(selectCheckout);
  const plan = useSelector(selectPlans).find(p => p.id === receipt?.planId);

  const [leaving, setLeaving] = useState(false);

  const done = () => {
    // `leaving` keeps the page from sending itself to Membership once the receipt is cleared.
    setLeaving(true);
    navigate(PATHS.home, { replace: true });
    dispatch(clearCheckout());
  };

  const downloadInvoice = () => {
    // No PDF generation yet: the receipt itself already lives in Payment History.
    showAlert(
      'Invoice on its way',
      "We'll email your invoice shortly. You can also find every receipt any time in Payment History.",
      null,
      { tone: 'success', icon: 'file-text' },
    );
  };

  if (!receipt) {
    return leaving ? null : <Navigate to={PATHS.membership} replace />;
  }

  const rows = [
    ['Plan', receipt.planName],
    ['Payment Method', receipt.method ?? 'UPI'],
    ['Transaction ID', `#${receipt.transactionId ?? receipt.id}`],
    ['Date & Time', formatDateTime(receipt.paidAt)],
  ];
  const amount = formatPrice(receipt.amount, receipt.currency);

  // A dark celebration header with the receipt card overlapping it. From 768 px the card
  // shows "What's included" and the transaction side by side.
  return (
    <div className="relative min-h-full overflow-hidden bg-blue-50 pb-3 lg:pb-8">
      <div
        aria-hidden="true"
        className="absolute inset-x-0 top-0 h-64 rounded-b-[50%_3rem] bg-[#2563eb]"
      />
      <button
        type="button"
        onClick={done}
        aria-label="Close"
        className="absolute top-3 right-3 z-10 rounded-full bg-white/10 p-2 hover:bg-white/20">
        <AppIcon name="close" size={18} color="#ffffff" />
      </button>

      <div className="relative mx-auto w-full max-w-2xl px-3 pt-3 sm:px-4">
        <div className="flex flex-col items-center px-4 text-center">
          <div className="relative flex h-20 w-28 items-center justify-center">
            <SuccessConfetti />
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/20 shadow-[0_0_40px_8px_rgba(52,211,153,0.35)]">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-500">
                <AppIcon name="check" size={24} color="#ffffff" />
              </span>
            </span>
          </div>
          <h1 className="mt-1 text-base font-extrabold text-white sm:text-lg">
            Thank you for going{' '}
            <span className="underline decoration-blue-300 decoration-4 underline-offset-4">
              Pro!
            </span>
          </h1>
          <p className="mt-1 max-w-sm text-xs leading-[18px] text-blue-50">
            Welcome to Pro! You now have full access to all premium features for
            a richer and more effective learning experience.
          </p>
        </div>

        <div className="mt-3 rounded-2xl bg-white p-3 shadow-xl sm:p-4">
          <section
            aria-label="Plan"
            className="flex items-center rounded-xl border border-slate-100 bg-blue-50/60 p-2.5 [&>span:first-child]:max-[359px]:hidden">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-100">
              <AppIcon name="crown" size={18} color="#d97706" />
            </span>
            <div className="ml-3 min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-x-2">
                <p className="text-sm font-extrabold text-slate-900">
                  {receipt.planName}
                </p>
                <span className="flex items-center rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-bold text-emerald-700">
                  <span
                    aria-hidden="true"
                    className="mr-1 h-1.5 w-1.5 rounded-full bg-emerald-600"
                  />
                  Active
                </span>
              </div>
              {plan?.description ? (
                <p className="mt-0.5 text-xs text-slate-500">
                  {plan.description}
                </p>
              ) : null}
            </div>
            <div className="ml-2 shrink-0 border-l border-slate-200 pl-3 text-right sm:pl-6">
              <p className="text-base font-extrabold text-emerald-600">
                {amount}
              </p>
              {plan ? (
                <p className="text-xs text-slate-500">{`per ${plan.interval}`}</p>
              ) : null}
            </div>
          </section>

          <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-0 md:divide-x md:divide-slate-100">
            <div className="md:pr-4">
              <h2 className="mb-2 text-sm font-bold text-slate-900">
                What&apos;s Included?
              </h2>
              <ul className="grid grid-cols-1 gap-2 min-[360px]:grid-cols-2">
                {INCLUDED.map(item => (
                  <li
                    key={item.label}
                    className="flex flex-col gap-2 rounded-lg border border-slate-100 p-2 shadow-sm sm:flex-row md:flex-col lg:flex-row">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md ${item.bg}`}>
                      <AppIcon name={item.icon} size={14} color={item.color} />
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-bold text-slate-800">
                        {item.label}
                      </span>
                      <span className="mt-0.5 block text-[11px] leading-[14px] text-slate-500">
                        {item.hint}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <section aria-label="Transaction details" className="md:pl-4">
              <h2 className="mb-1 text-sm font-bold text-slate-900">
                Transaction Summary
              </h2>
              <dl>
                {rows.map(([label, value]) => (
                  <div
                    key={label}
                    className="flex items-center justify-between py-1">
                    <dt className="shrink-0 text-xs text-slate-500">{label}</dt>
                    <dd className="ml-3 min-w-0 text-right text-xs font-semibold break-all text-slate-800">
                      {value}
                    </dd>
                  </div>
                ))}
                <div className="mt-1 flex items-center justify-between border-t border-slate-200 pt-2.5">
                  <dt className="text-sm font-bold text-slate-900">
                    Amount Paid
                  </dt>
                  <dd className="text-base font-extrabold text-emerald-600">
                    {amount}
                  </dd>
                </div>
              </dl>
            </section>
          </div>

          <div className="mt-4 flex flex-col-reverse gap-2 sm:flex-row sm:justify-center sm:gap-3">
            <button
              type="button"
              onClick={downloadInvoice}
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 text-xs font-bold text-slate-800 hover:bg-slate-50">
              <AppIcon name="file-text" size={15} color="#1e293b" />
              Download Invoice
            </button>
            <button
              type="button"
              onClick={done}
              className="inline-flex min-h-9 items-center justify-center gap-2 rounded-full bg-[#2563eb] px-6 text-xs font-bold text-white shadow-md hover:bg-blue-700">
              Continue to App
              <AppIcon name="arrow-right" size={14} color="#ffffff" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
