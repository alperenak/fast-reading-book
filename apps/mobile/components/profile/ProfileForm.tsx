import { useState, useEffect } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Image,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { Ionicons } from '@expo/vector-icons';
import { Profile } from '../../hooks/useProfile';
import { useSettingsStore } from '../../stores/settings-store';

interface ProfileFormProps {
  profile: Profile;
  saving: boolean;
  onSave: (updates: {
    display_name?: string;
    base_wpm?: number;
    daily_goal_minutes?: number;
    theme_preference?: 'light' | 'dark' | 'system';
  }) => Promise<{ error?: string }>;
  onAvatarPress: () => Promise<{ error?: string }>;
}

const DAILY_GOAL_OPTIONS = [5, 10, 15, 20, 30, 45, 60];
const THEME_OPTIONS: { value: 'light' | 'dark' | 'system'; label: string; icon: string }[] = [
  { value: 'light', label: 'Açık', icon: 'sunny' },
  { value: 'dark', label: 'Koyu', icon: 'moon' },
  { value: 'system', label: 'Sistem', icon: 'phone-portrait' },
];

export function ProfileForm({ profile, saving, onSave, onAvatarPress }: ProfileFormProps) {
  const colors = useSettingsStore((s) => s.colors);
  const [displayName, setDisplayName] = useState(profile.display_name || '');
  const [baseWpm, setBaseWpm] = useState(profile.base_wpm);
  const [dailyGoal, setDailyGoal] = useState(profile.daily_goal_minutes);
  const [theme, setTheme] = useState(profile.theme_preference);
  const [nameError, setNameError] = useState('');
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    setDisplayName(profile.display_name || '');
    setBaseWpm(profile.base_wpm);
    setDailyGoal(profile.daily_goal_minutes);
    setTheme(profile.theme_preference);
    setDirty(false);
  }, [profile]);

  function markDirty() {
    setDirty(true);
  }

  function validate(): boolean {
    const trimmed = displayName.trim();
    if (trimmed.length < 2) {
      setNameError('İsim en az 2 karakter olmalı');
      return false;
    }
    if (trimmed.length > 50) {
      setNameError('İsim en fazla 50 karakter olabilir');
      return false;
    }
    setNameError('');
    return true;
  }

  async function handleSave() {
    if (!validate()) return;

    const updates: Record<string, unknown> = {};
    const trimmedName = displayName.trim();

    if (trimmedName !== (profile.display_name || '')) updates.display_name = trimmedName;
    if (baseWpm !== profile.base_wpm) updates.base_wpm = baseWpm;
    if (dailyGoal !== profile.daily_goal_minutes) updates.daily_goal_minutes = dailyGoal;
    if (theme !== profile.theme_preference) updates.theme_preference = theme;

    if (Object.keys(updates).length === 0) {
      setDirty(false);
      return;
    }

    const { error } = await onSave(updates as any);
    if (error) {
      Alert.alert('Hata', error);
    } else {
      setDirty(false);
      Alert.alert('Başarılı', 'Profil güncellendi.');
    }
  }

  async function handleAvatarPress() {
    const { error } = await onAvatarPress();
    if (error) {
      Alert.alert('Hata', error);
    }
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.content}>
      {/* Avatar */}
      <TouchableOpacity style={styles.avatarContainer} onPress={handleAvatarPress}>
        {profile.avatar_url ? (
          <Image source={{ uri: profile.avatar_url }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatarPlaceholder, { backgroundColor: colors.border }]}>
            <Ionicons name="person" size={40} color={colors.textTertiary} />
          </View>
        )}
        <View style={[styles.avatarBadge, { backgroundColor: colors.primary, borderColor: colors.surface }]}>
          <Ionicons name="camera" size={14} color="#fff" />
        </View>
      </TouchableOpacity>

      {profile.email && (
        <Text style={[styles.email, { color: colors.textTertiary }]}>{profile.email}</Text>
      )}

      {/* Display Name */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.text }]}>Görünen Ad</Text>
        <TextInput
          style={[styles.input, { backgroundColor: colors.surfaceSecondary, borderColor: colors.border, color: colors.text }, nameError ? { borderColor: colors.error } : null]}
          value={displayName}
          onChangeText={(t) => {
            setDisplayName(t);
            setNameError('');
            markDirty();
          }}
          placeholder="Adınız"
          placeholderTextColor={colors.textTertiary}
          maxLength={50}
        />
        {nameError ? <Text style={[styles.errorText, { color: colors.error }]}>{nameError}</Text> : null}
      </View>

      {/* Base WPM */}
      <View style={styles.field}>
        <View style={styles.labelRow}>
          <Text style={[styles.label, { color: colors.text }]}>Temel Okuma Hızı</Text>
          <Text style={[styles.valueLabel, { color: colors.primary }]}>{baseWpm} KDK</Text>
        </View>
        <Slider
          style={styles.slider}
          minimumValue={100}
          maximumValue={800}
          step={10}
          value={baseWpm}
          onValueChange={(v) => {
            setBaseWpm(v);
            markDirty();
          }}
          minimumTrackTintColor={colors.primary}
          maximumTrackTintColor={colors.border}
          thumbTintColor={colors.primary}
        />
        <View style={styles.sliderLabels}>
          <Text style={[styles.sliderMin, { color: colors.textTertiary }]}>100</Text>
          <Text style={[styles.sliderMax, { color: colors.textTertiary }]}>800</Text>
        </View>
      </View>

      {/* Daily Goal */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.text }]}>Günlük Hedef</Text>
        <View style={styles.chipRow}>
          {DAILY_GOAL_OPTIONS.map((mins) => (
            <TouchableOpacity
              key={mins}
              style={[styles.chip, { borderColor: colors.border, backgroundColor: colors.surface }, dailyGoal === mins && { backgroundColor: colors.primary, borderColor: colors.primary }]}
              onPress={() => {
                setDailyGoal(mins);
                markDirty();
              }}
            >
              <Text style={[styles.chipText, { color: colors.textSecondary }, dailyGoal === mins && { color: '#fff' }]}>
                {mins} dk
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Theme Preference */}
      <View style={styles.field}>
        <Text style={[styles.label, { color: colors.text }]}>Tema</Text>
        <View style={styles.themeRow}>
          {THEME_OPTIONS.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.themeBtn, { borderColor: colors.border, backgroundColor: colors.surface }, theme === opt.value && { borderColor: colors.primary, backgroundColor: colors.primaryLight }]}
              onPress={() => {
                setTheme(opt.value);
                markDirty();
              }}
            >
              <Ionicons
                name={opt.icon as any}
                size={20}
                color={theme === opt.value ? colors.primary : colors.textSecondary}
              />
              <Text style={[styles.themeText, { color: colors.textSecondary }, theme === opt.value && { color: colors.primary, fontWeight: '600' }]}>
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Save */}
      {dirty && (
        <TouchableOpacity
          style={[styles.saveBtn, { backgroundColor: colors.primary }, saving && styles.saveBtnDisabled]}
          onPress={handleSave}
          disabled={saving}
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.saveBtnText}>Kaydet</Text>
          )}
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: 24, paddingBottom: 40 },
  avatarContainer: { alignSelf: 'center', marginBottom: 8 },
  avatar: { width: 90, height: 90, borderRadius: 45 },
  avatarPlaceholder: {
    width: 90,
    height: 90,
    borderRadius: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  avatarBadge: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    borderRadius: 12,
    width: 28,
    height: 28,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
  },
  email: {
    textAlign: 'center',
    fontSize: 14,
    marginBottom: 24,
  },
  field: { marginBottom: 24 },
  label: { fontSize: 14, fontWeight: '600', marginBottom: 8 },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  valueLabel: { fontSize: 14, fontWeight: '700' },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
  },
  
  errorText: { fontSize: 12, marginTop: 4 },
  slider: { width: '100%', height: 40 },
  sliderLabels: { flexDirection: 'row', justifyContent: 'space-between' },
  sliderMin: { fontSize: 12 },
  sliderMax: { fontSize: 12 },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
  },
    chipText: { fontSize: 13, fontWeight: '500' },
    themeRow: { flexDirection: 'row', gap: 12 },
  themeBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 1,
  },
    themeText: { fontSize: 13, fontWeight: '500' },
    saveBtn: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  saveBtnDisabled: { opacity: 0.6 },
  saveBtnText: { color: '#fff', fontSize: 16, fontWeight: '700' },
});
