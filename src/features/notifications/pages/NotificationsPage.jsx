import { useEffect, useMemo, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import AppIcon from '@/components/common/AppIcon';
import FilterBar from '@/components/common/FilterBar';
import NoticeBanner from '@/components/common/NoticeBanner';
import ScreenHeader from '@/components/common/ScreenHeader';
import ScreenLoader from '@/components/common/ScreenLoader';
import Chip from '@/components/ui/Chip';
import { linkPath } from '@/routes/screenPaths';
import { showAlert } from '@/services/alerts/alertStore';
import {
  selectNotifications,
  selectNotificationsStatus,
  selectUnreadNotificationCount,
} from '@/store/selectors/notificationSelectors';
import NotificationRow from '../components/NotificationRow';
import {
  clearNotifications,
  dismissNotification,
  fetchNotifications,
  markAllRead,
  openNotification,
} from '../store/notificationsSlice';
import {
  FILTERS,
  TYPE_FILTERS,
  applyFilter,
  groupByDay,
} from '../utils/notifications';

// Notification centre (mobile plan.md 5.19): what the server and the app have told the
// student, newest first, grouped by day. Clicking one marks it read and opens its page (the
// link names a mobile screen; routes/screenPaths turns it into a URL). Mobile refreshed by
// pulling down; the web has a Refresh button.
export default function NotificationsPage() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectNotifications);
  const status = useSelector(selectNotificationsStatus);
  const unread = useSelector(selectUnreadNotificationCount);
  const [filter, setFilter] = useState('all');
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');

  useEffect(() => {
    dispatch(fetchNotifications());
  }, [dispatch]);

  const sections = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matches = applyFilter(items, filter).filter(
      n =>
        (!type || n.type === type) &&
        (!needle || `${n.title} ${n.body}`.toLowerCase().includes(needle)),
    );
    return groupByDay(matches);
  }, [items, filter, query, type]);
  const filtering = Boolean(query || type);

  const open = item => {
    dispatch(openNotification(item.id));
    const path = linkPath(item.link);
    if (path) {
      navigate(path);
    }
  };

  const confirmClear = () =>
    showAlert(
      'Clear all notifications?',
      'They will be removed from this list.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Clear all',
          style: 'destructive',
          onPress: () => dispatch(clearNotifications()),
        },
      ],
      { tone: 'warning', icon: 'trash' },
    );

  const loadingFirst = status === 'loading' && items.length === 0;

  return (
    <div className="app-page pb-3 lg:pb-8">
      <ScreenHeader
        title="Notifications"
        subtitle={unread > 0 ? `${unread} unread` : 'You are all caught up'}
        right={
          <div className="flex items-center gap-1">
            {unread > 0 ? (
              <button
                type="button"
                onClick={() => dispatch(markAllRead())}
                title="Mark all read"
                className="rounded-full p-2 text-xs font-bold whitespace-nowrap text-blue-600 hover:bg-blue-50 sm:px-3">
                <AppIcon
                  name="check"
                  size={18}
                  color="#2563eb"
                  className="sm:hidden"
                />
                <span className="sr-only sm:not-sr-only">Mark all read</span>
              </button>
            ) : null}
            <button
              type="button"
              onClick={() => dispatch(fetchNotifications())}
              disabled={status === 'loading'}
              aria-label="Refresh notifications"
              title="Refresh"
              className="rounded-full p-2 hover:bg-slate-100 disabled:opacity-50">
              <AppIcon
                name="rotate-ccw"
                size={18}
                color="#2563eb"
                className={status === 'loading' ? 'animate-spin' : ''}
              />
            </button>
          </div>
        }
      />

      {status === 'failed' ? (
        <NoticeBanner
          message="Couldn't refresh. Showing your saved notifications."
          actionLabel="Retry"
          onAction={() => dispatch(fetchNotifications())}
        />
      ) : null}

      <div className="px-4">
        {items.length > 0 ? (
          <FilterBar
            className="mb-3"
            query={query}
            onQuery={setQuery}
            placeholder="Search notifications"
            selects={[
              {
                label: 'Type',
                value: type,
                onChange: setType,
                options: TYPE_FILTERS,
              },
            ]}
          />
        ) : null}
        <div
          role="group"
          aria-label="Show"
          className="mb-3 flex flex-wrap gap-2">
          {FILTERS.map(f => (
            <Chip
              key={f.id}
              selected={f.id === filter}
              onClick={() => setFilter(f.id)}>
              {f.id === 'unread' && unread > 0 ? `Unread (${unread})` : f.label}
            </Chip>
          ))}
        </div>

        {loadingFirst ? (
          <ScreenLoader />
        ) : sections.length === 0 ? (
          <div className="flex flex-col items-center px-4 pt-12 text-center sm:px-8 sm:pt-16">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-slate-100">
              <AppIcon name="bell" size={24} color="#94a3b8" />
            </span>
            <p className="mt-3 max-w-sm text-sm text-slate-500">
              {filtering
                ? 'No notifications match your filters.'
                : filter === 'unread'
                  ? 'No unread notifications.'
                  : 'No notifications yet. Reminders, new tests and payment updates show up here.'}
            </p>
          </div>
        ) : (
          <>
            {sections.map(section => (
              <section key={section.title} className="mb-4">
                <h2 className="mb-2 ml-1 text-xs font-bold tracking-wider text-slate-500 uppercase">
                  {section.title}
                </h2>
                <ul className="grid grid-cols-1 gap-2 xl:grid-cols-2">
                  {section.data.map(item => (
                    <NotificationRow
                      key={item.id}
                      item={item}
                      onPress={open}
                      onDismiss={n => dispatch(dismissNotification(n.id))}
                    />
                  ))}
                </ul>
              </section>
            ))}
            <div className="mt-2 flex justify-center">
              <button
                type="button"
                onClick={confirmClear}
                className="rounded-full px-3 py-2 text-xs font-semibold text-slate-500 hover:bg-slate-100">
                Clear all
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
