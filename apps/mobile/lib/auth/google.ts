import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { supabase } from '../supabase';

WebBrowser.maybeCompleteAuthSession();

const redirectUri = AuthSession.makeRedirectUri({
  scheme: 'fastread',
  path: 'auth/callback',
});

export async function signInWithGoogle(): Promise<{ error?: string }> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: redirectUri,
        skipBrowserRedirect: true,
      },
    });

    if (error) {
      return { error: 'Google giriş başlatılamadı. Lütfen tekrar deneyin.' };
    }

    if (!data.url) {
      return { error: 'OAuth URL oluşturulamadı.' };
    }

    const result = await WebBrowser.openAuthSessionAsync(
      data.url,
      redirectUri
    );

    if (result.type === 'cancel' || result.type === 'dismiss') {
      return { error: undefined }; // User cancelled, not an error
    }

    if (result.type === 'success' && result.url) {
      const url = new URL(result.url);

      // Handle hash fragment params (implicit flow)
      const hashParams = new URLSearchParams(url.hash.substring(1));
      const accessToken = hashParams.get('access_token');
      const refreshToken = hashParams.get('refresh_token');

      if (accessToken) {
        const { error: sessionError } = await supabase.auth.setSession({
          access_token: accessToken,
          refresh_token: refreshToken ?? '',
        });

        if (sessionError) {
          return { error: 'Oturum oluşturulamadı. Lütfen tekrar deneyin.' };
        }
        return {};
      }

      // Handle code flow
      const code = url.searchParams.get('code');
      if (code) {
        const { error: exchangeError } =
          await supabase.auth.exchangeCodeForSession(code);

        if (exchangeError) {
          return { error: 'Oturum doğrulanamadı. Lütfen tekrar deneyin.' };
        }
        return {};
      }

      return { error: 'Giriş yanıtı işlenemedi.' };
    }

    return { error: 'Google girişi tamamlanamadı.' };
  } catch (err) {
    console.error('Google sign-in error:', err);
    return { error: 'Bir hata oluştu. İnternet bağlantınızı kontrol edin.' };
  }
}
