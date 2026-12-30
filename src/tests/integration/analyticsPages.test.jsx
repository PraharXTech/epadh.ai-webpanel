import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { logout } from '@/features/auth/store/authSlice';
import PerformancePage from '@/features/analytics/pages/PerformancePage';
import WeakTopicsPage from '@/features/analytics/pages/WeakTopicsPage';
import { store } from '@/store';
import { loadExamData } from '../utils/examData';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import {
  practiceEntry,
  restorePractice,
  setPlan,
  where,
} from '../utils/session';

// Port of mobile analyticsScreens.test.jsx, plus the web range filter and links.
const open = (Page, path) =>
  renderWithRealStore(<Page />, { entries: ['/', path], index: 1 });

const weakPercentage = () =>
  restorePractice({
    history: [
      practiceEntry('h1', 'Percentage', {
        topicId: 't-percentage',
        correct: 2,
        wrong: 8,
        score: 2,
        accuracy: 20,
      }),
    ],
  });

describe('Performance and Weak Topics pages', () => {
  beforeEach(async () => {
    store.dispatch(logout());
    await loadExamData();
  }, 15000);

  it('Free: summary numbers, and a Pro teaser instead of the breakdown', async () => {
    setPlan('free');
    const { router } = open(PerformancePage, '/performance');
    expect(
      screen.getByRole('heading', { name: 'Performance', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Tests taken')).toBeInTheDocument();
    expect(screen.getByText('Study activity, last 7 days')).toBeInTheDocument();
    expect(screen.getByText(/No tests in this period yet/)).toBeInTheDocument();
    expect(screen.queryByText('Strong topics')).not.toBeInTheDocument();

    await userEvent.click(
      screen.getByRole('button', { name: /Subject and topic breakdown/ }),
    );
    expect(where(router)).toBe('/membership?feature=weakTopics');
  });

  it('switches the time range', async () => {
    setPlan('free');
    weakPercentage();
    open(PerformancePage, '/performance');
    const range = screen.getByRole('group', { name: 'Time range' });
    const chips = within(range).getAllByRole('button');
    expect(chips.map(c => c.getAttribute('aria-pressed'))).toContain('true');
    expect(screen.getByText('Tests taken').previousSibling).toHaveTextContent(
      '1',
    );
    await userEvent.click(chips[chips.length - 1]);
    expect(chips[chips.length - 1]).toHaveAttribute('aria-pressed', 'true');
  });

  it('Pro: the subject breakdown and a link to weak topics', async () => {
    setPlan('pro', { features: { weakTopics: true } });
    weakPercentage();
    const { router } = open(PerformancePage, '/performance');
    expect(screen.getByText('Subjects')).toBeInTheDocument();
    expect(screen.getByText('Quantitative Aptitude')).toBeInTheDocument();
    expect(
      screen.getByText('Keep practising: topics at 80% or more show here.'),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('link', { name: 'See weak topics (1)' }),
    );
    expect(where(router)).toBe('/weak-topics');
  });

  it('Free: weak topics is a Pro teaser', async () => {
    setPlan('free');
    const { router } = open(WeakTopicsPage, '/weak-topics');
    await userEvent.click(
      screen.getByRole('button', {
        name: /Find the topics that cost you marks/,
      }),
    );
    expect(where(router)).toBe('/membership?feature=weakTopics');
  });

  it('Pro with no data: the "practise more" empty state', () => {
    setPlan('pro', { features: { weakTopics: true } });
    open(WeakTopicsPage, '/weak-topics');
    expect(screen.getByText(/Nothing weak so far/)).toBeInTheDocument();
  });

  it('Pro with a weak topic: lists it with revise, practice and ask links', () => {
    setPlan('pro', { features: { weakTopics: true } });
    weakPercentage();
    open(WeakTopicsPage, '/weak-topics');
    const card = screen.getByText('Percentage').closest('li');
    expect(within(card).getByText('20%')).toBeInTheDocument();
    expect(within(card).getByRole('link', { name: 'Revise' })).toHaveAttribute(
      'href',
      '/topics/t-percentage',
    );
    expect(
      within(card).getByRole('link', { name: 'Practice' }),
    ).toHaveAttribute('href', '/practice/t-percentage');
    expect(
      within(card).getByRole('link', { name: 'Ask epadh.ai' }),
    ).toHaveAttribute('href', '/ask?topicId=t-percentage&topicName=Percentage');
  });
});
