import { act, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Provider } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { Outlet } from 'react-router-dom';
import { apiClient } from '@/api/client';
import AlertHost from '@/app/AlertHost';
import { logout } from '@/features/auth/store/authSlice';
import { PLANS } from '@/features/membership/services/membershipService';
import CheckoutPage from '@/features/membership/pages/CheckoutPage';
import PaymentProcessingPage from '@/features/membership/pages/PaymentProcessingPage';
import PaymentSuccessPage from '@/features/membership/pages/PaymentSuccessPage';
import MembershipPage from '@/features/membership/pages/MembershipPage';
import { fetchMe } from '@/features/user/store/userSlice';
import useEntitlementRefresh from '@/hooks/useEntitlementRefresh';
import { PATHS, PATTERNS } from '@/routes/routePaths';
import { store } from '@/store';
import { selectEntitlements } from '@/store/selectors/userSelectors';
import { renderWithRealStore } from '../utils/renderWithRealStore';

// The real-API branch of the payment flow (what runs once the backend exists): Razorpay's
// payment window is a fake with the same surface, the server is a stubbed apiClient. Checks
// what is sent, that the window's result (not the app) decides nothing until the server has
// verified it, and the tab-focus refresh of the plan.
const env = vi.hoisted(() => ({ USE_MOCK_API: false }));
vi.mock('@/config/env', async importOriginal => ({
  ...(await importOriginal()),
  get USE_MOCK_API() {
    return env.USE_MOCK_API;
  },
}));

const SLOW = { timeout: 5000 };
const ORDER = {
  orderId: 'order_real_1',
  amount: 14900,
  currency: 'INR',
  keyId: 'rzp_test_abc',
  planId: 'pro-monthly',
};
const PRO = {
  plan: 'pro',
  validTill: '2099-01-01T00:00:00.000Z',
  features: { weakTopics: true },
};
const RECEIPT = {
  id: 'order_real_1',
  planId: 'pro-monthly',
  planName: 'Pro Monthly',
  amount: 149,
  currency: 'INR',
  method: 'Card',
  transactionId: 'pay_real_9',
  paidAt: '2026-11-10T10:00:00.000Z',
};

// the fake payment window: remembers its options so a test can play the student's part
const razorpay = { instances: [], failedHandler: null };
class FakeRazorpay {
  constructor(options) {
    this.options = options;
    this.handlers = {};
    razorpay.instances.push(this);
  }
  on(event, handler) {
    this.handlers[event] = handler;
  }
  open() {
    this.opened = true;
  }
}
const windowNow = () => razorpay.instances.at(-1);

const routes = [
  {
    element: (
      <>
        <AlertHost />
        <Toaster />
        <Outlet />
      </>
    ),
    children: [
      { path: PATHS.membership, element: <MembershipPage /> },
      { path: PATTERNS.checkout, element: <CheckoutPage /> },
      { path: PATHS.paymentProcessing, element: <PaymentProcessingPage /> },
      { path: PATHS.paymentSuccess, element: <PaymentSuccessPage /> },
      { path: '*', element: <p>somewhere else</p> },
    ],
  },
];
const at = (...entries) =>
  renderWithRealStore(null, { routes, entries, index: entries.length - 1 });
const where = router => router.state.location.pathname;

let post;
let get;
beforeEach(() => {
  env.USE_MOCK_API = false;
  razorpay.instances.length = 0;
  vi.stubGlobal('Razorpay', FakeRazorpay);
  window.Razorpay = FakeRazorpay;
  get = vi.spyOn(apiClient, 'get').mockImplementation(async url => {
    if (url === '/plans') return { data: PLANS };
    if (url === '/payments/history') return { data: [] };
    throw new Error(`unexpected GET ${url}`);
  });
  post = vi.spyOn(apiClient, 'post').mockImplementation(async url => {
    if (url === '/payments/orders') return { data: ORDER };
    if (url === '/payments/verify')
      return { data: { entitlements: PRO, receipt: RECEIPT } };
    throw new Error(`unexpected POST ${url}`);
  });
  store.dispatch(logout());
  act(() => {
    store.dispatch({
      type: fetchMe.fulfilled.type,
      payload: {
        profile: {
          id: 'u1',
          name: 'Asha',
          mobile: '9876543210',
          email: 'a@x.in',
        },
        selectedExamId: 'pet',
        entitlements: { plan: 'free', validTill: null, features: {} },
      },
    });
  });
});
afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  delete window.Razorpay;
  vi.useRealTimers();
});

