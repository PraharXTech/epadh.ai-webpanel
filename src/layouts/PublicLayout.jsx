import { Outlet } from 'react-router-dom';
import OfflineBanner from '@/components/common/OfflineBanner';

// Pages anyone can open, logged in or not: Terms and Privacy (login and OTP bring their own
// AuthLayout). Long documents, so the content starts at the top.
export default function PublicLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-sky-50">
      <OfflineBanner />
      <main className="flex flex-1 justify-center p-4">
        <Outlet />
      </main>
    </div>
  );
}
