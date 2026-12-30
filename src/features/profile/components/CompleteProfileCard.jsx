import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ProgressBar from '@/components/common/ProgressBar';

// Nudges the student to fill in what is still missing. Hidden once everything is done.
export default function CompleteProfileCard({ percent, missing, to }) {
  if (missing.length === 0) {
    return null;
  }
  return (
    <Link
      to={to}
      className="block rounded-2xl bg-white p-3 shadow-sm hover:bg-slate-50">
      <span className="flex items-center justify-between">
        <span className="text-sm font-bold text-slate-900">
          Complete your profile
        </span>
        <span className="text-xs font-extrabold text-blue-600">{percent}%</span>
      </span>
      <ProgressBar
        percent={percent}
        label="Profile completed"
        className="mt-2"
      />
      <span className="mt-2 flex flex-wrap gap-1.5">
        {missing.map(step => (
          <span
            key={step.id}
            className="flex items-center rounded-full bg-blue-50 px-2.5 py-1">
            <AppIcon name="plus" size={11} color="#2563eb" />
            <span className="ml-1 text-[11px] font-semibold text-blue-700">
              {step.label}
            </span>
          </span>
        ))}
      </span>
    </Link>
  );
}
