import { useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth-store';

export function useAuth() {
  const { setSession, setLoading, session, user, isLoading, isAuthenticated, isGuest, passwordRecoveryPending } =
    useAuthStore();

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, [setSession]);

  return { session, user, isLoading, isAuthenticated, isGuest, passwordRecoveryPending };
}
