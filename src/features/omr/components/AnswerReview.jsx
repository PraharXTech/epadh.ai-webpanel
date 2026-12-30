import { useState } from 'react';
import Chip from '@/components/ui/Chip';
import {
  ANSWER_FILTERS,
  OPTION_LETTERS,
  formatMarks,
} from '../utils/omrResult';

const PAGE = 15;

const STATUS = {
  correct: { label: 'Correct', text: 'text-green-700', bg: 'bg-green-100' },
  wrong: { label: 'Wrong', text: 'text-red-700', bg: 'bg-red-100' },
  unattempted: { label: 'Blank', text: 'text-slate-500', bg: 'bg-slate-100' },
};

const letter = index => (index === null ? '–' : OPTION_LETTERS[index]);

// Question-by-question comparison of what was marked against the answer key, with a status
// filter. Long sheets (100 questions) show a page at a time. A real table on the web, so a
// screen reader can read it by row and column.
export default function AnswerReview({ answers }) {
  const [filter, setFilter] = useState('all');
  const [shown, setShown] = useState(PAGE);

  const rows = answers.filter(a => filter === 'all' || a.status === filter);
  const visible = rows.slice(0, shown);

  const pick = id => {
    setFilter(id);
    setShown(PAGE);
  };

  return (
    <div>
      <div
        role="group"
        aria-label="Filter answers"
        className="mb-2 flex flex-wrap gap-2">
        {ANSWER_FILTERS.map(f => {
          const count =
            f.id === 'all'
              ? answers.length
              : answers.filter(a => a.status === f.id).length;
          return (
            <Chip
              key={f.id}
              selected={f.id === filter}
              aria-label={`${f.label} answers`}
              onClick={() => pick(f.id)}>
              {`${f.label} (${count})`}
            </Chip>
          );
        })}
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white px-4 py-1 shadow-sm">
        <table className="w-full text-left">
          <thead>
            <tr className="border-b border-slate-100 text-[11px] font-bold text-slate-400">
              <th scope="col" className="w-9 py-2 font-bold">
                Q
              </th>
              <th scope="col" className="py-2 font-bold">
                Section
              </th>
              <th scope="col" className="w-12 py-2 text-center font-bold">
                You
              </th>
              <th scope="col" className="w-12 py-2 text-center font-bold">
                Key
              </th>
              <th scope="col" className="w-14 py-2 text-right font-bold">
                Marks
              </th>
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="py-4 text-center text-sm text-slate-500">
                  Nothing here.
                </td>
              </tr>
            ) : (
              visible.map(a => {
                const status = STATUS[a.status];
                return (
                  <tr
                    key={a.no}
                    data-testid="omr-answer-row"
                    className="border-b border-slate-50 last:border-0">
                    <td className="py-2.5 text-sm font-semibold text-slate-900">
                      {a.no}
                    </td>
                    <td className="py-2.5 pr-2">
                      <span className="block truncate text-xs text-slate-600">
                        {a.section}
                      </span>
                      <span
                        className={`mt-0.5 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold ${status.bg} ${status.text}`}>
                        {status.label}
                      </span>
                    </td>
                    <td
                      className={`py-2.5 text-center text-sm font-bold ${
                        a.status === 'wrong' ? 'text-red-600' : 'text-slate-900'
                      }`}>
                      {letter(a.marked)}
                    </td>
                    <td className="py-2.5 text-center text-sm font-bold text-green-700">
                      {letter(a.correct)}
                    </td>
                    <td
                      className={`py-2.5 text-right text-sm font-bold ${
                        a.marks > 0
                          ? 'text-green-600'
                          : a.marks < 0
                            ? 'text-red-600'
                            : 'text-slate-400'
                      }`}>
                      {a.marks > 0
                        ? `+${formatMarks(a.marks)}`
                        : formatMarks(a.marks)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {rows.length > shown ? (
        <button
          type="button"
          onClick={() => setShown(n => n + PAGE)}
          aria-label="Show more answers"
          className="mt-3 flex w-full items-center justify-center rounded-xl bg-white py-3 text-sm font-bold text-blue-600 shadow-sm hover:bg-slate-50">
          {`Show more (${rows.length - shown} left)`}
        </button>
      ) : null}
    </div>
  );
}
