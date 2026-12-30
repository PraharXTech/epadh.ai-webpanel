import {
  act,
  fireEvent,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'react-hot-toast';
import AlertHost from '@/app/AlertHost';
import { logout } from '@/features/auth/store/authSlice';
import HistoryPage from '@/features/history/pages/HistoryPage';
import OmrHistoryPage from '@/features/omr/pages/OmrHistoryPage';
import OmrResultPage from '@/features/omr/pages/OmrResultPage';
import OmrScanPage from '@/features/omr/pages/OmrScanPage';
import { recordScan } from '@/features/omr/store/omrSlice';
import { PATTERNS } from '@/routes/routePaths';
import { store } from '@/store';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import { setPlan, where } from '../utils/session';

// Port of mobile omrScan, omrResult and omrHistory tests, plus the web-only parts: "Take
// photo" only on touch screens, drag-and-drop, the scan id in the URL.
const SLOW = { timeout: 5000 };

const media = vi.hoisted(() => ({
  touch: true,
  image: {
    uri: 'blob:sheet',
    thumbUri: 'data:image/jpeg;base64,/9j/AAAA',
    width: 1200,
    height: 1700,
    size: 340 * 1024,
    mime: 'image/jpeg',
    blob: new Blob(['x'], { type: 'image/jpeg' }),
  },
  pdf: null,
}));
vi.mock('@/services/media/photoPicker', async importOriginal => ({
  ...(await importOriginal()),
  canUseCameraDirectly: () => media.touch,
  captureOmrSheet: vi.fn(async () => media.image),
  pickOmrSheet: vi.fn(async () => media.image),
  processImageFile: vi.fn(async () => media.image),
}));
vi.mock('@/services/media/documentPicker', async importOriginal => ({
  ...(await importOriginal()),
  pickPdf: vi.fn(async () => media.pdf),
}));

const page = element => (
  <>
    <AlertHost />
    <Toaster />
    {element}
  </>
);

const routes = [
  { path: '/omr', element: page(<OmrScanPage />) },
  { path: '/omr/history', element: page(<OmrHistoryPage />) },
  { path: PATTERNS.omrResult, element: page(<OmrResultPage />) },
  { path: '/history', element: page(<HistoryPage />) },
  { path: '*', element: <p>Elsewhere</p> },
];
const at = (...entries) =>
  renderWithRealStore(null, {
    routes,
    entries: ['/', ...entries],
    index: entries.length,
  });

const scan = (scanId, extra = {}) => ({
  scanId,
  testName: 'UPSSSC PET Mock Test 1',
  scannedAt: '2026-10-08T05:00:00.000Z',
  score: 83,
  maxScore: 300,
  accuracy: 49,
  correct: 42,
  wrong: 43,
  unattempted: 15,
  rank: 67,
  participants: 120,
  ...extra,
});

beforeEach(() => {
  store.dispatch(logout());
  setPlan('free', {
    profile: { id: 'u1', name: 'Asha Rao', mobile: '9876543210' },
  });
  media.touch = true;
  media.pdf = null;
  vi.clearAllMocks();
});

describe('OMR scan page', () => {
  it('is open to Free students: camera, gallery, PDF and tips, no paywall', () => {
    at('/omr');
    ['Take photo', 'Gallery', 'Upload PDF'].forEach(name =>
      expect(screen.getByRole('button', { name })).toBeInTheDocument(),
    );
    expect(screen.getByText('For the best scan')).toBeInTheDocument();
    expect(screen.queryByText(/See Pro/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Scan sheet' }),
    ).not.toBeInTheDocument();
  });

  it('on a laptop offers "Upload photo" instead of a camera that would not open', () => {
    media.touch = false;
    at('/omr');
    expect(
      screen.queryByRole('button', { name: 'Take photo' }),
    ).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Upload photo' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/drop the file here/)).toBeInTheDocument();
  });

  it('opens the OMR history from the header', async () => {
    const { router } = at('/omr');
    await userEvent.click(screen.getByRole('link', { name: 'OMR history' }));
    expect(where(router)).toBe('/omr/history');
  });

  it('previews a gallery photo and can remove it', async () => {
    at('/omr');
    await userEvent.click(screen.getByRole('button', { name: 'Gallery' }));
    expect(screen.getByAltText('Selected OMR sheet')).toHaveAttribute(
      'src',
      'blob:sheet',
    );
    expect(screen.getByText('OMR sheet photo')).toBeInTheDocument();
    expect(screen.getByText('Photo • 340 KB')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Scan sheet' })).toBeEnabled();

    await userEvent.click(screen.getByRole('button', { name: 'Remove sheet' }));
    expect(screen.getByText('Add your OMR sheet')).toBeInTheDocument();
  });

  it('accepts a PDF and shows its name', async () => {
    media.pdf = {
      uri: 'blob:pdf',
      name: 'paper.pdf',
      size: 2 * 1024 * 1024,
      mime: 'application/pdf',
      file: new File(['%PDF'], 'paper.pdf', { type: 'application/pdf' }),
    };
    at('/omr');
    await userEvent.click(screen.getByRole('button', { name: 'Upload PDF' }));
    expect(screen.getByText('paper.pdf')).toBeInTheDocument();
    expect(screen.getByText('PDF • 2.0 MB')).toBeInTheDocument();
  });

  it('turns away a PDF that is too large', async () => {
    media.pdf = {
      uri: 'blob:pdf',
      name: 'huge.pdf',
      size: 12 * 1024 * 1024,
      mime: 'application/pdf',
    };
    at('/omr');
    await userEvent.click(screen.getByRole('button', { name: 'Upload PDF' }));
    expect(await screen.findByText(/This PDF is 12.0 MB/)).toBeInTheDocument();
    expect(screen.getByText('Add your OMR sheet')).toBeInTheDocument();
  });

  it('keeps the empty state when the student backs out of the picker', async () => {
    media.image = { ...media.image };
    const saved = media.image;
    media.image = null;
    at('/omr');
    await userEvent.click(screen.getByRole('button', { name: 'Upload PDF' }));
    await userEvent.click(screen.getByRole('button', { name: 'Take photo' }));
    expect(screen.getByText('Add your OMR sheet')).toBeInTheDocument();
    media.image = saved;
  });

  it('takes a dropped PDF or photo', async () => {
    at('/omr');
    const zone = screen.getByTestId('omr-dropzone').parentElement.parentElement;
    const pdf = new File(['%PDF'], 'dropped.pdf', { type: 'application/pdf' });
    fireEvent.drop(zone, { dataTransfer: { files: [pdf] } });
    expect(await screen.findByText('dropped.pdf')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Remove sheet' }));
    const photo = new File(['x'], 'sheet.jpg', { type: 'image/jpeg' });
    fireEvent.drop(zone, { dataTransfer: { files: [photo] } });
    expect(await screen.findByText('OMR sheet photo')).toBeInTheDocument();
  });

  it('shows the scan effect while uploading, then opens the result', async () => {
    const { router } = at('/omr');
    await userEvent.click(screen.getByRole('button', { name: 'Take photo' }));
    expect(screen.queryByTestId('omr-scan-line')).not.toBeInTheDocument();

    await userEvent.click(screen.getByRole('button', { name: 'Scan sheet' }));
    expect(screen.getByRole('button', { name: 'Scan sheet' })).toBeDisabled();
    expect(screen.getByText('Scanning…')).toBeInTheDocument();
    expect(screen.getByTestId('omr-scan-line')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Remove sheet' })).toBeDisabled();

    await waitFor(
      () => expect(where(router)).toMatch(/^\/omr\/result\/scan-/),
      SLOW,
    );
  });
});

describe('OMR result page', () => {
  const openResult = async (scanId = 'scan-abc') => {
    const view = at(`/omr/result/${scanId}`);
    await screen.findByText('Answer review', {}, SLOW);
    return view;
  };

  it('shows the score, the counts and the answer review', async () => {
    await openResult();
    expect(
      screen.getAllByText('UPSSSC PET Mock Test 1').length,
    ).toBeGreaterThan(0);
    expect(screen.getByText('out of 300')).toBeInTheDocument();
    ['Correct', 'Wrong', 'Left blank', 'Accuracy'].forEach(label =>
      expect(screen.getAllByText(label).length).toBeGreaterThan(0),
    );
    expect(
      screen.queryByText('Section-wise performance'),
    ).not.toBeInTheDocument();
    expect(screen.getAllByTestId('omr-answer-row')).toHaveLength(15);
    await userEvent.click(
      screen.getByRole('button', { name: 'Show more answers' }),
    );
    expect(screen.getAllByTestId('omr-answer-row')).toHaveLength(30);
  });

  it('is the same for the same scan id and ranks the student', async () => {
    // the page itself, not toasts left over from earlier tests
    const pageText = () => document.querySelector('.max-w-3xl').textContent;
    const { unmount } = await openResult();
    const first = pageText();
    expect(first).toMatch(/#\d+ \/ 120/);
    unmount();
    await openResult();
    expect(pageText()).toBe(first);
  });

  it('filters the answer review', async () => {
    await openResult();
    const statuses = () =>
      screen
        .getAllByTestId('omr-answer-row')
        .map(
          row => within(row).getByText(/^(Correct|Wrong|Blank)$/).textContent,
        );
    expect(new Set(statuses()).size).toBeGreaterThan(1);
    await userEvent.click(
      screen.getByRole('button', { name: 'Wrong answers' }),
    );
    expect(new Set(statuses())).toEqual(new Set(['Wrong']));
  });

  it('switches to the leaderboard with the student pinned on it', async () => {
    await openResult();
    await userEvent.click(screen.getByRole('tab', { name: 'Leaderboard' }));
    expect(screen.getByText(/You are #\d+ of 120/)).toBeInTheDocument();
    expect(
      screen.getByRole('list', { name: 'Leaderboard' }),
    ).toBeInTheDocument();
    // other students are masked to first name + initial
    expect(document.body.textContent).not.toMatch(
      /\b[A-Z][a-z]+ (Sharma|Verma|Singh|Gupta)\b/,
    );
  });

  it('"Scan another sheet" goes to the scanner', async () => {
    const { router } = await openResult();
    await userEvent.click(
      screen.getByRole('link', { name: 'Scan another sheet' }),
    );
    expect(where(router)).toBe('/omr');
  });

  it('files a scan when its result loads, once', async () => {
    const { unmount } = await openResult('scan-xyz');
    unmount();
    await openResult('scan-xyz');
    const { history } = store.getState().omr;
    expect(history).toHaveLength(1);
    expect(history[0]).toMatchObject({ scanId: 'scan-xyz', maxScore: 300 });
  });
});

describe('OMR history page', () => {
  it('shows an empty state that leads back to the scanner', async () => {
    const { router } = at('/omr/history');
    expect(screen.getByText('No scans yet')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('link', { name: 'Scan a sheet' }));
    expect(where(router)).toBe('/omr');
  });

  it('lists scans newest first with summary stats and reopens a result', async () => {
    store.dispatch(
      recordScan(scan('scan-1', { testName: 'Older Test', score: 100 })),
    );
    store.dispatch(recordScan(scan('scan-2')));
    const { router } = at('/omr/history');

    const rows = screen.getAllByRole('link', { name: /^Open result of/ });
    expect(rows.map(r => r.getAttribute('aria-label'))).toEqual([
      'Open result of UPSSSC PET Mock Test 1',
      'Open result of Older Test',
    ]);
    expect(screen.getByText('Sheets scanned')).toBeInTheDocument();
    expect(screen.getByText('83/300')).toBeInTheDocument();
    expect(screen.getAllByText('Rank 67 of 120')).toHaveLength(2);
    expect(screen.getByText('Best score').previousSibling).toHaveTextContent(
      '33%',
    );

    await userEvent.click(rows[0]);
    expect(where(router)).toBe('/omr/result/scan-2');
  });

  it('removes a scan after asking', async () => {
    store.dispatch(recordScan(scan('scan-1')));
    at('/omr/history');
    await userEvent.click(
      screen.getByRole('button', {
        name: 'Remove UPSSSC PET Mock Test 1 from history',
      }),
    );
    const dialog = await screen.findByRole('dialog');
    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Remove' }),
    );
    expect(store.getState().omr.history).toEqual([]);
    expect(screen.getByText('No scans yet')).toBeInTheDocument();
  });

  it('shows scans in the History page OMR tab', async () => {
    store.dispatch(recordScan(scan('scan-9')));
    at('/history');
    expect(screen.getByText('UPSSSC PET Mock Test 1')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'OMR Scans' }));
    expect(screen.getByText('OMR scan · Rank 67 of 120')).toBeInTheDocument();
  });

  it('is cleared on logout', () => {
    store.dispatch(recordScan(scan('scan-1')));
    act(() => {
      store.dispatch(logout());
    });
    expect(store.getState().omr.history).toEqual([]);
  });
});
