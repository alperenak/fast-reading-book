import { create } from 'zustand';
import { Session, User } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { getAuthErrorMessage } from '../lib/auth/errors';

interface AuthState {
  session: Session | null;
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  isGuest: boolean;
  passwordRecoveryPending: boolean;
  setSession: (session: Session | null) => void;
  setLoading: (loading: boolean) => void;
  setPasswordRecoveryPending: (pending: boolean) => void;
  signIn: (email: string, password: string) => Promise<{ error: string | null }>;
  signUp: (
    email: string,
    password: string,
    displayName: string
  ) => Promise<{ error: string | null }>;
  signOut: () => Promise<void>;
  resetPassword: (email: string) => Promise<{ error: string | null }>;
  verifyOtp: (
    email: string,
    token: string,
    type: 'signup' | 'recovery'
  ) => Promise<{ error: string | null }>;
  updatePassword: (newPassword: string) => Promise<{ error: string | null }>;
  resendOtp: (
    email: string,
    type: 'signup' | 'recovery'
  ) => Promise<{ error: string | null }>;
  reset: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  session: null,
  user: null,
  isLoading: true,
  isAuthenticated: false,
  isGuest: false,
  passwordRecoveryPending: false,

  setSession: (session) =>
    set({
      session,
      user: session?.user ?? null,
      isAuthenticated: !!session?.user,
      isGuest: session?.user?.is_anonymous ?? false,
      isLoading: false,
    }),

  setLoading: (isLoading) => set({ isLoading }),

  setPasswordRecoveryPending: (passwordRecoveryPending) =>
    set({ passwordRecoveryPending }),

  signIn: async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      return { error: getAuthErrorMessage(error.message) };
    }
    return { error: null };
  },

  signUp: async (email, password, displayName) => {
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { display_name: displayName },
      },
    });
    if (error) {
      return { error: getAuthErrorMessage(error.message) };
    }
    return { error: null };
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      session: null,
      user: null,
      isAuthenticated: false,
      isGuest: false,
      passwordRecoveryPending: false,
    });
  },

  resetPassword: async (email) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) {
      return { error: getAuthErrorMessage(error.message) };
    }
    return { error: null };
  },

  verifyOtp: async (email, token, type) => {
    const { error } = await supabase.auth.verifyOtp({
      email,
      token,
      type,
    });
    if (error) {
      return { error: getAuthErrorMessage(error.message) };
    }
    return { error: null };
  },

  updatePassword: async (newPassword) => {
    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      return { error: getAuthErrorMessage(error.message) };
    }
    return { error: null };
  },

  resendOtp: async (email, type) => {
    if (type === 'signup') {
      const { error } = await supabase.auth.resend({
        type: 'signup',
        email,
      });
      if (error) {
        return { error: getAuthErrorMessage(error.message) };
      }
    } else {
      const { error } = await supabase.auth.resetPasswordForEmail(email);
      if (error) {
        return { error: getAuthErrorMessage(error.message) };
      }
    }
    return { error: null };
  },

  reset: () =>
    set({
      session: null,
      user: null,
      isAuthenticated: false,
      isGuest: false,
      isLoading: false,
      passwordRecoveryPending: false,
    }),
}));
