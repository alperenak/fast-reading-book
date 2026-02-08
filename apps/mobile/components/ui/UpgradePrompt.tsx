import { StyleSheet, View, Text, TouchableOpacity, Modal } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useSettingsStore } from '../../stores/settings-store';

interface UpgradePromptProps {
  visible: boolean;
  onClose: () => void;
  message?: string;
}

export function UpgradePrompt({
  visible,
  onClose,
  message = 'Bu özelliği kullanabilmek için bir hesap oluşturun.',
}: UpgradePromptProps) {
  const colors = useSettingsStore((s) => s.colors);
  const router = useRouter();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <View style={[styles.card, { backgroundColor: colors.surface }]}>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Ionicons name="close" size={24} color={colors.textSecondary} />
          </TouchableOpacity>

          <Ionicons name="lock-open-outline" size={48} color={colors.primary} />
          <Text style={[styles.title, { color: colors.text }]}>Hesap Gerekli</Text>
          <Text style={[styles.message, { color: colors.textSecondary }]}>{message}</Text>
          <Text style={[styles.hint, { color: colors.textTertiary }]}>
            Kayıt olarak tüm özelliklerin kilidini açın.
          </Text>

          <TouchableOpacity
            style={[styles.primaryBtn, { backgroundColor: colors.primary }]}
            onPress={() => {
              onClose();
              router.push('/(auth)/register');
            }}
          >
            <Text style={styles.primaryBtnText}>Kayıt Ol</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.secondaryBtn, { borderColor: colors.border }]}
            onPress={() => {
              onClose();
              router.push('/(auth)/login');
            }}
          >
            <Text style={[styles.secondaryBtnText, { color: colors.text }]}>Giriş Yap</Text>
          </TouchableOpacity>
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
    padding: 30,
  },
  card: {
    width: '100%',
    borderRadius: 20,
    padding: 28,
    alignItems: 'center',
  },
  closeBtn: {
    position: 'absolute',
    top: 12,
    right: 12,
    padding: 4,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    marginTop: 16,
    marginBottom: 8,
    
  },
  message: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  hint: {
    fontSize: 13,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  primaryBtn: {
    width: '100%',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 10,
  },
  primaryBtnText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
  secondaryBtn: {
    width: '100%',
    borderWidth: 1,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
  },
  secondaryBtnText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
