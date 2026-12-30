import { SUPPORT } from '@/config/brand';
import { APP_VERSION } from '@/config/env';
import { showAlert } from '@/services/alerts/alertStore';
import { openUrl } from '@/services/links/openUrl';
import { buildMailto, buildSupportBody } from '../utils/support';

// "Windows", "Android", "iPhone"... from the user agent: only to help support reproduce a
// problem, never for anything the app decides.
const platformName = () => {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const known = [
    [/Android/i, 'Android'],
    [/iPhone|iPad|iPod/i, 'iOS'],
    [/Windows/i, 'Windows'],
    [/Mac OS X|Macintosh/i, 'macOS'],
    [/CrOS/i, 'ChromeOS'],
    [/Linux/i, 'Linux'],
  ];
  return known.find(([test]) => test.test(ua))?.[1] ?? 'Unknown';
};

const browserName = () => {
  const ua = typeof navigator === 'undefined' ? '' : navigator.userAgent;
  const known = [
    [/Edg\//, 'Edge'],
    [/OPR\//, 'Opera'],
    [/Firefox\//, 'Firefox'],
    [/Chrome\//, 'Chrome'],
    [/Safari\//, 'Safari'],
  ];
  return known.find(([test]) => test.test(ua))?.[1] ?? 'Browser';
};

// Opens the student's mail app with a ready-made message to support. Web change from mobile:
// a browser cannot tell whether a mail app opened, so the address is always shown in a
// toast as well, for students with no mail app set up.
export const openSupportEmail = async ({ subject, lead, profile } = {}) => {
  const url = buildMailto({
    email: SUPPORT.email,
    subject: subject ?? 'epadh.ai support',
    body: buildSupportBody({
      lead,
      version: APP_VERSION,
      platform: `Web (${platformName()})`,
      osVersion: browserName(),
      userName: profile?.name,
      mobile: profile?.mobile,
    }),
  });
  try {
    openUrl(url);
  } catch {
    // ignored: the toast below has the address
  }
  showAlert(
    'Opening your email app',
    `If nothing opens, write to us at ${SUPPORT.email}. We reply ${SUPPORT.replyTime}.`,
    null,
    { icon: 'mail' },
  );
};
