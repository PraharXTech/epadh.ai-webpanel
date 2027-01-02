import { useState } from 'react';
import AppIcon from '@/components/common/AppIcon';
import Chip from '@/components/ui/Chip';
import Modal from '@/components/ui/Modal';

const RECENT = 4; // years shown as buttons; older ones are picked from the sheet

// Every year at once, grouped by decade, with a box to type the year. Only mounted while the
// sheet is open, so the search starts empty each time.
function YearPicker({ years, value, onPick }) {
  const [query, setQuery] = useState('');
  const decades = new Map();
  years
    .filter(year => String(year).includes(query.trim()))
    .forEach(year => {
      const decade = Math.floor(year / 10) * 10;
      decades.set(decade, [...(decades.get(decade) ?? []), year]);
    });

  return (
    <div className="mx-auto w-full max-w-sm p-4">
      <input
        type="search"
        inputMode="numeric"
        value={query}
        onChange={event => setQuery(event.target.value)}
        placeholder="Type a year…"
        aria-label="Search years"
        className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm outline-none focus:border-blue-500"
      />
      <div className="mt-3 max-h-[50dvh] overflow-y-auto">
        {[...decades].map(([decade, list]) => (
          <section key={decade} className="mb-3">
            <h3 className="mb-1.5 text-xs font-bold text-slate-400">
              {decade}s
            </h3>
            <div className="grid grid-cols-4 gap-2">
              {list.map(year => (
                <button
                  key={year}
                  type="button"
                  aria-pressed={String(year) === value}
                  onClick={() => onPick(String(year))}
                  className={`rounded-xl border py-2 text-sm font-semibold ${
                    String(year) === value
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 text-slate-700 hover:bg-blue-50'
                  }`}>
                  {year}
                </button>
              ))}
            </div>
          </section>
        ))}
        {decades.size === 0 ? (
          <p className="py-4 text-center text-sm text-slate-500">
            No papers from that year.
          </p>
        ) : null}
      </div>
    </div>
  );
}

// All / Saved / the newest years / "More years". The row stays the same length however many
// years of papers are uploaded. `years` is newest first; `value` is 'all', 'saved' or a year.
export default function YearFilter({ years, value, onChange }) {
  const [open, setOpen] = useState(false);
  const recent = years.slice(0, RECENT).map(String);
  // an older year that is in use stays visible
  const shown =
    value === 'all' || value === 'saved' || recent.includes(value)
      ? recent
      : [...recent, value];
  const options = [
    { id: 'all', label: 'All' },
    { id: 'saved', label: 'Saved' },
    ...shown.map(year => ({ id: year, label: year })),
  ];

  return (
    <>
      <div
        role="group"
        aria-label="Filter papers"
        className="flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 pb-1 [&>button]:shrink-0">
        {options.map(o => (
          <Chip
            key={o.id}
            selected={o.id === value}
            onClick={() => onChange(o.id)}>
            {o.label}
          </Chip>
        ))}
        {years.length > RECENT ? (
          <button
            type="button"
            aria-haspopup="dialog"
            onClick={() => setOpen(true)}
            className="flex min-h-9 items-center gap-1 rounded-full border border-blue-200 bg-blue-50 px-3.5 text-xs font-bold text-blue-700 hover:bg-blue-100">
            More years
            <AppIcon name="chevron-down" size={14} color="#1d4ed8" />
          </button>
        ) : null}
      </div>
      <Modal
        open={open}
        title="Choose a year"
        placement="bottom"
        onClose={() => setOpen(false)}>
        {open ? (
          <YearPicker
            years={years}
            value={value}
            onPick={year => {
              onChange(year);
              setOpen(false);
            }}
          />
        ) : null}
      </Modal>
    </>
  );
}
