import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import { PATHS } from '@/routes/routePaths';
import { showAlert } from '@/services/alerts/alertStore';
import { selectOmrHistory } from '@/store/selectors/omrSelectors';
import ScanHistoryRow from '../components/ScanHistoryRow';
import { removeScan } from '../store/omrSlice';
import { historyStats } from '../utils/omrResult';

const Stat = ({ label, value, tint }) => (
  <div className="flex flex-1 flex-col items-center rounded-xl bg-white py-3 shadow-sm">
    <span className={`text-base font-extrabold ${tint}`}>{value}</span>
    <span className="mt-0.5 text-xs text-slate-500">{label}</span>
  </div>
);

// Every OMR sheet the student has scanned, newest first. Clicking one reopens its result and
// leaderboard; the trash icon drops it from this list.
export default function OmrHistoryPage() {
  const dispatch = useDispatch();
  const history = useSelector(selectOmrHistory);
  const stats = historyStats(history);

  const confirmRemove = scan =>
    showAlert(
      'Remove from history?',
      `${scan.testName} will no longer be listed here. You can scan the sheet again any time.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: () => dispatch(removeScan(scan.scanId)),
        },
      ],
      { tone: 'danger', icon: 'trash' },
    );

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader title="OMR History" subtitle="Your scanned answer sheets" />
      <div className="px-4">
        {history.length > 0 ? (
          <>
            <div className="mb-3 flex gap-2">
              <Stat
                label="Sheets scanned"
                value={stats.scans}
                tint="text-blue-600"
              />
              <Stat
                label="Best score"
                value={`${stats.bestPercent}%`}
                tint="text-green-600"
              />
              <Stat
                label="Avg accuracy"
                value={`${stats.avgAccuracy}%`}
                tint="text-violet-600"
              />
            </div>
            <ul className="grid gap-2 lg:grid-cols-2">
              {history.map(scan => (
                <ScanHistoryRow
                  key={scan.scanId}
                  scan={scan}
                  onRemove={() => confirmRemove(scan)}
                />
              ))}
            </ul>
          </>
        ) : (
          <div className="flex flex-col items-center px-8 pt-16 text-center">
            <span className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-50">
              <AppIcon name="scan" size={28} color="#2563eb" />
            </span>
            <p className="mt-4 text-base font-bold text-slate-900">
              No scans yet
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Scan an OMR sheet and its score, rank and answer review are kept
              here.
            </p>
            <Link
              to={PATHS.omr}
              className="mt-5 rounded-full bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700">
              Scan a sheet
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
