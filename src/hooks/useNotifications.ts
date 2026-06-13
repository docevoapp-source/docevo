import { useCallback, useEffect, useMemo, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import type { Notification as AppNotification } from '../types';
import { getNotifications, markNotificationRead } from '../services/database';
import { useTenantContext } from '../context/TenantContext';

export const useNotifications = () => {
  const { tenantId } = useTenantContext();
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetch = useCallback(() => {
    setLoading(true);
    getNotifications(tenantId)
      .then(setNotifications)
      .catch(() => setNotifications([]))
      .finally(() => setLoading(false));
  }, [tenantId, refreshKey]);

  useEffect(() => { fetch(); }, [fetch]);

  useFocusEffect(useCallback(() => { fetch(); }, [fetch]));

  const refresh = useCallback(() => setRefreshKey((k) => k + 1), []);

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.readAt).length,
    [notifications],
  );

  const markRead = useCallback(async (id: string) => {
    await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, readAt: new Date().toISOString() } : n)),
    );
  }, []);

  const markAllRead = useCallback(async () => {
    const unread = notifications.filter((n) => !n.readAt);
    await Promise.all(unread.map((n) => markNotificationRead(n.id)));
    setNotifications((prev) =>
      prev.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() })),
    );
  }, [notifications]);

  return { notifications, unreadCount, loading, refresh, markRead, markAllRead };
};
