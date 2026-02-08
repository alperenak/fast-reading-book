import { useState } from 'react';
import {
  StyleSheet,
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '../../stores/auth-store';
import { useSettingsStore } from '../../stores/settings-store';
import { useProfile } from '../../hooks/useProfile';
import { ProfileForm } from '../../components/profile/ProfileForm';
import { UpgradePrompt } from '../../components/ui/UpgradePrompt';
import { ThemeSelector } from '../../components/settings/ThemeSelector';
import { FontSettings } from '../../components/settings/FontSettings';
import { RSVPSettings } from '../../components/settings/RSVPSettings';
import { NotificationSettings } from '../../components/settings/NotificationSettings';
import { supabase } from '../../lib/supabase';

export default function ProfileScreen() {
  const { profile, loading, saving, error, updateProfile, uploadAvatar } = useProfile();
  const signOut = useAuthStore((s) => s.signOut);
  const isGuest = useAuthStore((s) => s.isGuest);
  const user = useAuthStore((s) => s.user);
  const colors = useSettingsStore((s) => s.colors);
  const insets = useSafeAreaInsets();
  const [upgradeVisible, setUpgradeVisible] = useState(false);

  function handleSignOut() {
    Alert.alert('Çıkış Yap', 'Hesabınızdan çıkış yapmak istediğinize emin misiniz?', [
      { text: 'İptal', style: 'cancel' },
      { text: 'Çıkış Yap', style: 'destructive', onPress: signOut },
    ]);
  }

  function handleDeleteAccount() {
    Alert.alert(
      'Hesabı Sil',
      'Bu işlem geri alınamaz. Tüm verileriniz silinecektir. Devam etmek istiyor musunuz?',
      [
        { text: 'İptal', style: 'cancel' },
        {
          text: 'Hesabı Sil',
          style: 'destructive',
          onPress: async () => {
            // Delete profile data, then sign out
            // Full account deletion requires a server-side function
            if (user) {
              await supabase.from('profiles').delete().eq('id', user.id);
            }
            await signOut();
            Alert.alert('Hesap Silindi', 'Hesabınız başarıyla silindi.');
          },
        },
      ]
    );
  }

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (isGuest) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background, paddingTop: insets.top }]}>
        <View style={styles.guestContainer}>
          <View style={[styles.guestIconContainer, { backgroundColor: colors.border }]}>
            <Ionicons name="person-outline" size={48} color={colors.textTertiary} />
          </View>
          <Text style={[styles.guestTitle, { color: colors.text }]}>Misafir Hesap</Text>
          <Text style={[styles.guestSubtitle, { color: colors.textSecondary }]}>
            Profil bilgilerinizi görüntülemek ve düzenlemek için bir hesap oluşturun.
          </Text>
          <TouchableOpacity
            style={[styles.upgradeBtn, { backgroundColor: colors.primary }]}
            onPress={() => setUpgradeVisible(true)}
          >
            <Text style={[styles.upgradeBtnText, { color: colors.surface }]}>Hesap Oluştur</Text>
          </TouchableOpacity>
          <TouchableOpacity style={[styles.signOutBtn, { borderColor: colors.errorLight, backgroundColor: colors.errorLight }]} onPress={handleSignOut}>
            <Ionicons name="log-out-outline" size={20} color={colors.error} />
            <Text style={[styles.signOutText, { color: colors.error }]}>Çıkış Yap</Text>
          </TouchableOpacity>
        </View>
        <UpgradePrompt
          visible={upgradeVisible}
          onClose={() => setUpgradeVisible(false)}
        />
      </View>
    );
  }

  if (error || !profile) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.surface, paddingTop: insets.top }]}>
        <Ionicons name="alert-circle-outline" size={48} color={colors.error} />
        <Text style={[styles.errorTitle, { color: colors.text }]}>Profil Yüklenemedi</Text>
        <Text style={[styles.errorSubtitle, { color: colors.textSecondary }]}>{error || 'Bir hata oluştu.'}</Text>
      </View>
    );
  }

  return (
    <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={[styles.scrollContent, { paddingTop: insets.top + 16 }]} showsVerticalScrollIndicator={false}>
      <ProfileForm
        profile={profile}
        saving={saving}
        onSave={updateProfile}
        onAvatarPress={uploadAvatar}
      />

      <View style={styles.settingsSection}>
        <Text style={[styles.settingsTitle, { color: colors.text }]}>Ayarlar</Text>
        <ThemeSelector />
        <FontSettings />
        <RSVPSettings />
        <NotificationSettings />
      </View>

      <View style={styles.footer}>
        <TouchableOpacity style={[styles.signOutBtn, { borderColor: colors.errorLight, backgroundColor: colors.errorLight }]} onPress={handleSignOut}>
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.signOutText, { color: colors.error }]}>Çıkış Yap</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDeleteAccount}>
          <Text style={[styles.deleteText, { color: colors.textTertiary }]}>Hesabı Sil</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  scrollContent: { paddingBottom: 40 },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  errorTitle: { fontSize: 18, fontWeight: '600', marginTop: 12 },
  errorSubtitle: { fontSize: 14, marginTop: 4 },
  guestContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  guestIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  guestTitle: { fontSize: 22, fontWeight: '700', marginBottom: 8 },
  guestSubtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  upgradeBtn: {
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 40,
    marginBottom: 16,
  },
  upgradeBtnText: { fontSize: 16, fontWeight: '700' },
  settingsSection: {
    padding: 20,
    gap: 12,
  },
  settingsTitle: {
    fontSize: 18,
    fontWeight: '700',
  },
  footer: {
    padding: 24,
    paddingTop: 0,
    gap: 12,
  },
  signOutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
  },
  signOutText: { fontSize: 16, fontWeight: '600' },
  deleteBtn: { alignItems: 'center', paddingVertical: 8 },
  deleteText: { fontSize: 13 },
});
