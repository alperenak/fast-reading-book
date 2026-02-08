import { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useAuthStore } from '../../stores/auth-store';
import { useSettingsStore } from '../../stores/settings-store';
import { OTPInput } from '../../components/auth/OTPInput';

export default function ResetCodeScreen() {
  const { email } = useLocalSearchParams<{ email: string }>();
  const router = useRouter();
  const verifyOtp = useAuthStore((s) => s.verifyOtp);
  const resendOtp = useAuthStore((s) => s.resendOtp);
  const setPasswordRecoveryPending = useAuthStore(
    (s) => s.setPasswordRecoveryPending
  );
  const colors = useSettingsStore((s) => s.colors);

  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [resendCooldown, setResendCooldown] = useState(60);

  useEffect(() => {
    if (resendCooldown <= 0) return;
    const timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  async function handleVerify(token: string) {
    setError('');
    setLoading(true);
    // Set flag BEFORE verifyOtp to prevent root layout redirect
    setPasswordRecoveryPending(true);
    const { error: err } = await verifyOtp(email, token, 'recovery');
    setLoading(false);
    if (err) {
      setPasswordRecoveryPending(false);
      setError(err);
      setCode('');
    } else {
      router.replace('/(auth)/new-password');
    }
  }

  async function handleResend() {
    if (resendCooldown > 0) return;
    setError('');
    const { error: err } = await resendOtp(email, 'recovery');
    if (err) {
      setError(err);
    } else {
      setResendCooldown(60);
    }
  }

  return (
    <KeyboardAvoidingView
      style={[styles.flex, { backgroundColor: colors.surface }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={[styles.logo, { color: colors.primary }]}>FastRead</Text>
          <Text style={[styles.title, { color: colors.text }]}>Şifre Sıfırlama Kodu</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            <Text style={[styles.emailHighlight, { color: colors.text }]}>{email}</Text> adresine gönderilen
            6 haneli kodu girin
          </Text>
        </View>

        <View style={styles.otpSection}>
          <OTPInput
            value={code}
            onChange={setCode}
            onComplete={handleVerify}
            error={!!error}
            disabled={loading}
          />

          {!!error && <Text style={[styles.errorText, { color: colors.error }]}>{error}</Text>}

          <TouchableOpacity
            style={[styles.button, { backgroundColor: colors.primary }, loading && styles.buttonDisabled]}
            onPress={() => handleVerify(code)}
            disabled={loading || code.length < 6}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.buttonText}>Doğrula</Text>
            )}
          </TouchableOpacity>
        </View>

        <View style={styles.resendSection}>
          <Text style={[styles.resendLabel, { color: colors.textTertiary }]}>Kod gelmedi mi?</Text>
          <TouchableOpacity onPress={handleResend} disabled={resendCooldown > 0}>
            <Text
              style={[
                styles.resendText,
                { color: colors.primary },
                resendCooldown > 0 && { color: colors.textTertiary },
              ]}
            >
              {resendCooldown > 0
                ? `Tekrar Gönder (${resendCooldown}s)`
                : 'Tekrar Gönder'}
            </Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity onPress={() => router.back()} style={styles.backLink}>
          <Text style={[styles.linkText, { color: colors.primary }]}>Geri dön</Text>
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  container: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 40,
  },
  header: { alignItems: 'center', marginBottom: 40 },
  logo: { fontSize: 36, fontWeight: '800', marginBottom: 16 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 8 },
  subtitle: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 8,
  },
  emailHighlight: { fontWeight: '700' },
  otpSection: { gap: 16, marginBottom: 24 },
  errorText: {
    fontSize: 13,
    textAlign: 'center',
  },
  button: {
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  resendSection: {
    alignItems: 'center',
    gap: 4,
    marginBottom: 24,
  },
  resendLabel: { fontSize: 14 },
  resendText: { fontSize: 14, fontWeight: '700' },
  
  backLink: { alignItems: 'center' },
  linkText: { fontSize: 14, fontWeight: '600' },
});
