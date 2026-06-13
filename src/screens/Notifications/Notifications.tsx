// ──────────────────────────────────────────────
// Docevo — Notifications (N-01)
// ──────────────────────────────────────────────
// Matches designs/stitch/notifications.html:
// inline back row + "Notifications" title + Clear
// action, then "Today"/"Earlier" sections of
// notification cards (48px tinted icon tile, title +
// timestamp, two-line body).
// ──────────────────────────────────────────────

import React, { useCallback, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

import { colors, typography, spacing, radii } from '../../theme/tokens';
import { DetailHeader } from './components/DetailHeader';
import { useNotifications } from '../../hooks/useNotifications';
import { relativeTime } from '../../utils/format';

// ── Types ─────────────────────────────────────

type IoniconsName = React.ComponentProps<typeof Ionicons>['name'];

interface NotificationItem {
  id: string;
  icon: IoniconsName;
  iconBg: string;
  iconColor: string;
  title: string;
  time: string;
  body: string;
  muted?: boolean;
}

interface NotificationSection {
  key: string;
  label: string;
  items: NotificationItem[];
}

// ── Helpers ───────────────────────────────────

const NOTIF_TYPE_ICONS: Record<string, { icon: IoniconsName; iconBg: string; iconColor: string }> = {
  trial_warning: { icon: 'time-outline', iconBg: colors.PRIMARY + '1A', iconColor: colors.PRIMARY },
  pdf_exported: { icon: 'document-text-outline', iconBg: colors.STATUS_FINAL + '1A', iconColor: colors.STATUS_FINAL },
  draft_stale: { icon: 'create-outline', iconBg: colors.SURFACE_2, iconColor: colors.INK_2 },
  collaborator_added: { icon: 'people-outline', iconBg: colors.STATUS_SHARED + '1A', iconColor: colors.STATUS_SHARED },
};

const DEFAULT_ICON = { icon: 'notifications-outline' as IoniconsName, iconBg: colors.SURFACE_2, iconColor: colors.INK_2 };

const isToday = (dateStr: string): boolean => {
  const d = new Date(dateStr);
  const now = new Date();
  return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth() && d.getDate() === now.getDate();
};

// ── Sub-components ────────────────────────────

interface NotificationCardProps {
  item: NotificationItem;
  onPress: () => void;
}

const NotificationCard = ({ item, onPress }: NotificationCardProps) => (
  <TouchableOpacity
    style={[styles.card, item.muted && styles.cardMuted]}
    activeOpacity={0.85}
    onPress={onPress}
    accessibilityRole="button"
    accessibilityLabel={item.title}
  >
    <View style={[styles.iconTile, { backgroundColor: item.iconBg }]}>
      <Ionicons name={item.icon} size={24} color={item.iconColor} />
    </View>
    <View style={styles.cardBody}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardTitle} numberOfLines={1}>
          {item.title}
        </Text>
        <Text style={styles.cardTime}>{item.time}</Text>
      </View>
      <Text style={styles.cardText} numberOfLines={2}>
        {item.body}
      </Text>
    </View>
  </TouchableOpacity>
);

// ── Screen ────────────────────────────────────

const Notifications = () => {
  const navigation = useNavigation();
  const { notifications, markRead, markAllRead } = useNotifications();

  const sections = useMemo((): NotificationSection[] => {
    const todayItems: NotificationItem[] = [];
    const earlierItems: NotificationItem[] = [];

    for (const n of notifications) {
      const typeStyle = NOTIF_TYPE_ICONS[n.type] ?? DEFAULT_ICON;
      const title = typeof n.payload.title === 'string' ? n.payload.title : n.type;
      const body = typeof n.payload.body === 'string' ? n.payload.body : '';

      const item: NotificationItem = {
        id: n.id,
        icon: typeStyle.icon,
        iconBg: typeStyle.iconBg,
        iconColor: typeStyle.iconColor,
        title,
        time: relativeTime(n.createdAt),
        body,
        muted: n.readAt !== null,
      };

      if (isToday(n.createdAt)) {
        todayItems.push(item);
      } else {
        earlierItems.push(item);
      }
    }

    const result: NotificationSection[] = [];
    if (todayItems.length > 0) result.push({ key: 'today', label: 'Today', items: todayItems });
    if (earlierItems.length > 0) result.push({ key: 'earlier', label: 'Earlier', items: earlierItems });
    return result;
  }, [notifications]);

  const handleOpen = useCallback((id: string) => {
    void markRead(id);
  }, [markRead]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <DetailHeader
        title="Notifications"
        onBack={() => navigation.goBack()}
        actionLabel="Clear"
        onActionPress={() => { void markAllRead(); }}
      />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {sections.length === 0 && (
          <View style={styles.emptyState}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.INK_3} />
            <Text style={styles.emptyTitle}>No notifications yet</Text>
          </View>
        )}
        {sections.map((section) => (
          <View key={section.key} style={styles.section}>
            <Text style={styles.sectionLabel}>{section.label.toUpperCase()}</Text>
            <View style={styles.cardList}>
              {section.items.map((item) => (
                <NotificationCard
                  key={item.id}
                  item={item}
                  onPress={() => handleOpen(item.id)}
                />
              ))}
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Notifications;

// ── Styles ────────────────────────────────────

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.BG,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: spacing.SCREEN_GUTTER,
    paddingTop: spacing.LG,
    paddingBottom: spacing.XXL,
  },
  section: {
    marginBottom: spacing.LG,
  },
  sectionLabel: {
    fontSize: typography.CAPTION,
    fontWeight: '600',
    color: colors.INK_3,
    letterSpacing: 1.5,
    marginBottom: spacing.BASE,
    marginLeft: spacing.XS,
  },
  cardList: {
    gap: spacing.MD,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.BASE,
    backgroundColor: colors.SURFACE,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.BORDER,
    padding: 20,
  },
  cardMuted: {
    opacity: 0.7,
  },
  iconTile: {
    width: 48,
    height: 48,
    borderRadius: radii.INPUT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardBody: {
    flex: 1,
    minWidth: 0,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'baseline',
    gap: spacing.SM,
    marginBottom: spacing.XS,
  },
  cardTitle: {
    flex: 1,
    fontSize: 16,
    fontWeight: '600',
    color: colors.INK,
  },
  cardTime: {
    fontSize: typography.MICRO,
    fontWeight: '500',
    color: colors.INK_3,
  },
  cardText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.INK_2,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.XXL * 2,
  },
  emptyTitle: {
    fontSize: typography.BODY_STRONG,
    fontWeight: '600',
    color: colors.INK_3,
    marginTop: spacing.BASE,
  },
});
