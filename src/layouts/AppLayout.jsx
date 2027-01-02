import { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { Outlet } from 'react-router-dom';
import OfflineBanner from '@/components/common/OfflineBanner';
import BottomBar from '@/components/layout/BottomBar';
import Sidebar from '@/components/layout/Sidebar';
import TopBar from '@/components/layout/TopBar';
import { fetchNotifications } from '@/features/notifications/store/notificationsSlice';
import useReminderSync from '@/features/settings/hooks/useReminderSync';
import useEntitlementRefresh from '@/hooks/useEntitlementRefresh';
import useReconnectSync from '@/hooks/useReconnectSync';

// Logged-in shell. >= 1024 px: permanent sidebar. Below: hamburger drawer + bottom tabs.
// (Replaces the mobile AppStack chrome: SidebarProvider + AppBottomBar + OfflineBanner.)
export default function AppLayout() {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const dispatch = useDispatch();

  // Send what was queued offline (study sessions, a mock's rank) when the connection returns.
  useReconnectSync();

  // A plan bought elsewhere, or one that expired, is picked up when the student returns to the tab.
  useEntitlementRefresh();

  // Study and streak reminders follow the Settings switches (in-tab until Web Push exists).
  useReminderSync();

  // So the bell shows what is waiting without opening the list first.
  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  // While the drawer is open only the drawer scrolls; the page behind it stays put.
  useEffect(() => {
    if (!drawerOpen) return undefined;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    // Rotating to a wide screen hides the drawer, so close it and release the page.
    const wide = window.matchMedia?.('(min-width: 1024px)');
    const close = e => e.matches && setDrawerOpen(false);
    wide?.addEventListener?.('change', close);
    return () => {
      wide?.removeEventListener?.('change', close);
      document.body.style.overflow = previous;
    };
  }, [drawerOpen]);

  return (
    <div className="flex min-h-dvh bg-slate-50">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 border-r border-slate-200 lg:block">
        <Sidebar />
      </aside>

      {drawerOpen ? (
        <div
          className="fixed inset-0 z-40 touch-none lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Menu">
          <button
            type="button"
            aria-label="Close menu"
            className="animate-drawer-fade absolute inset-0 bg-slate-900/40 motion-reduce:animate-none"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="animate-drawer-in absolute inset-y-0 left-0 w-72 max-w-[85vw] touch-pan-y shadow-xl motion-reduce:animate-none [&>nav]:overscroll-contain">
            <Sidebar onNavigate={() => setDrawerOpen(false)} />
          </aside>
        </div>
      ) : null}

      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar onMenu={() => setDrawerOpen(true)} />
        <OfflineBanner />
        <main className="flex-1 pb-[calc(3.5rem+1px+env(safe-area-inset-bottom))] lg:pb-0">
          <Outlet />
        </main>
      </div>
      <BottomBar />
    </div>
  );
}
