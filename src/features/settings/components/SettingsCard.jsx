import { useId } from 'react';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';

// A titled white card of rows (same look as the Profile menus).
export function SettingsCard({ title, children, className = '' }) {
  return (
    <section className={`flex flex-col ${className}`}>
      <h2 className="mb-1.5 ml-[50px] text-[11px] font-bold tracking-wider text-slate-500 uppercase sm:text-xs">
        {title}
      </h2>
      <div className="flex-1 overflow-hidden rounded-2xl bg-white shadow-sm">
        {children}
      </div>
    </section>
  );
}

const RowBody = ({ icon, label, hint, labelId }) => (
  <>
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-blue-50 sm:h-8 sm:w-8">
      <AppIcon name={icon} size={16} color="#2563eb" />
    </span>
    <span className="ml-2.5 min-w-0 flex-1 sm:ml-1.5">
      <span
        id={labelId}
        className="block text-xs font-semibold text-slate-900 sm:text-sm">
        {label}
      </span>
      {hint ? (
        <span className="block text-[11px] leading-[14px] text-slate-500 sm:text-xs sm:leading-4">
          {hint}
        </span>
      ) : null}
    </span>
  </>
);

// One row: icon, label, optional hint, and whatever goes on the right (`right`). With `to`
// the row is a link, with `onPress` a button. `first` drops the divider above it.
// `labelId` lets the control on the right be named by the row's label.
export function SettingsRow({
  icon,
  label,
  hint,
  right,
  onPress,
  to,
  first = false,
  labelId,
}) {
  const style = `flex w-full items-center px-3 py-2 sm:py-2.5 text-left ${
    first ? '' : 'border-t border-slate-100'
  }`;
  const body = (
    <RowBody icon={icon} label={label} hint={hint} labelId={labelId} />
  );
  if (to) {
    return (
      <Link to={to} className={`${style} hover:bg-slate-50`}>
        {body}
        <AppIcon name="chevron-right" size={16} color="#94a3b8" />
      </Link>
    );
  }
  if (onPress) {
    return (
      <button
        type="button"
        onClick={onPress}
        className={`${style} hover:bg-slate-50`}>
        {body}
        {right}
      </button>
    );
  }
  return (
    <div className={style}>
      {body}
      {right ? <div className="ml-2 shrink-0">{right}</div> : null}
    </div>
  );
}

// The whole row is the switch (role="switch"), as on mobile where the row toggles too.
export function SwitchRow({ value, onValueChange, first = false, ...row }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={Boolean(value)}
      onClick={() => onValueChange(!value)}
      className={`flex w-full items-center px-3 py-2 text-left hover:bg-slate-50 sm:py-2.5 ${
        first ? '' : 'border-t border-slate-100'
      }`}>
      <RowBody {...row} />
      <span
        aria-hidden="true"
        className={`relative ml-2 h-6 w-10 shrink-0 rounded-full transition-colors ${
          value ? 'bg-blue-600' : 'bg-slate-300'
        }`}>
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-[left] ${
            value ? 'left-[18px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

const Step = ({ icon, label, onPress, disabled }) => (
  <button
    type="button"
    onClick={onPress}
    disabled={disabled}
    aria-label={label}
    className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-50 hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-40 sm:h-8 sm:w-8">
    <AppIcon name={icon} size={16} color="#2563eb" />
  </button>
);

// "− value +" control for the right side of a row.
export function Stepper({
  value,
  onLower,
  onRaise,
  lowerLabel,
  raiseLabel,
  lowerDisabled,
  raiseDisabled,
}) {
  return (
    <span className="flex items-center">
      <Step
        icon="minus"
        label={lowerLabel}
        onPress={onLower}
        disabled={lowerDisabled}
      />
      <span
        aria-live="polite"
        className="mx-1 min-w-12 text-center text-[11px] font-extrabold whitespace-nowrap text-slate-900 sm:mx-2 sm:min-w-14 sm:text-sm">
        {value}
      </span>
      <Step
        icon="plus"
        label={raiseLabel}
        onPress={onRaise}
        disabled={raiseDisabled}
      />
    </span>
  );
}

// Pick one of a few options. `options`: [{ id, label }]. A radio group for screen readers.
export function Segmented({ options, value, onChange, label }) {
  const name = useId();
  return (
    <span
      role="radiogroup"
      aria-label={label}
      className="flex rounded-full bg-slate-100 p-0.5">
      {options.map(option => {
        const active = option.id === value;
        return (
          <label
            key={option.id}
            className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-bold has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-blue-300 sm:px-3 sm:py-1.5 sm:text-xs ${
              active ? 'bg-blue-600 text-white' : 'text-slate-600'
            }`}>
            <input
              type="radio"
              name={name}
              value={option.id}
              checked={active}
              onChange={() => onChange(option.id)}
              className="sr-only"
            />
            {option.label}
          </label>
        );
      })}
    </span>
  );
}
