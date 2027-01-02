import { useEffect, useId, useRef, useState } from 'react';
import AppIcon from '@/components/common/AppIcon';
import Modal from '@/components/ui/Modal';
import { dayKey } from '@/utils/date';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const KEY_STEPS = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };

// "2027-03-15" -> local Date, without the UTC shift of new Date(string).
const toDate = key => {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, m - 1, d);
};
const addDays = (key, n) => {
  const date = toDate(key);
  date.setDate(date.getDate() + n);
  return dayKey(date);
};
// Same day in another month, clamped to that month's last day (31 Jan -> 28 Feb).
const addMonths = (key, n) => {
  const date = toDate(key);
  const last = new Date(date.getFullYear(), date.getMonth() + n + 1, 0);
  last.setDate(Math.min(date.getDate(), last.getDate()));
  return dayKey(last);
};
const format = (key, options) =>
  toDate(key).toLocaleDateString('en-IN', options);
const shortDate = key =>
  format(key, { day: 'numeric', month: 'short', year: 'numeric' });

const NavButton = ({ icon, label, onClick, disabled, double = false }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClick}
    disabled={disabled}
    className="flex h-9 w-9 items-center justify-center rounded-full hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-30">
    <AppIcon name={icon} size={18} color="#2563eb" />
    {double ? (
      <AppIcon name={icon} size={18} color="#2563eb" className="-ml-3" />
    ) : null}
  </button>
);

// The month grid. `focused` is the day the keyboard is on; it also decides the month shown.
function Calendar({ value, min, onPick }) {
  const today = dayKey();
  const clamp = key => (min && key < min ? min : key);
  const [focused, setFocused] = useState(() => clamp(value || today));
  const moveFocus = useRef(false);
  const grid = useRef(null);

  useEffect(() => {
    if (moveFocus.current) {
      moveFocus.current = false;
      grid.current?.querySelector(`[data-day="${focused}"]`)?.focus();
    }
  }, [focused]);

  const first = `${focused.slice(0, 7)}-01`;
  const offset = (toDate(first).getDay() + 6) % 7; // Monday first
  const length = toDate(addDays(addMonths(first, 1), -1)).getDate();
  const days = Array.from({ length }, (_, i) => addDays(first, i));
  const atStart = Boolean(min) && first <= min;
  const shift = months => setFocused(clamp(addMonths(focused, months)));

  const onKeyDown = event => {
    const step = KEY_STEPS[event.key];
    if (step === undefined) {
      return;
    }
    event.preventDefault();
    moveFocus.current = true;
    setFocused(clamp(addDays(focused, step)));
  };

  return (
    <>
      <div className="flex items-center justify-between">
        <span className="flex">
          <NavButton
            icon="chevron-left"
            double
            label="Previous year"
            disabled={atStart}
            onClick={() => shift(-12)}
          />
          <NavButton
            icon="chevron-left"
            label="Previous month"
            disabled={atStart}
            onClick={() => shift(-1)}
          />
        </span>
        <p aria-live="polite" className="text-sm font-extrabold text-slate-900">
          {format(first, { month: 'long', year: 'numeric' })}
        </p>
        <span className="flex">
          <NavButton
            icon="chevron-right"
            label="Next month"
            onClick={() => shift(1)}
          />
          <NavButton
            icon="chevron-right"
            double
            label="Next year"
            onClick={() => shift(12)}
          />
        </span>
      </div>

      <div ref={grid} className="mt-2 grid grid-cols-7 justify-items-center">
        {WEEKDAYS.map(name => (
          <span
            key={name}
            aria-hidden="true"
            className="py-1 text-xs font-bold text-slate-400">
            {name}
          </span>
        ))}
        {days.map((key, i) => {
          const selected = key === value;
          return (
            <button
              key={key}
              type="button"
              data-day={key}
              data-autofocus={key === focused ? true : undefined}
              tabIndex={key === focused ? 0 : -1}
              disabled={Boolean(min) && key < min}
              aria-label={shortDate(key)}
              aria-pressed={selected}
              onClick={() => onPick(key)}
              onKeyDown={onKeyDown}
              style={i === 0 ? { gridColumnStart: offset + 1 } : undefined}
              className={`my-0.5 flex h-9 w-9 items-center justify-center rounded-full text-sm disabled:cursor-not-allowed disabled:text-slate-300 ${
                selected
                  ? 'bg-blue-600 font-bold text-white'
                  : key === today
                    ? 'font-bold text-blue-600 ring-1 ring-blue-600 hover:bg-blue-50'
                    : 'text-slate-700 enabled:hover:bg-blue-50'
              }`}>
              {toDate(key).getDate()}
            </button>
          );
        })}
      </div>
    </>
  );
}

// A date input with the app's own calendar instead of the browser's. `value` and what
// `onChange` receives are "YYYY-MM-DD" (or '' when cleared). Looks like forms/TextField.
export default function DateField({
  label,
  value,
  onChange,
  min,
  error,
  placeholder = 'Select a date',
  compact = false, // a short filter box with its label only for screen readers
}) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const today = dayKey();
  const pick = key => {
    onChange(key);
    setOpen(false);
  };

  return (
    <div>
      <label
        htmlFor={id}
        className={
          compact
            ? 'sr-only'
            : 'mb-1 ml-1 block text-sm font-medium text-slate-700'
        }>
        {label}
      </label>
      <div
        className={`flex items-center border bg-white focus-within:ring-2 focus-within:ring-blue-200 ${
          compact ? 'h-10 rounded-xl px-3' : 'h-14 rounded-2xl px-5'
        } ${error ? 'border-red-400' : 'border-slate-200'}`}>
        <button
          id={id}
          type="button"
          aria-haspopup="dialog"
          aria-describedby={error ? `${id}-error` : `${id}-value`}
          onClick={() => setOpen(true)}
          className="flex h-full min-w-0 flex-1 items-center text-left outline-none">
          <AppIcon name="calendar" color="#64748b" size={compact ? 15 : 20} />
          <span
            id={`${id}-value`}
            className={`ml-3 flex-1 ${
              compact
                ? 'text-xs text-slate-700'
                : value
                  ? 'text-base text-slate-900'
                  : 'text-sm text-slate-400'
            }`}>
            {value ? shortDate(value) : placeholder}
          </span>
          <AppIcon name="chevron-down" color="#64748b" size={16} />
        </button>
      </div>
      {error ? (
        <p
          id={`${id}-error`}
          role="alert"
          className="mt-1 ml-1 text-xs text-red-500">
          {error}
        </p>
      ) : null}

      <Modal
        open={open}
        title={label}
        placement="bottom"
        onClose={() => setOpen(false)}>
        <div className="mx-auto max-w-xs p-4">
          <Calendar value={value} min={min} onPick={pick} />
          <div className="mt-2 flex justify-between border-t border-slate-100 pt-2">
            <button
              type="button"
              onClick={() => pick('')}
              className="rounded-full px-3 py-1.5 text-sm font-semibold text-slate-500 hover:bg-slate-100">
              Clear
            </button>
            <button
              type="button"
              disabled={Boolean(min) && today < min}
              onClick={() => pick(today)}
              className="rounded-full px-3 py-1.5 text-sm font-semibold text-blue-600 hover:bg-blue-50 disabled:opacity-40">
              Today
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
