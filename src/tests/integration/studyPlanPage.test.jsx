import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { logout } from '@/features/auth/store/authSlice';
import StudyPlanPage from '@/features/plan/pages/StudyPlanPage';
import { store } from '@/store';
import { loadExamData } from '../utils/examData';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import { setPlan, where } from '../utils/session';

// Port of mobile studyPlanScreen.test.jsx.
const open = () =>
  renderWithRealStore(<StudyPlanPage />, { entries: ['/', '/plan'], index: 1 });

describe('Study plan page', () => {
  beforeEach(async () => {
    store.dispatch(logout());
    await loadExamData();
  }, 15000);

  it("Free: today's basic plan, a Pro teaser, and a task opens its page", async () => {
    setPlan('free');
    const { router } = open();
    expect(await screen.findByText('Basic daily plan')).toBeInTheDocument();
    expect(screen.getByText(/^0 of \d+ done$/)).toBeInTheDocument();
    expect(
      screen.getByText('Plan built around your weak topics'),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: 'Regenerate plan' }),
    ).not.toBeInTheDocument();

    const study = screen.getAllByRole('link', { name: /^Study: / })[0];
    await userEvent.click(study);
    expect(where(router)).toMatch(/^\/topics\//);
  });

  it('Free: the week view is a Pro teaser', async () => {
    setPlan('free');
    const { router } = open();
    await userEvent.click(
      await screen.findByRole('tab', { name: 'This week' }),
    );
    await userEvent.click(
      screen.getByRole('button', { name: /Weekly study plan/ }),
    );
    expect(where(router)).toBe('/membership?feature=studyPlanner');
  });

  it('Pro: the personal planner with a week view and regenerate', async () => {
    setPlan('pro', { features: { studyPlanner: true } });
    open();
    expect(await screen.findByText('Personal planner')).toBeInTheDocument();
    expect(
      screen.queryByText('Plan built around your weak topics'),
    ).not.toBeInTheDocument();
    const before = store.getState().plan.version;
    await userEvent.click(
      screen.getByRole('button', { name: 'Regenerate plan' }),
    );
    expect(store.getState().plan.version).not.toBe(before);

    await userEvent.click(screen.getByRole('tab', { name: 'This week' }));
    expect(
      screen.getByRole('heading', { name: 'Today', level: 2 }),
    ).toBeInTheDocument();
    expect(screen.getAllByRole('heading', { level: 2 })).toHaveLength(7);
  });
});
