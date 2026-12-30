import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Toaster } from 'react-hot-toast';
import AlertHost from '@/app/AlertHost';
import { logout } from '@/features/auth/store/authSlice';
import PrivacyPage from '@/features/legal/pages/PrivacyPage';
import TermsPage from '@/features/legal/pages/TermsPage';
import HelpSupportPage from '@/features/support/pages/HelpSupportPage';
import { openUrl } from '@/services/links/openUrl';
import { store } from '@/store';
import { renderWithRealStore } from '../utils/renderWithRealStore';
import { setPlan, where } from '../utils/session';

// Port of mobile helpAndLegalScreens.test.jsx. The mail app is opened through openUrl,
// replaced here (jsdom cannot follow a mailto: link).
vi.mock('@/services/links/openUrl', () => ({ openUrl: vi.fn() }));

const open = (ui, path) =>
  renderWithRealStore(
    <>
      <AlertHost />
      <Toaster />
      {ui}
    </>,
    { entries: ['/', path], index: 1 },
  );

describe('Help & support page', () => {
  beforeEach(() => {
    store.dispatch(logout());
    setPlan('free');
    vi.clearAllMocks();
  });

  it('lists the questions and opens an answer with its link', async () => {
    const { router } = open(<HelpSupportPage />, '/help');
    expect(screen.getByText('Frequently asked')).toBeInTheDocument();
    expect(
      screen.queryByText(/Wait a few minutes and reopen the app/),
    ).not.toBeInTheDocument();

    const question = screen.getByRole('button', {
      name: 'Money was deducted but Pro is not active',
    });
    expect(question).toHaveAttribute('aria-expanded', 'false');
    await userEvent.click(question);
    expect(question).toHaveAttribute('aria-expanded', 'true');
    expect(
      screen.getByText(/Wait a few minutes and reopen the app/),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('link', { name: 'Payment history' }),
    );
    expect(where(router)).toBe('/membership/payments');
  });

  it('search narrows the list and shows an empty message when nothing matches', async () => {
    open(<HelpSupportPage />, '/help');
    const search = screen.getByRole('searchbox', { name: 'Search for help' });
    await userEvent.type(search, 'refund');
    expect(screen.getByText('Can I get a refund?')).toBeInTheDocument();
    expect(screen.queryByText('How do I log in?')).not.toBeInTheDocument();
    expect(screen.getByText(/^Results \(/)).toBeInTheDocument();

    await userEvent.clear(search);
    await userEvent.type(search, 'qqqzzz');
    expect(screen.getByText(/No answers for/)).toBeInTheDocument();
  });

  it('a topic chip filters the questions', async () => {
    open(<HelpSupportPage />, '/help');
    await userEvent.click(
      within(screen.getByRole('group', { name: 'Topic' })).getByRole('button', {
        name: 'Technical',
      }),
    );
    expect(
      screen.getByText('I am not getting notifications'),
    ).toBeInTheDocument();
    expect(screen.queryByText('How do I log in?')).not.toBeInTheDocument();
  });

  it('Email us opens the mail app addressed to support, with app details', async () => {
    open(<HelpSupportPage />, '/help');
    await userEvent.click(screen.getByRole('button', { name: /Email us/ }));
    const url = openUrl.mock.calls[0][0];
    expect(url).toMatch(/^mailto:support@epadh\.ai\?subject=/);
    expect(decodeURIComponent(url)).toContain('App version:');
    expect(decodeURIComponent(url)).toContain('Web (');
    // a browser cannot tell whether a mail app opened, so the address is always shown
    expect(
      await screen.findByText(/write to us at support@epadh.ai/),
    ).toBeInTheDocument();
  });

  it('Report a problem starts the mail with a question for the student', async () => {
    open(<HelpSupportPage />, '/help');
    await userEvent.click(
      screen.getByRole('button', { name: /Report a problem/ }),
    );
    const url = decodeURIComponent(openUrl.mock.calls[0][0]);
    expect(url).toContain('Problem report');
    expect(url).toContain('What went wrong?');
  });

  it('links to Terms and Privacy', () => {
    open(<HelpSupportPage />, '/help');
    expect(
      screen.getByRole('link', { name: 'Terms & conditions' }),
    ).toHaveAttribute('href', '/terms');
    expect(
      screen.getByRole('link', { name: 'Privacy policy' }),
    ).toHaveAttribute('href', '/privacy');
  });
});

describe('Terms and Privacy pages', () => {
  it('Terms shows the title, numbered sections and a way to reach us', async () => {
    open(<TermsPage />, '/terms');
    expect(
      screen.getByRole('heading', { name: 'Terms & Conditions', level: 1 }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Last updated/)).toBeInTheDocument();
    expect(
      screen.getByRole('heading', { name: /Payments, renewals and refunds/ }),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole('button', { name: /Questions\? Write to us/ }),
    );
    expect(decodeURIComponent(openUrl.mock.calls.at(-1)[0])).toContain(
      'Question about: Terms & Conditions',
    );
  });

  it('Privacy shows what is collected and the AI notice', () => {
    open(<PrivacyPage />, '/privacy');
    expect(
      screen.getByRole('heading', { name: 'Privacy Policy', level: 1 }),
    ).toBeInTheDocument();
    ['What we collect', 'AI features', 'Your choices'].forEach(name =>
      expect(
        screen.getByRole('heading', { name: new RegExp(`^\\d+\\. ${name}$`) }),
      ).toBeInTheDocument(),
    );
  });
});
