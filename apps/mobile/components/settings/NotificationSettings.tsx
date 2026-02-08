import { StyleSheet, View, Text, Switch, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

const HOURS = Array.from({ length: 24 }, (_, i) => i);

function formatTime(hour: number, minute: number): string {
  return `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
}

export function NotificationSettings() {
  const notifications = useSettingsStore((s) => s.notifications);
  const setNotifications = useSettingsStore((s) => s.setNotifications);
  const colors = useSettingsStore((s) => s.colors);

  const adjustHour = (delta: number) => {
    const newHour = (notifications.dailyReminderHour + delta + 24) % 24;
    setNotifications({ dailyReminderHour: newHour });
  };

  const toggleMinute = () => {
    setNotifications({
      dailyReminderMinute: notifications.dailyReminderMinute === 0 ? 30 : 0,
    });
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.title, { color: colors.text }]}>Bildirimler</Text>

      {/* Enable Notifications */}
      <View style={[styles.row, { borderBottomColor: colors.border }]}>
        <View style={styles.rowText}>
          <Ionicons name="notifications-outline" size={20} color={colors.textSecondary} />
          <View style={{ flex: 1 }}>
            <Text style={[styles.rowLabel, { color: colors.text }]}>Bildirimleri Aç</Text>
            <Text style={[styles.rowDesc, { color: colors.textTertiary }]}>
              Okuma hatırlatmaları ve seri uyarıları
            </Text>
          </View>
        </View>
        <Switch
          value={notifications.enabled}
          onValueChange={(enabled) => setNotifications({ enabled })}
          trackColor={{ false: colors.border, true: '#FF6B35' }}
          thumbColor="#fff"
        />
      </View>

      {/* Daily Reminder Time */}
      {notifications.enabled && (
        <View style={[styles.row, { borderBottomColor: colors.border }]}>
          <View style={styles.rowText}>
            <Ionicons name="time-outline" size={20} color={colors.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Günlük Hatırlatma</Text>
              <Text style={[styles.rowDesc, { color: colors.textTertiary }]}>
                Her gün belirlenen saatte hatırlatma
              </Text>
            </View>
          </View>
          <View style={styles.timePicker}>
            <TouchableOpacity
              style={[styles.timeBtn, { backgroundColor: colors.surfaceSecondary }]}
              onPress={() => adjustHour(-1)}
            >
              <Ionicons name="chevron-up" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
            <TouchableOpacity onPress={toggleMinute}>
              <Text style={styles.timeText}>
                {formatTime(notifications.dailyReminderHour, notifications.dailyReminderMinute)}
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.timeBtn, { backgroundColor: colors.surfaceSecondary }]}
              onPress={() => adjustHour(1)}
            >
              <Ionicons name="chevron-down" size={16} color={colors.textSecondary} />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Streak Warning */}
      {notifications.enabled && (
        <View style={styles.row}>
          <View style={styles.rowText}>
            <Ionicons name="flame-outline" size={20} color={colors.textSecondary} />
            <View style={{ flex: 1 }}>
              <Text style={[styles.rowLabel, { color: colors.text }]}>Seri Uyarısı</Text>
              <Text style={[styles.rowDesc, { color: colors.textTertiary }]}>
                Serinizi kaybetmek üzere olduğunuzda uyarı
              </Text>
            </View>
          </View>
          <Switch
            value={notifications.streakWarning}
            onValueChange={(streakWarning) => setNotifications({ streakWarning })}
            trackColor={{ false: colors.border, true: '#FF6B35' }}
            thumbColor="#fff"
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    marginBottom: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  rowText: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
    marginRight: 12,
  },
  rowLabel: {
    fontSize: 14,
    fontWeight: '600',
  },
  rowDesc: {
    fontSize: 11,
    marginTop: 2,
  },
  timePicker: {
    alignItems: 'center',
    gap: 2,
  },
  timeBtn: {
    width: 32,
    height: 20,
    borderRadius: 6,
    justifyContent: 'center',
    alignItems: 'center',
  },
  timeText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FF6B35',
    minWidth: 60,
    textAlign: 'center',
  },
});
