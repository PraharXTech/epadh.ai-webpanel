import { useState } from 'react';
import AppIcon from '@/components/common/AppIcon';
import Modal from '@/components/ui/Modal';

// A dropdown that opens the app's own sheet rather than the browser's list.
// `options`: [{ id, label }]; the id '' means "no filter".
function FilterSelect({ label, value, options, onChange }) {
  const [open, setOpen] = useState(false);
  const current = options.find(o => o.id === value) ?? options[0];
  return (
    <>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${label}: ${current.label}`}
        onClick={() => setOpen(true)}
        className={`flex h-10 items-center gap-2 rounded-xl border px-3 text-xs font-semibold ${
          value
            ? 'border-blue-300 bg-blue-50 text-blue-700'
            : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
        }`}>
        {current.label}
        <AppIcon name="chevron-down" size={14} color="#64748b" />
      </button>
      <Modal
        open={open}
        title={label}
        placement="bottom"
        onClose={() => setOpen(false)}>
        <div className="mx-auto flex max-w-xs flex-col gap-1 p-4">
          {options.map(o => (
            <button
              key={o.id || 'any'}
              type="button"
              aria-pressed={o.id === value}
              onClick={() => {
                onChange(o.id);
                setOpen(false);
              }}
              className={`rounded-xl px-4 py-2.5 text-left text-sm font-semibold ${
                o.id === value
                  ? 'bg-blue-50 text-blue-700'
                  : 'text-slate-700 hover:bg-slate-50'
              }`}>
              {o.label}
            </button>
          ))}
        </div>
      </Modal>
    </>
  );
}

// Search box, dropdown filters and "Clear", the same on every list page.
// `selects`: [{ label, value, options, onChange }].
export default function FilterBar({
  query,
  onQuery,
  placeholder,
  selects = [],
  className = '',
}) {
  const active = Boolean(query) || selects.some(s => s.value);
  const clear = () => {
    onQuery('');
    selects.forEach(s => s.onChange(''));
  };
  return (
    <div className={`flex flex-wrap items-center gap-2 ${className}`}>
      <label className="flex h-10 min-w-44 flex-1 items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 focus-within:border-blue-400 sm:max-w-xs">
        <AppIcon name="search" size={15} color="#64748b" />
        <span className="sr-only">{placeholder}</span>
        <input
          value={query}
          onChange={e => onQuery(e.target.value)}
          placeholder={placeholder}
          className="min-w-0 flex-1 bg-transparent text-xs outline-none"
        />
      </label>
      {selects.map(s => (
        <FilterSelect key={s.label} {...s} />
      ))}
      {active ? (
        <button
          type="button"
          onClick={clear}
          className="flex h-10 items-center gap-1.5 rounded-xl px-3 text-xs font-bold text-blue-600 hover:bg-blue-50">
          <AppIcon name="close" size={14} color="#2563eb" />
          Clear filters
        </button>
      ) : null}
    </div>
  );
}
