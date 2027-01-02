import AppIcon from '@/components/common/AppIcon';

// One exam in the picker. A checkbox (several exams can be chosen), so screen readers hear
// "UPSSSC PET, checkbox, checked".
export default function ExamCard({ exam, selected, onPress }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={Boolean(selected)}
      onClick={() => onPress(exam)}
      className={`flex w-full items-center rounded-xl border p-3 text-left transition-colors ${
        selected
          ? 'border-blue-600 bg-blue-50'
          : 'border-slate-200 bg-white hover:bg-slate-50'
      }`}>
      <span
        className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-lg sm:h-14 sm:w-14 ${exam.bg}`}>
        <AppIcon name={exam.icon} color={exam.color} size={26} />
      </span>
      <span className="mr-2 ml-3 min-w-0 flex-1 sm:ml-4">
        <span className="block text-sm font-extrabold text-slate-900">
          {exam.name}
        </span>
        <span className="block text-xs text-slate-500">{exam.description}</span>
        {exam.subjectCount ? (
          <span className="mt-0.5 block text-xs font-medium text-blue-600">
            {exam.subjectCount} subjects
          </span>
        ) : null}
      </span>
      <span
        aria-hidden="true"
        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
          selected ? 'border-blue-600 bg-blue-600' : 'border-slate-300'
        }`}>
        {selected ? <AppIcon name="check" color="#ffffff" size={14} /> : null}
      </span>
    </button>
  );
}
