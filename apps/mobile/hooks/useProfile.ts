import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { useAuthStore } from '../stores/auth-store';
import * as ImagePicker from 'expo-image-picker';

export interface Profile {
  id: string;
  email: string | null;
  display_name: string | null;
  avatar_url: string | null;
  base_wpm: number;
  daily_goal_minutes: number;
  preferred_font_size: number;
  theme_preference: 'light' | 'dark' | 'system';
  is_premium: boolean;
  created_at: string;
  updated_at: string;
}

interface UseProfileReturn {
  profile: Profile | null;
  loading: boolean;
  saving: boolean;
  error: string | null;
  refetch: () => Promise<void>;
  updateProfile: (updates: Partial<Pick<Profile, 'display_name' | 'base_wpm' | 'daily_goal_minutes' | 'preferred_font_size' | 'theme_preference'>>) => Promise<{ error?: string }>;
  uploadAvatar: () => Promise<{ error?: string }>;
}

export function useProfile(): UseProfileReturn {
  const user = useAuthStore((s) => s.user);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchProfile = useCallback(async () => {
    if (!user) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);

    const { data, error: fetchError } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single();

    if (fetchError) {
      setError('Profil yüklenemedi.');
      setLoading(false);
      return;
    }

    setProfile(data as Profile);
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchProfile();
  }, [fetchProfile]);

  const updateProfile = useCallback(
    async (
      updates: Partial<Pick<Profile, 'display_name' | 'base_wpm' | 'daily_goal_minutes' | 'preferred_font_size' | 'theme_preference'>>
    ): Promise<{ error?: string }> => {
      if (!user) return { error: 'Oturum bulunamadı.' };

      setSaving(true);
      const { error: updateError } = await supabase
        .from('profiles')
        .update({ ...updates, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      setSaving(false);

      if (updateError) {
        return { error: 'Profil güncellenemedi. Lütfen tekrar deneyin.' };
      }

      setProfile((prev) => (prev ? { ...prev, ...updates } : prev));
      return {};
    },
    [user]
  );

  const uploadAvatar = useCallback(async (): Promise<{ error?: string }> => {
    if (!user) return { error: 'Oturum bulunamadı.' };

    const permResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permResult.granted) {
      return { error: 'Galeri erişim izni gerekli.' };
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.7,
    });

    if (result.canceled) return {};

    const asset = result.assets[0];
    const ext = asset.uri.split('.').pop()?.toLowerCase() || 'jpg';
    const filePath = `${user.id}/avatar.${ext}`;

    setSaving(true);

    try {
      const response = await fetch(asset.uri);
      const blob = await response.blob();
      const arrayBuffer = await new Response(blob).arrayBuffer();

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, arrayBuffer, {
          contentType: `image/${ext === 'png' ? 'png' : 'jpeg'}`,
          upsert: true,
        });

      if (uploadError) {
        setSaving(false);
        return { error: 'Fotoğraf yüklenemedi.' };
      }

      const { data: urlData } = supabase.storage
        .from('avatars')
        .getPublicUrl(filePath);

      const avatarUrl = `${urlData.publicUrl}?t=${Date.now()}`;

      const { error: updateError } = await supabase
        .from('profiles')
        .update({ avatar_url: avatarUrl, updated_at: new Date().toISOString() })
        .eq('id', user.id);

      setSaving(false);

      if (updateError) {
        return { error: 'Profil fotoğrafı güncellenemedi.' };
      }

      setProfile((prev) => (prev ? { ...prev, avatar_url: avatarUrl } : prev));
      return {};
    } catch {
      setSaving(false);
      return { error: 'Fotoğraf yüklenirken bir hata oluştu.' };
    }
  }, [user]);

  return {
    profile,
    loading,
    saving,
    error,
    refetch: fetchProfile,
    updateProfile,
    uploadAvatar,
  };
}
