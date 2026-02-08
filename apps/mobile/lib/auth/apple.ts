import { Platform } from 'react-native';
import * as AppleAuthentication from 'expo-apple-authentication';
import { supabase } from '../supabase';

export function isAppleAuthAvailable(): boolean {
  return Platform.OS === 'ios';
}

export async function signInWithApple(): Promise<{ error?: string }> {
  if (!isAppleAuthAvailable()) {
    return { error: 'Apple girişi yalnızca iOS cihazlarda kullanılabilir.' };
  }

  try {
    const credential = await AppleAuthentication.signInAsync({
      requestedScopes: [
        AppleAuthentication.AppleAuthenticationScope.FULL_NAME,
        AppleAuthentication.AppleAuthenticationScope.EMAIL,
      ],
    });

    if (!credential.identityToken) {
      return { error: 'Apple kimlik doğrulaması başarısız oldu.' };
    }

    const { error } = await supabase.auth.signInWithIdToken({
      provider: 'apple',
      token: credential.identityToken,
    });

    if (error) {
      return { error: 'Oturum oluşturulamadı. Lütfen tekrar deneyin.' };
    }

    // Save name from first Apple Sign In (Apple only sends name on first login)
    if (credential.fullName?.givenName) {
      const displayName = [
        credential.fullName.givenName,
        credential.fullName.familyName,
      ]
        .filter(Boolean)
        .join(' ');

      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from('profiles')
          .update({ display_name: displayName })
          .eq('id', user.id);
      }
    }

    return {};
  } catch (err: any) {
    if (err?.code === 'ERR_REQUEST_CANCELED') {
      return {}; // User cancelled, not an error
    }
    console.error('Apple sign-in error:', err);
    return { error: 'Bir hata oluştu. Lütfen tekrar deneyin.' };
  }
}
