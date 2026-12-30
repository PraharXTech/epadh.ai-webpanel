import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import TextField from '@/components/forms/TextField';
import Button from '@/components/ui/Button';
import { isProActive } from '@/features/membership/utils/entitlements';
import { deleteAccount } from '@/features/user/store/userSlice';
import useGoBack from '@/hooks/useGoBack';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import {
  selectDeleteStatus,
  selectEntitlements,
} from '@/store/selectors/userSelectors';
import { formatTargetDate } from '../utils/profile';

export const CONFIRM_WORD = 'DELETE';

const GONE = [
  'Your profile, photo and sign-in details',
  'Your study progress, streak, bookmarks and downloads',
  'Your practice and mock-test history and scores',
  'Your AI chats and photo doubts',
  'Your notifications and saved settings in this browser',
];

// Permanent account deletion. The student has to read what goes, then type DELETE; only
// then does the button work. On success they land on the login page (every tab signs out).
export default function DeleteAccountPage() {
  const dispatch = useDispatch();
  const goBack = useGoBack(PATHS.profile);
  const entitlements = useSelector(selectEntitlements);
  const deleting = useSelector(selectDeleteStatus) === 'deleting';
  const [typed, setTyped] = useState('');

  const pro = isProActive(entitlements);
  const confirmed = typed.trim().toUpperCase() === CONFIRM_WORD;

  const remove = async event => {
    event.preventDefault();
    if (!confirmed || deleting) {
      return;
    }
    const result = await dispatch(deleteAccount());
    if (deleteAccount.rejected.match(result)) {
      showAlert(
        "Couldn't delete your account",
        'Nothing was deleted. Please check your internet connection and try again, or contact support.',
        null,
        { tone: 'danger' },
      );
    }
  };

  return (
    <div className="app-page pb-8">
      <ScreenHeader title="Delete account" />
      <form
        noValidate
        onSubmit={remove}
        className="px-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start lg:gap-6">
        <div>
          <div className="flex flex-col items-center rounded-2xl bg-red-50 p-4 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-red-100">
              <AppIcon name="trash" size={22} color="#dc2626" />
            </span>
            <p className="mt-2 text-base font-extrabold text-red-700">
              This cannot be undone
            </p>
            <p className="mt-1 text-xs leading-4 text-red-700">
              Deleting your account removes your data from epadh.ai for good. We
              cannot bring it back later.
            </p>
          </div>

          <h2 className="mt-5 mb-2 ml-1 text-[10px] font-bold tracking-wider text-slate-500 uppercase">
            What will be deleted
          </h2>
          <div className="rounded-2xl bg-white p-3 shadow-sm">
            <ul>
              {GONE.map(line => (
                <li key={line} className="mb-1.5 flex">
                  <AppIcon name="close" size={14} color="#dc2626" />
                  <span className="ml-2 flex-1 text-[13px] leading-5 text-slate-700">
                    {line}
                  </span>
                </li>
              ))}
            </ul>
            <p className="mt-1 text-[11px] leading-4 text-slate-500">
              Records we must keep by law, such as payment receipts, are not
              deleted. See the{' '}
              <Link to={PATHS.privacy} className="text-blue-600 underline">
                Privacy Policy
              </Link>
              .
            </p>
          </div>

          {pro ? (
            <div className="mt-3 flex rounded-2xl bg-amber-50 p-3">
              <AppIcon name="crown" size={16} color="#d97706" />
              <p className="ml-2 flex-1 text-xs leading-4 text-amber-900">
                You have an active Pro plan
                {entitlements.validTill
                  ? ` (valid till ${formatTargetDate(
                      entitlements.validTill.slice(0, 10),
                    )})`
                  : ''}
                . It ends immediately when you delete, and the remaining time is
                not refunded.
              </p>
            </div>
          ) : null}

          <Link
            to={PATHS.help}
            className="mt-3 flex items-center rounded-2xl bg-white p-3 shadow-sm hover:bg-slate-50">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50">
              <AppIcon name="message-square" size={16} color="#2563eb" />
            </span>
            <span className="ml-3 flex-1">
              <span className="block text-sm font-semibold text-slate-900">
                Having a problem?
              </span>
              <span className="block text-[11px] text-slate-500">
                Talk to support first, we may be able to fix it
              </span>
            </span>
            <AppIcon name="chevron-right" size={16} color="#94a3b8" />
          </Link>
        </div>

        <div className="lg:rounded-2xl lg:bg-white lg:p-4 lg:shadow-sm">
          <TextField
            className="mt-5 lg:mt-0"
            label={`Type ${CONFIRM_WORD} to confirm`}
            placeholder={CONFIRM_WORD}
            value={typed}
            onChange={e => setTyped(e.target.value)}
            autoCapitalize="characters"
            autoComplete="off"
            spellCheck={false}
            disabled={deleting}
          />

          <Button
            type="submit"
            variant="danger"
            size="lg"
            fullWidth
            className="mt-4"
            disabled={!confirmed}
            loading={deleting}>
            {deleting ? 'Deleting…' : 'Delete my account permanently'}
          </Button>
          <button
            type="button"
            onClick={() => goBack()}
            disabled={deleting}
            className="mt-1 w-full py-2 text-sm font-semibold text-slate-600 hover:text-slate-900">
            Keep my account
          </button>
        </div>
      </form>
    </div>
  );
}
