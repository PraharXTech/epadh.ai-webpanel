import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import ScreenHeader from '@/components/common/ScreenHeader';
import Button from '@/components/ui/Button';
import { PATHS } from '@/routes/routePaths';
import { canUseCameraDirectly } from '@/services/media/photoPicker';
import ScanOverlay from '../components/ScanOverlay';
import useOmrSheet from '../hooks/useOmrSheet';
import { OMR_TIPS, formatBytes } from '../utils/omrSheet';

// "Take photo" only where the browser opens the camera (phones, tablets); on a laptop it
// would just open the same file chooser as "Upload photo".
const sourcesFor = camera => [
  ...(camera ? [{ id: 'camera', label: 'Take photo', icon: 'camera' }] : []),
  {
    id: 'gallery',
    label: camera ? 'Gallery' : 'Upload photo',
    icon: 'image',
  },
  { id: 'pdf', label: 'Upload PDF', icon: 'file-up' },
];

const SourceButton = ({ source, onPress, primary, disabled }) => (
  <button
    type="button"
    onClick={() => onPress(source.id)}
    disabled={disabled}
    aria-label={source.label}
    className={`flex flex-1 flex-col items-center rounded-2xl py-4 shadow-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
      primary ? 'bg-blue-600 hover:bg-blue-700' : 'bg-white hover:bg-slate-50'
    }`}>
    <AppIcon
      name={source.icon}
      size={24}
      color={primary ? '#ffffff' : '#2563eb'}
    />
    <span
      className={`mt-1.5 text-xs font-semibold ${
        primary ? 'text-white' : 'text-slate-800'
      }`}>
      {source.label}
    </span>
  </button>
);

const SheetPreview = ({ sheet, scanning, onRemove }) => (
  <div className="overflow-hidden rounded-3xl bg-white shadow-sm">
    <div className="relative">
      {sheet.kind === 'image' ? (
        <img
          src={sheet.uri}
          alt="Selected OMR sheet"
          className="h-72 w-full bg-slate-100 object-contain sm:h-96"
        />
      ) : (
        <div className="flex h-40 flex-col items-center justify-center bg-rose-50">
          <AppIcon name="file-text" size={44} color="#e11d48" />
          <span className="mt-2 text-xs font-bold text-rose-600">PDF</span>
        </div>
      )}
      <ScanOverlay active={scanning} />
    </div>
    <div className="flex items-center px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold break-words text-slate-900">
          {sheet.kind === 'pdf' ? sheet.name : 'OMR sheet photo'}
        </p>
        <p className="text-xs text-slate-500">
          {[sheet.kind === 'pdf' ? 'PDF' : 'Photo', formatBytes(sheet.size)]
            .filter(Boolean)
            .join(' • ')}
        </p>
      </div>
      <button
        type="button"
        onClick={onRemove}
        disabled={scanning}
        aria-label="Remove sheet"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 hover:bg-slate-200 disabled:opacity-40">
        <AppIcon name="close" size={18} color="#475569" />
      </button>
    </div>
  </div>
);

// AI OMR scanner (mobile plan.md 5.12): choose a sheet from the camera, the files or a PDF
// (or drop one on the page, web only), look it over, then send it for checking. Free for
// every student, as on mobile.
export default function OmrScanPage() {
  const navigate = useNavigate();
  const { sheet, uploading, choose, dropFile, clear, scan } = useOmrSheet();
  const [dragging, setDragging] = useState(false);
  const camera = canUseCameraDirectly();
  const sources = sourcesFor(camera);

  const submit = async () => {
    const result = await scan();
    if (result) {
      navigate(PATHS.omrResult(result.scanId));
    }
  };

  const dropProps = {
    onDragOver: event => {
      if (uploading) {
        return;
      }
      event.preventDefault();
      setDragging(true);
    },
    onDragLeave: () => setDragging(false),
    onDrop: event => {
      event.preventDefault();
      setDragging(false);
      dropFile(event.dataTransfer?.files?.[0]);
    },
  };

  return (
    <div className="app-page pb-3 lg:pb-8" {...dropProps}>
      <ScreenHeader
        title="OMR Scanner"
        subtitle="Check your answer sheet with AI"
        right={
          <Link
            to={PATHS.omrHistory}
            aria-label="OMR history"
            title="OMR history"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-white shadow-sm hover:bg-blue-50">
            <AppIcon name="clock" size={20} color="#2563eb" />
          </Link>
        }
      />

      {/* Sheet on the left, ways to add it, Scan and tips on the right from 1024 px. */}
      <div className="px-4 lg:grid lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:gap-6">
        <div className="flex flex-col">
          {/* Same heading row as the right column, so the cards start on one line. */}
          <h2 className="mb-2 hidden text-sm font-bold text-slate-800 lg:block">
            Your sheet
          </h2>
          {sheet ? (
            <SheetPreview sheet={sheet} scanning={uploading} onRemove={clear} />
          ) : (
            <div
              data-testid="omr-dropzone"
              className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 transition-colors lg:flex-1 ${
                dragging
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-blue-200 bg-white'
              }`}>
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-50">
                <AppIcon name="scan" size={22} color="#2563eb" />
              </span>
              <p className="mt-2 text-sm font-bold text-slate-900">
                Add your OMR sheet
              </p>
              <p className="mt-1 text-center text-xs text-slate-500">
                {camera
                  ? 'Take a photo, pick one from your gallery, or upload a PDF.'
                  : 'Upload a photo or a PDF of the sheet, or drop the file here.'}
              </p>
            </div>
          )}
        </div>

        <div>
          <h2 className="mt-5 mb-2 text-sm font-bold text-slate-800 lg:mt-0">
            {sheet ? 'Use a different sheet' : 'Choose how to add it'}
          </h2>
          <div className="flex gap-2">
            {sources.map((source, index) => (
              <SourceButton
                key={source.id}
                source={source}
                primary={!sheet && index === 0}
                disabled={uploading}
                onPress={choose}
              />
            ))}
          </div>

          {sheet ? (
            <Button
              size="lg"
              fullWidth
              className="mt-5"
              icon={uploading ? undefined : 'sparkles'}
              loading={uploading}
              aria-label="Scan sheet"
              onClick={submit}>
              {uploading ? 'Scanning…' : 'Scan sheet'}
            </Button>
          ) : null}

          <div className="mt-6 rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-2 flex items-center">
              <AppIcon name="info" size={16} color="#2563eb" />
              <span className="ml-2 text-sm font-bold text-slate-800">
                For the best scan
              </span>
            </p>
            <ul>
              {OMR_TIPS.map(tip => (
                <li key={tip} className="mt-1 text-xs leading-5 text-slate-600">
                  • {tip}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