const verifyCalls = () =>
  post.mock.calls.filter(([url]) => url === '/payments/verify');

describe('payment flow with the real API', () => {
  it('creates the order on the server and opens the payment window with the student filled in', async () => {
    at('/membership/checkout/pro-monthly');
    await waitFor(() => expect(windowNow()?.opened).toBe(true), SLOW);

    expect(post).toHaveBeenCalledWith('/payments/orders', {
      planId: 'pro-monthly',
      idempotencyKey: expect.any(String),
    });
    const { options } = windowNow();
    expect(options).toMatchObject({
      key: 'rzp_test_abc',
      order_id: 'order_real_1',
      amount: 14900,
      currency: 'INR',
      name: 'epadh.ai',
      prefill: { name: 'Asha', contact: '+919876543210', email: 'a@x.in' },
    });
    expect(
      screen.getByText('Complete the payment in the payment window.'),
    ).toBeInTheDocument();
    // nothing is verified, and nothing unlocked, until the window reports back
    expect(verifyCalls()).toHaveLength(0);
    expect(selectEntitlements(store.getState()).plan).toBe('free');
  });

  it('sends the payment id and signature to the server, and only then unlocks Pro', async () => {
    const { router } = at('/membership/checkout/pro-monthly');
    await waitFor(() => expect(windowNow()?.opened).toBe(true), SLOW);

    act(() =>
      windowNow().options.handler({
        razorpay_payment_id: 'pay_real_9',
        razorpay_order_id: 'order_real_1',
        razorpay_signature: 'sig_abc',
      }),
    );
    await waitFor(
      () => expect(where(router)).toBe('/membership/success'),
      SLOW,
    );

    expect(verifyCalls()).toEqual([
      [
        '/payments/verify',
        {
          orderId: 'order_real_1',
          planId: 'pro-monthly',
          paymentId: 'pay_real_9',
          signature: 'sig_abc',
        },
      ],
    ]);
    expect(selectEntitlements(store.getState()).plan).toBe('pro');
    expect(await screen.findByText('#pay_real_9')).toBeInTheDocument();
    expect(screen.getByText('Card')).toBeInTheDocument();
  });

  it('closing the window counts as cancelled and never reaches the server', async () => {
    const { router } = at('/membership/checkout/pro-monthly');
    await waitFor(() => expect(windowNow()?.opened).toBe(true), SLOW);

    act(() => windowNow().options.modal.ondismiss());
    const dialog = await screen.findByRole(
      'dialog',
      { name: 'Payment cancelled' },
      SLOW,
    );
    expect(verifyCalls()).toHaveLength(0);
    expect(selectEntitlements(store.getState()).plan).toBe('free');
    expect(store.getState().membership.pendingOrder).toBeNull();

    await userEvent.click(
      within(dialog).getByRole('button', { name: 'Try again' }),
    );
    await waitFor(() =>
      expect(where(router)).toBe('/membership/checkout/pro-monthly'),
    );
    await waitFor(() => expect(razorpay.instances.length).toBe(2), SLOW); // a fresh window
  });

  it('a refused payment is explained and the window stays open for another try', async () => {
    const { router } = at('/membership/checkout/pro-monthly');
    await waitFor(() => expect(windowNow()?.opened).toBe(true), SLOW);

    act(() =>
      windowNow().handlers['payment.failed']({
        error: { description: 'Your bank declined the payment' },
      }),
    );
    expect(
      await screen.findByText('Your bank declined the payment'),
    ).toBeInTheDocument();
    expect(where(router)).toBe('/membership/checkout/pro-monthly');
  });

  it('a server that refuses the verification ends in a failure dialog and no Pro', async () => {
    post.mockImplementation(async url => {
      if (url === '/payments/orders') return { data: ORDER };
      throw Object.assign(new Error('Request failed'), {
        response: { data: { message: 'Signature mismatch' } },
      });
    });
    at('/membership/checkout/pro-monthly');
    await waitFor(() => expect(windowNow()?.opened).toBe(true), SLOW);
    act(() =>
      windowNow().options.handler({
        razorpay_payment_id: 'pay_x',
        razorpay_signature: 'bad',
      }),
    );
    const dialog = await screen.findByRole(
      'dialog',
      { name: 'Payment failed' },
      SLOW,
    );
    expect(dialog).toHaveTextContent(/Request failed|Signature mismatch/);
    expect(selectEntitlements(store.getState()).plan).toBe('free');
  });

  it('says so when the payment window cannot load, and offers to try again', async () => {
    delete window.Razorpay;
    const scripts = [];
    const append = document.head.appendChild.bind(document.head);
    vi.spyOn(document.head, 'appendChild').mockImplementation(node => {
      if (node.tagName === 'SCRIPT') {
        scripts.push(node);
        setTimeout(() => node.onerror?.(new Event('error')), 0);
        return node;
      }
      return append(node);
    });
    at('/membership/checkout/pro-monthly');
    expect(
      await screen.findByText(/Could not load the payment window/, {}, SLOW),
    ).toBeInTheDocument();
    expect(scripts[0].src).toBe('https://checkout.razorpay.com/v1/checkout.js');

    // the connection is back: the script "loads" and defines Razorpay
    document.head.appendChild.mockImplementation(node => {
      if (node.tagName === 'SCRIPT') {
        window.Razorpay = FakeRazorpay;
        setTimeout(() => node.onload?.(), 0);
        return node;
      }
      return append(node);
    });
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(windowNow()?.opened).toBe(true), SLOW);
  });
});

