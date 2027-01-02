import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '@/components/common/ScreenHeader';
import DateField from '@/components/forms/DateField';
import TextField from '@/components/forms/TextField';
import Button from '@/components/ui/Button';
import { saveProfile } from '@/features/user/store/userSlice';
import useGoBack from '@/hooks/useGoBack';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import {
  selectProfile,
  selectProfileStatus,
} from '@/store/selectors/userSelectors';
import { dayKey } from '@/utils/date';
import {
  isoToInput,
  validateEmail,
  validateName,
  validateTargetDate,
} from '../utils/profile';

// Edit name, email and exam date. Web change from mobile: the exam date is picked from a
// calendar (forms/DateField; it gives "YYYY-MM-DD", the same ISO date the profile stores), so
// there is no DD/MM/YYYY typing; the shared validator still checks it is a real, future day.
export default function EditProfilePage() {
  const dispatch = useDispatch();
  const goBack = useGoBack(PATHS.profile);
  const profile = useSelector(selectProfile);
  const saving = useSelector(selectProfileStatus) === 'loading';

  const [name, setName] = useState(profile?.name ?? '');
  const [email, setEmail] = useState(profile?.email ?? '');
  const [date, setDate] = useState(profile?.targetDate ?? '');
  const [errors, setErrors] = useState({});

  const save = async event => {
    event.preventDefault();
    const next = {
      name: validateName(name),
      email: validateEmail(email),
      date: validateTargetDate(isoToInput(date)),
    };
    setErrors(next);
    if (next.name || next.email || next.date) {
      return;
    }
    const result = await dispatch(
      saveProfile({
        name: name.trim(),
        email: email.trim() || null,
        targetDate: date || null,
      }),
    );
    if (saveProfile.fulfilled.match(result)) {
      goBack();
    } else {
      showAlert(
        "Couldn't save",
        'Please check your connection and try again.',
        null,
        { tone: 'warning' },
      );
    }
  };

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader
        title="Edit profile"
        subtitle="Keep your details up to date"
      />
      <form
        noValidate
        onSubmit={save}
        className="mx-4 grid grid-cols-1 content-start items-start gap-4 md:mx-auto md:w-[calc(100%-2rem)] md:max-w-3xl md:grid-cols-2 md:gap-x-6 md:rounded-2xl md:bg-white md:p-6 md:shadow-sm lg:mx-4 lg:w-auto lg:max-w-none max-sm:[&_label+div]:h-12 max-sm:[&_label+div]:px-4 [&>*]:min-w-0">
        <TextField
          label="Full name"
          icon="user"
          placeholder="Your name"
          value={name}
          onChange={e => setName(e.target.value)}
          autoCapitalize="words"
          autoComplete="name"
          maxLength={40}
          error={errors.name}
        />

        <div>
          <p className="mb-1 ml-1 text-sm font-medium text-slate-700">
            Mobile number
          </p>
          <div className="flex min-h-12 flex-wrap items-center gap-x-2 rounded-2xl border border-slate-200 bg-slate-100 px-4 sm:min-h-14 sm:px-5">
            <span className="flex-1 text-sm text-slate-500">
              {profile?.mobile ? `+91 ${profile.mobile}` : 'Not added'}
            </span>
            <span className="text-xs text-slate-400">Verified at login</span>
          </div>
        </div>

        <TextField
          label="Email (optional)"
          icon="mail"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          autoComplete="email"
          error={errors.email}
        />

        <div>
          <DateField
            label="Exam date (optional)"
            value={date}
            min={dayKey()}
            onChange={setDate}
            error={errors.date}
          />
          <p className="mt-1 ml-1 text-xs text-slate-500">
            We use it to show a countdown on your profile.
          </p>
        </div>

        <Button
          type="submit"
          loading={saving}
          className="justify-self-end md:col-span-2">
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </div>
  );
}
