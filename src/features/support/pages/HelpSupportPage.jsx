import { useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import TextField from '@/components/forms/TextField';
import Chip from '@/components/ui/Chip';
import { SUPPORT } from '@/config/brand';
import { PATHS } from '@/routes/routePaths';
import { selectProfile } from '@/store/selectors/userSelectors';
import FaqItem from '../components/FaqItem';
import { FAQS } from '../content/faqs';
import { openSupportEmail } from '../services/supportMail';
import { faqCategories, filterFaqs } from '../utils/support';

const CATEGORIES = faqCategories(FAQS);

const ContactCard = ({ icon, color, bg, title, hint, onPress }) => (
  <button
    type="button"
    onClick={onPress}
    className="flex-1 rounded-2xl bg-white p-3 text-left shadow-sm hover:bg-slate-50">
    <span
      className={`flex h-9 w-9 items-center justify-center rounded-xl ${bg}`}>
      <AppIcon name={icon} size={18} color={color} />
    </span>
    <span className="mt-2 block text-sm font-bold text-slate-900">{title}</span>
    <span className="mt-0.5 block text-[11px] leading-4 text-slate-500">
      {hint}
    </span>
  </button>
);

const LinkRow = ({ icon, label, to, first }) => (
  <Link
    to={to}
    className={`flex items-center px-3 py-3 hover:bg-slate-50 ${
      first ? '' : 'border-t border-slate-100'
    }`}>
    <AppIcon name={icon} size={16} color="#2563eb" />
    <span className="ml-3 flex-1 text-sm font-semibold text-slate-900">
      {label}
    </span>
    <AppIcon name="chevron-right" size={16} color="#94a3b8" />
  </Link>
);

// Help & support: search the common questions, or write to us (with the app and browser
// details filled in so we can look into it).
export default function HelpSupportPage() {
  const profile = useSelector(selectProfile);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState(null);
  const [openId, setOpenId] = useState(null);

  const searching = query.trim().length > 0;
  const faqs = useMemo(() => {
    const found = filterFaqs(FAQS, query);
    return !searching && category
      ? found.filter(f => f.category === category)
      : found;
  }, [query, searching, category]);

  return (
    <div className="app-page pb-8">
      <ScreenHeader
        title="Help & support"
        subtitle="Answers and ways to reach us"
      />
      {/* Phone: one column in the order search, contact, topics + FAQs, legal links (the two
          column boxes are display: contents there, `order` places their children). From
          1024 px: FAQs left, contact and legal links in a side column. */}
      <div className="flex flex-col px-4 lg:grid lg:grid-cols-[minmax(0,1fr)_20rem] lg:items-start lg:gap-6">
        <div className="contents lg:block">
          <div className="order-1">
            <TextField
              label="Search for help"
              hideLabel
              icon="search"
              type="search"
              placeholder="Search for help"
              value={query}
              onChange={e => {
                setQuery(e.target.value);
                setOpenId(null);
              }}
              autoComplete="off"
            />
          </div>

          <div className="order-3">
            {!searching ? (
              <div
                role="group"
                aria-label="Topic"
                className="mt-4 flex flex-wrap gap-2">
                <Chip
                  selected={category === null}
                  onClick={() => setCategory(null)}>
                  All
                </Chip>
                {CATEGORIES.map(c => (
                  <Chip
                    key={c}
                    selected={category === c}
                    onClick={() => setCategory(c)}>
                    {c}
                  </Chip>
                ))}
              </div>
            ) : null}

            <h2
              aria-live="polite"
              className="mt-4 mb-2 ml-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
              {searching ? `Results (${faqs.length})` : 'Frequently asked'}
            </h2>

            {faqs.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl bg-white px-6 py-8 text-center">
                <AppIcon name="search" size={22} color="#94a3b8" />
                <p className="mt-2 text-sm text-slate-500">
                  No answers for &quot;{query.trim()}&quot;. Try other words, or
                  email us.
                </p>
              </div>
            ) : (
              <ul className="flex flex-col gap-2">
                {faqs.map(faq => (
                  <FaqItem
                    key={faq.id}
                    faq={faq}
                    open={openId === faq.id}
                    onToggle={() =>
                      setOpenId(openId === faq.id ? null : faq.id)
                    }
                  />
                ))}
              </ul>
            )}
          </div>
        </div>

        <div className="contents lg:block">
          <div className="order-2 mt-3 flex gap-3 lg:mt-0 lg:flex-col">
            <ContactCard
              icon="mail"
              color="#2563eb"
              bg="bg-blue-50"
              title="Email us"
              hint={`We reply ${SUPPORT.replyTime}`}
              onPress={() =>
                openSupportEmail({ subject: 'epadh.ai support', profile })
              }
            />
            <ContactCard
              icon="circle-alert"
              color="#e11d48"
              bg="bg-rose-50"
              title="Report a problem"
              hint="Something not working? Tell us"
              onPress={() =>
                openSupportEmail({
                  subject: 'Problem report',
                  lead: 'What went wrong? What were you doing when it happened?',
                  profile,
                })
              }
            />
          </div>

          <div className="order-4 mt-4 overflow-hidden rounded-2xl bg-white shadow-sm">
            <LinkRow
              first
              icon="file-text"
              label="Terms & conditions"
              to={PATHS.terms}
            />
            <LinkRow
              icon="shield-check"
              label="Privacy policy"
              to={PATHS.privacy}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
