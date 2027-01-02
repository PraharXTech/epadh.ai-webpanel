import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import ScreenLoader from '@/components/common/ScreenLoader';
import DateField from '@/components/forms/DateField';
import Modal from '@/components/ui/Modal';
import { SUPPORT } from '@/config/brand';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import {
  selectPaymentHistory,
  selectPaymentHistoryStatus,
} from '@/store/selectors/membershipSelectors';
import { selectProfile } from '@/store/selectors/userSelectors';
import { dayKey } from '@/utils/date';
import { downloadInvoice, exportHistory } from '../services/invoice';
import { loadPaymentHistory } from '../store/membershipSlice';
import { formatPrice } from '../utils/price';

const formatDate = iso =>
  new Date(iso).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
const formatDateTime = iso =>
  new Date(iso).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });

// Plan | date & time | status | amount | invoice | details, from 768 px.
const COLUMNS =
  'md:grid md:grid-cols-[minmax(0,1.5fr)_minmax(0,1.4fr)_minmax(0,1.1fr)_4.5rem_5rem_2rem] md:items-center md:gap-3';

function Stat({ icon, label, value, note }) {
  return (
    <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3 sm:p-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
        <AppIcon name={icon} size={18} color="#2563eb" />
      </span>
      <div className="min-w-0">
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-lg font-extrabold break-words text-slate-900">
          {value}
        </p>
        {note ? <p className="text-xs text-slate-500">{note}</p> : null}
      </div>
    </div>
  );
}

function Row({ item, onInvoice }) {
  const [open, setOpen] = useState(false);
  const yearly = /year/i.test(item.planName);
  return (
    <li className="border-b border-slate-100 last:border-b-0">
      <div
        className={`flex flex-wrap items-center gap-x-3 gap-y-2 px-3 py-3 sm:px-4 ${COLUMNS}`}>
        <div className="flex min-w-0 flex-1 items-center gap-3">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-50">
            <AppIcon
              name={yearly ? 'crown' : 'file-text'}
              size={17}
              color="#2563eb"
            />
          </span>
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900">{item.planName}</p>
            <p className="text-xs text-slate-500">Membership purchase</p>
          </div>
        </div>
        <p className="order-3 w-full text-xs text-slate-600 md:order-none md:w-auto">
          {formatDateTime(item.paidAt)}
        </p>
        <span className="order-4 inline-flex items-center gap-1 justify-self-start rounded-full bg-green-50 px-2.5 py-1 text-xs font-bold text-green-700 md:order-none">
          <AppIcon name="circle-check" size={13} color="#15803d" />
          Successful
        </span>
        <p className="text-sm font-extrabold text-slate-900 md:text-right">
          {formatPrice(item.amount, item.currency)}
        </p>
        <button
          type="button"
          onClick={() => onInvoice(item)}
          aria-label={`Download invoice for ${item.id}`}
          className="order-5 ml-auto flex items-center gap-1.5 rounded-full px-2 py-1 text-xs font-bold text-blue-600 hover:bg-blue-50 md:order-none md:ml-0">
          <AppIcon name="download" size={15} color="#2563eb" />
          Invoice
        </button>
        <button
          type="button"
          onClick={() => setOpen(v => !v)}
          aria-expanded={open}
          aria-label="Payment details"
          className="order-6 rounded-full p-1.5 hover:bg-slate-100 md:order-none">
          <AppIcon
            name={open ? 'chevron-down' : 'chevron-right'}
            size={16}
            color="#475569"
          />
        </button>
      </div>
      {open ? (
        <p className="bg-slate-50 px-4 py-2 text-xs break-all text-slate-500">
          Receipt ID: {item.id}
        </p>
      ) : null}
    </li>
  );
}

