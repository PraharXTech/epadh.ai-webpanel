import { useId } from 'react';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import { screenPath } from '@/routes/screenPaths';

// One question that opens to its answer, with an optional link to the related page (the
// content names a mobile screen; routes/screenPaths turns it into a URL).
export default function FaqItem({ faq, open, onToggle }) {
  const answerId = useId();
  const actionPath = faq.action ? screenPath(faq.action.name) : null;
  return (
    <li className="overflow-hidden rounded-2xl bg-white shadow-sm">
      <h3>
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={open}
          aria-controls={answerId}
          className="flex w-full items-center px-3 py-3 text-left hover:bg-slate-50">
          <span className="min-w-0 flex-1 pr-2 text-xs font-semibold text-slate-900 sm:text-sm">
            {faq.question}
          </span>
          <AppIcon
            name={open ? 'chevron-down' : 'chevron-right'}
            size={16}
            color={open ? '#2563eb' : '#94a3b8'}
            className="shrink-0"
          />
        </button>
      </h3>
      {open ? (
        <div id={answerId} className="px-3 pb-3">
          <p className="text-xs leading-[18px] text-slate-600 sm:text-sm sm:leading-5">
            {faq.answer}
          </p>
          {actionPath ? (
            <Link
              to={actionPath}
              className="mt-2.5 inline-flex items-center rounded-full bg-blue-50 px-3 py-1.5 hover:bg-blue-100">
              <span className="mr-1 text-xs font-bold text-blue-700">
                {faq.action.label}
              </span>
              <AppIcon name="arrow-right" size={12} color="#1d4ed8" />
            </Link>
          ) : null}
        </div>
      ) : null}
    </li>
  );
}
