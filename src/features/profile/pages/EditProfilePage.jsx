import { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ScreenHeader from '@/components/common/ScreenHeader';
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

// Edit name, email and exam date. Web change from mobile: the exam date is the browser's
// date picker (it gives "YYYY-MM-DD", the same ISO date the profile stores), so there is no
// DD/MM/YYYY typing; the shared validator still checks it is a real, future day.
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
    <div className="app-page pb-8">
      <ScreenHeader
        title="Edit profile"
        subtitle="Keep your details up to date"
      />
      <form
        noValidate
        onSubmit={save}
        className="mx-4 flex flex-col gap-4 lg:grid lg:grid-cols-2 lg:gap-x-6 lg:rounded-2xl lg:bg-white lg:p-6 lg:shadow-sm">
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
          <div className="flex h-14 items-center rounded-2xl border border-slate-200 bg-slate-100 px-5">
            <span className="flex-1 text-[15px] text-slate-500">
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
          <TextField
            label="Exam date (optional)"
            icon="calendar"
            type="date"
            value={date}
            min={dayKey()}
            onChange={e => setDate(e.target.value)}
            error={errors.date}
          />
          <p className="mt-1 ml-1 text-xs text-slate-500">
            We use it to show a countdown on your profile.
          </p>
        </div>

        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={saving}
          className="lg:col-span-2 lg:w-64 lg:justify-self-end">
          {saving ? 'Saving…' : 'Save changes'}
        </Button>
      </form>
    </div>
  );
}
