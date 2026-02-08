import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { DAILY_WORD_LIMIT } from '../../lib/purchases/freemium-gate';
import { useSettingsStore } from '../../stores/settings-store';

interface LimitReachedModalProps {
  visible: boolean;
  wordsRead: number;
  onClose: () => void;
}

export function LimitReachedModal({ visible, wordsRead, onClose }: LimitReachedModalProps) {
  const colors = useSettingsStore((s) => s.colors);
  const router = useRouter();

  const handleUpgrade = () => {
    onClose();
    router.push('/paywall');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <View style={[styles.iconContainer, { backgroundColor: colors.primaryLight }]}>
            <Ionicons name="lock-closed" size={40} color={colors.primary} />
          </View>

          <Text style={[styles.title, { color: colors.text }]}>Günlük Limitinize Ulaştınız</Text>

          <Text style={[styles.description, { color: colors.textSecondary }]}>
            Bugün {wordsRead.toLocaleString('tr-TR')} kelime okudunuz.
            Ücretsiz planda günlük {DAILY_WORD_LIMIT.toLocaleString('tr-TR')} kelime okuyabilirsiniz.
          </Text>

          <TouchableOpacity
            style={[styles.upgradeBtn, { backgroundColor: colors.primary }]}
            onPress={handleUpgrade}
            activeOpacity={0.8}
          >
            <Ionicons name="star" size={18} color="#fff" />
            <Text style={styles.upgradeBtnText}>Pro'ya Yüksel</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={[styles.closeBtnText, { color: colors.textTertiary }]}>Yarın Tekrar Gel</Text>
          </TouchableOpacity>

          <Text style={[styles.hint, { color: colors.textTertiary }]}>
            Pro ile sınırsız okuma, PDF yükleme ve daha fazlası
          </Text>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  card: {
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
    width: '100%',
    maxWidth: 340,
  },
  iconContainer: {
    width: 72,
    height: 72,
    borderRadius: 36,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 20,
    fontWeight: '800',
    textAlign: 'center',
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  upgradeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 14,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    marginBottom: 12,
  },
  upgradeBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  closeBtn: {
    paddingVertical: 10,
  },
  closeBtnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  hint: {
    fontSize: 11,
    textAlign: 'center',
    marginTop: 8,
  },
});
