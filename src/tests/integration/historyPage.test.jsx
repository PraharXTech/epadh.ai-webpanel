import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'react-hot-toast';
import AlertHost from '@/app/AlertHost';
import { logout } from '@/features/auth/store/authSlice';
import HistoryPage from '@/features/history/pages/HistoryPage';
import { recordScan } from '@/features/omr/store/omrSlice';
import { store } from '@/store';
import { loadExamData } from '../utils/examData';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import {
  practiceEntry,
  restoreMock,
  restorePractice,
  where,
} from '../utils/session';

// Port of mobile historyScreen.test.jsx, plus paging and the OMR row.
const open = () =>
  renderWithRealStore(
    <>
      <AlertHost />
      <Toaster />
      <HistoryPage />
    </>,
    { entries: ['/', '/history'], index: 1 },
  );

const titles = () =>
  screen
    .getAllByRole('listitem')
    .map(li => li.querySelector('button span span')?.textContent);

describe('History page', () => {
  beforeEach(async () => {
    store.dispatch(logout());
    await loadExamData();
  }, 15000);

  it('shows an empty state, then the OMR tab', async () => {
    open();
    expect(screen.getByText('Nothing here yet')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('tab', { name: 'OMR Scans' }));
    expect(screen.getByText(/No OMR scans yet/)).toBeInTheDocument();
  });

  it('"All" lists practice tests and mocks together, and the other tabs split them', async () => {
    restorePractice({
      history: [
        practiceEntry('p1', 'Percentage', { finishedAt: Date.now() - 5000 }),
      ],
    });
    restoreMock({
      history: [
        {
          id: 'm1',
          testId: 'x',
          testName: 'Full Mock Test 01',
          score: 120,
          maxScore: 180,
          accuracy: 75,
          finishedAt: Date.now(),
        },
      ],
    });
    open();
    // newest first: the mock finished after the practice test
    expect(titles()).toEqual(['Full Mock Test 01', 'Percentage']);

    await userEvent.click(screen.getByRole('tab', { name: 'Mock Tests' }));
    expect(titles()).toEqual(['Full Mock Test 01']);

    await userEvent.click(screen.getByRole('tab', { name: 'MCQ Practice' }));
    expect(titles()).toEqual(['Percentage']);
  });

  it('reopens a test that still has its review, and explains one that does not', async () => {
    restorePractice({
      history: [
        practiceEntry('new', 'Percentage'),
        practiceEntry('old', 'Ratio'),
      ],
      savedResults: [{ ...practiceEntry('new', 'Percentage'), review: [] }],
    });
    const { router } = open();
    expect(screen.getAllByText('7/10')).toHaveLength(2);

    await userEvent.click(screen.getByRole('button', { name: /Ratio/ }));
    expect(await screen.findByText(/Details not kept/)).toBeInTheDocument();
    expect(where(router)).toBe('/history');

    await userEvent.click(screen.getByRole('button', { name: /Percentage/ }));
    expect(where(router)).toBe('/practice/result');
    expect(store.getState().practice.result.id).toBe('new');
  });

  it('shows 15 at a time with a "Show more" button', async () => {
    restorePractice({
      history: Array.from({ length: 20 }, (_, i) =>
        practiceEntry(`p${i}`, `Topic ${i}`, { finishedAt: Date.now() - i }),
      ),
    });
    open();
    expect(screen.getAllByRole('listitem')).toHaveLength(15);
    await userEvent.click(
      screen.getByRole('button', { name: 'Show more (5 left)' }),
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(20);
    expect(
      screen.queryByRole('button', { name: /Show more/ }),
    ).not.toBeInTheDocument();
  });

  it('an OMR scan opens its result page', async () => {
    store.dispatch(
      recordScan({
        scanId: 'scan-1',
        testName: 'SSC CGL Tier 1',
        score: 120,
        maxScore: 200,
        correct: 32,
        wrong: 8,
        unattempted: 10,
        accuracy: 80,
        scannedAt: Date.now(),
      }),
    );
    const { router } = open();
    await userEvent.click(screen.getByRole('tab', { name: 'OMR Scans' }));
    await userEvent.click(
      screen.getByRole('button', { name: /SSC CGL Tier 1/ }),
    );
    expect(where(router)).toBe('/omr/result/scan-1');
  });
});