// A receipt list. This device's own completed payments show up right away;
// `loadPaymentHistory` brings in anything paid from another device (de-duplicated by id).
// Only completed payments are kept, so every receipt here is a successful one.
export default function PaymentHistoryPage() {
  const dispatch = useDispatch();
  const history = useSelector(selectPaymentHistory);
  const status = useSelector(selectPaymentHistoryStatus);
  const profile = useSelector(selectProfile);
  const [query, setQuery] = useState('');
  const [plan, setPlan] = useState('');
  const [date, setDate] = useState('');
  const [planOpen, setPlanOpen] = useState(false);
  const [tab, setTab] = useState('all');

  useEffect(() => {
    dispatch(loadPaymentHistory());
  }, [dispatch]);

  const plans = [...new Set(history.map(i => i.planName))];
  const needle = query.trim().toLowerCase();
  const matches = history.filter(
    i =>
      (!plan || i.planName === plan) &&
      (!date || dayKey(new Date(i.paidAt)) === date) &&
      (!needle || `${i.planName} ${i.id}`.toLowerCase().includes(needle)),
  );
  // A receipt with no status is a completed payment.
  const successful = matches.filter(i => (i.status ?? 'success') === 'success');
  const shown = tab === 'successful' ? successful : matches;
  const filtered = Boolean(plan || date || needle);
  const clearFilters = () => {
    setQuery('');
    setPlan('');
    setDate('');
  };
  const total = history.reduce((sum, i) => sum + Number(i.amount), 0);
  const latest = [...history].sort(
    (a, b) => new Date(b.paidAt) - new Date(a.paidAt),
  )[0];

  const invoice = async item => {
    try {
      await downloadInvoice(item, {
        name: profile?.name,
        phone: profile?.mobile ? `+91 ${profile.mobile}` : '',
      });
    } catch (error) {
      console.warn('Could not create the invoice', error);
      showAlert('Could not download', 'Please try again in a moment.', null, {
        tone: 'warning',
      });
    }
  };

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader
        title="Payment history"
        subtitle="View your payments and download your invoices."
        right={
          history.length ? (
            <button
              type="button"
              onClick={() => exportHistory(history)}
              className="flex items-center gap-2 rounded-xl border border-blue-300 bg-white px-3 py-2 text-xs font-bold text-blue-600 hover:bg-blue-50">
              <AppIcon name="download" size={15} color="#2563eb" />
              Export history
            </button>
          ) : null
        }
      />

      <div className="px-4">
        {history.length === 0 ? (
          status === 'loading' ? (
            <ScreenLoader />
          ) : (
            <div className="flex flex-col items-center rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
              <AppIcon name="credit-card" size={28} color="#94a3b8" />
              <p className="mt-3 max-w-xs text-sm text-slate-500">
                {status === 'failed'
                  ? 'Could not load your payments. Pull up this page again in a moment.'
                  : 'No payments yet. Once you go Pro, receipts show up here.'}
              </p>
              <Link
                to={PATHS.membership}
                className="mt-4 rounded-full bg-blue-600 px-4 py-2 text-xs font-bold text-white hover:bg-blue-700">
                View plans
              </Link>
            </div>
          )
        ) : (
          <>
            <div className="mb-3 grid gap-3 sm:grid-cols-3">
              <Stat
                icon="credit-card"
                label="Total paid"
                value={formatPrice(total, latest.currency)}
              />
              <Stat
                icon="circle-check"
                label="Successful payments"
                value={history.length}
              />
              <Stat
                icon="calendar"
                label="Latest payment"
                value={formatPrice(latest.amount, latest.currency)}
                note={formatDate(latest.paidAt)}
              />
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
              <div className="flex flex-wrap items-center gap-2 p-3">
                <label className="flex h-10 min-w-40 flex-1 items-center gap-2 rounded-xl border border-slate-200 px-3 focus-within:border-blue-400 md:max-w-56">
                  <AppIcon name="search" size={15} color="#64748b" />
                  <span className="sr-only">Search payments</span>
                  <input
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search payments"
                    className="min-w-0 flex-1 text-xs outline-none"
                  />
                </label>
                <button
                  type="button"
                  aria-haspopup="dialog"
                  onClick={() => setPlanOpen(true)}
                  className="flex h-10 items-center justify-between gap-3 rounded-xl border border-slate-200 px-3 text-xs text-slate-700 hover:bg-slate-50">
                  {plan || 'All plans'}
                  <AppIcon name="chevron-down" size={14} color="#64748b" />
                </button>
                <div className="w-44">
                  <DateField
                    compact
                    label="Payment date"
                    placeholder="Any date"
                    value={date}
                    onChange={setDate}
                  />
                </div>
                {filtered ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-blue-600 hover:bg-blue-50">
                    <AppIcon name="close" size={14} color="#2563eb" />
                    Clear filters
                  </button>
                ) : null}
                <p className="hidden items-center gap-1.5 text-xs text-slate-500 xl:ml-auto xl:flex">
                  <AppIcon name="info" size={14} color="#64748b" />
                  Download an invoice for any successful payment.
                </p>
              </div>

              <div
                role="group"
                aria-label="Show"
                className="flex gap-5 border-b border-slate-200 px-4">
                {[
                  ['all', 'All payments', matches.length],
                  ['successful', 'Successful', successful.length],
                ].map(([id, label, count]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={tab === id}
                    onClick={() => setTab(id)}
                    className={`-mb-px flex items-center gap-2 border-b-2 py-2 text-xs font-bold ${
                      tab === id
                        ? 'border-blue-600 text-blue-600'
                        : 'border-transparent text-slate-500'
                    }`}>
                    {label}
                    <span className="rounded-full bg-blue-50 px-2 py-0.5 text-blue-600">
                      {count}
                    </span>
                  </button>
                ))}
              </div>

              <div
                aria-hidden="true"
                className={`hidden bg-slate-50 px-4 py-2 text-[11px] font-bold tracking-wide text-slate-500 uppercase ${COLUMNS}`}>
                <span>Plan</span>
                <span>Date &amp; time</span>
                <span>Status</span>
                <span className="text-right">Amount</span>
                <span>Invoice</span>
              </div>

              {shown.length ? (
                <ul>
                  {shown.map(item => (
                    <Row key={item.id} item={item} onInvoice={invoice} />
                  ))}
                </ul>
              ) : (
                <p className="px-4 py-8 text-center text-sm text-slate-500">
                  No payments match these filters.
                </p>
              )}

              <div className="flex flex-wrap justify-between gap-2 border-t border-slate-100 px-4 py-3 text-xs text-slate-500">
                <span>
                  Showing {shown.length} of {history.length} payments
                </span>
                <span>All amounts in {latest.currency ?? 'INR'}</span>
              </div>
            </div>
          </>
        )}

        <div className="mt-3 flex flex-wrap items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50/60 p-3 sm:p-4">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-100">
            <AppIcon name="mail" size={18} color="#2563eb" />
          </span>
          <div className="min-w-40 flex-1">
            <p className="text-sm font-bold text-slate-900">
              Need help with a payment?
            </p>
            <p className="text-xs break-words text-slate-500">
              Contact {SUPPORT.email}
            </p>
          </div>
          <Link
            to={PATHS.help}
            className="flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline">
            Contact support
            <AppIcon name="arrow-right" size={14} color="#2563eb" />
          </Link>
        </div>
      </div>

      <Modal
        open={planOpen}
        title="Plan"
        placement="bottom"
        onClose={() => setPlanOpen(false)}>
        <div className="mx-auto flex max-w-xs flex-col gap-1 p-4">
          {['', ...plans].map(name => (
            <button
              key={name || 'all'}
              type="button"
              aria-pressed={plan === name}
              onClick={() => {
                setPlan(name);
                setPlanOpen(false);
              }}
              className={`rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${
                plan === name
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}>
              {name || 'All plans'}
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
