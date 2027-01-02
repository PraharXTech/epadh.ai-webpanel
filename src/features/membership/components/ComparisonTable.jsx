import AppIcon from '@/components/common/AppIcon';

// Rows straight from the gating matrix (plan.md section 3). A row's `free` / `pro` value is
// either a short label ("Limited", "20 / day") or a boolean, drawn as a check or a dash.
const ROWS = [
  { label: 'Full syllabus', icon: 'book-open', free: 'Limited', pro: 'Full' },
  {
    label: 'Ask epadh.ai (AI tutor)',
    icon: 'bot',
    free: '10 / day',
    pro: 'Extended',
  },
  {
    label: 'Daily practice questions',
    icon: 'file-text',
    free: '20 / day',
    pro: 'Extended',
  },
  { label: 'Advanced mock tests', icon: 'star', free: 'Limited', pro: 'Full' },
  {
    label: 'Weak topic analysis',
    icon: 'chart-column',
    free: false,
    pro: true,
  },
  {
    label: 'Extended practice',
    icon: 'sliders-horizontal',
    free: 'Limited',
    pro: 'Full',
  },
];

function Cell({ value, isPro }) {
  if (typeof value === 'boolean') {
    return value ? (
      <>
        <AppIcon name="check" size={16} color="#16a34a" className="mx-auto" />
        <span className="sr-only">Included</span>
      </>
    ) : (
      <>
        <AppIcon name="close" size={14} color="#cbd5e1" className="mx-auto" />
        <span className="sr-only">Not included</span>
      </>
    );
  }
  if (isPro) {
    return (
      <span className="inline-flex items-center">
        <AppIcon name="circle-check" size={14} color="#16a34a" />
        <span className="ml-1 text-[11px] font-bold text-slate-700 sm:text-xs">
          {value}
        </span>
      </span>
    );
  }
  return (
    <span className="text-[11px] font-semibold text-slate-500 sm:text-xs">
      {value}
    </span>
  );
}

// Free versus Pro, one feature per row.
export default function ComparisonTable() {
  return (
    <div className="h-full">
      <table className="h-full w-full table-fixed border-collapse text-left">
        <caption className="sr-only">Free and Pro plans compared</caption>
        <thead>
          <tr className="border-y border-slate-100 bg-slate-50">
            <th
              scope="col"
              className="px-2 py-2.5 text-[11px] font-bold text-slate-500 uppercase sm:px-4 sm:text-xs">
              Features
            </th>
            <th
              scope="col"
              className="w-14 text-center text-[11px] font-bold text-slate-500 uppercase sm:w-28 sm:text-xs lg:w-20 xl:w-28">
              Free
            </th>
            <th
              scope="col"
              className="w-[5.5rem] bg-blue-50 text-center text-[11px] font-semibold text-blue-600 uppercase sm:w-28 sm:text-xs xl:w-28">
              Pro
            </th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row, i) => (
            <tr
              key={row.label}
              className={i < ROWS.length - 1 ? 'border-b border-slate-50' : ''}>
              <th
                scope="row"
                className="px-2 py-3 text-left font-normal sm:px-4">
                <span className="flex items-center">
                  <AppIcon
                    name={row.icon}
                    size={16}
                    color="#64748b"
                    className="hidden shrink-0 min-[360px]:block"
                  />
                  <span className="min-w-0 text-[11px] leading-4 text-slate-700 min-[360px]:ml-2 sm:text-xs">
                    {row.label}
                  </span>
                </span>
              </th>
              <td className="text-center">
                <Cell value={row.free} />
              </td>
              <td className="bg-blue-50 text-center">
                <Cell value={row.pro} isPro />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
