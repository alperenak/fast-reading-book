import { supabase } from '../supabase';

export async function signInAsGuest(): Promise<{ error?: string }> {
  try {
    const { error } = await supabase.auth.signInAnonymously();

    if (error) {
      return { error: 'Misafir girişi başarısız oldu. Lütfen tekrar deneyin.' };
    }

    return {};
  } catch (err) {
    console.error('Guest sign-in error:', err);
    return { error: 'Bir hata oluştu. İnternet bağlantınızı kontrol edin.' };
  }
}