describe('plan refresh when the tab is shown again', () => {
  const Probe = () => {
    useEntitlementRefresh();
    return null;
  };
  const showTab = state => {
    Object.defineProperty(document, 'visibilityState', {
      configurable: true,
      get: () => state,
    });
    document.dispatchEvent(new Event('visibilitychange'));
  };
  const mountProbe = () =>
    render(
      <Provider store={store}>
        <Probe />
      </Provider>,
    );
  const meCalls = () => get.mock.calls.filter(([url]) => url === '/me').length;
  const farFuture = async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(Date.now() + 5 * 60 * 1000);
  };

  beforeEach(() => {
    get.mockImplementation(async url => {
      if (url === '/me') {
        return {
          data: {
            profile: { id: 'u1', name: 'Asha', mobile: '9876543210' },
            selectedExamIds: null,
            entitlements: PRO,
          },
        };
      }
      throw new Error(`unexpected GET ${url}`);
    });
  });
  afterEach(() => showTab('visible'));

  it('re-reads the plan from the server when the student comes back', async () => {
    mountProbe();
    await farFuture();
    act(() => showTab('hidden'));
    act(() => showTab('visible'));
    await waitFor(() => expect(meCalls()).toBe(1));
    await waitFor(() =>
      expect(selectEntitlements(store.getState()).plan).toBe('pro'),
    );
  });

  it('asks at most once a minute', async () => {
    mountProbe();
    act(() => showTab('hidden'));
    act(() => showTab('visible'));
    expect(meCalls()).toBe(0); // only just mounted
    await farFuture();
    act(() => showTab('visible'));
    act(() => showTab('visible'));
    await waitFor(() => expect(meCalls()).toBe(1));
  });

  it('does not ask while a payment is being confirmed', async () => {
    act(() => {
      store.dispatch({
        type: 'membership/startCheckout/pending',
        meta: { arg: 'pro-monthly', requestId: 'r' },
      });
    });
    mountProbe();
    await farFuture();
    act(() => showTab('visible'));
    expect(meCalls()).toBe(0);
  });

  it('does nothing with the mock API (its /me always says Free and would undo a mock purchase)', async () => {
    env.USE_MOCK_API = true;
    mountProbe();
    await farFuture();
    act(() => showTab('visible'));
    expect(meCalls()).toBe(0);
  });
});
