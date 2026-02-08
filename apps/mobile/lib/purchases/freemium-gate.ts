import { supabase } from '../supabase';

export const DAILY_WORD_LIMIT = 1000;

export type ProFeature =
  | 'pdf_upload'
  | 'full_catalog'
  | 'advanced_stats'
  | 'themes'
  | 'quiz'
  | 'speed_adaptation'
  | 'unlimited_reading';

const PRO_ONLY_FEATURES: ProFeature[] = [
  'pdf_upload',
  'full_catalog',
  'advanced_stats',
  'themes',
  'quiz',
  'speed_adaptation',
  'unlimited_reading',
];

export function isProFeature(feature: ProFeature): boolean {
  return PRO_ONLY_FEATURES.includes(feature);
}

export function canAccessFeature(feature: ProFeature, isPro: boolean): boolean {
  if (isPro) return true;
  return !isProFeature(feature);
}

export async function getWordsReadToday(userId: string): Promise<number> {
  const today = new Date().toISOString().split('T')[0];

  const { data } = await supabase
    .from('reading_sessions')
    .select('words_read')
    .eq('user_id', userId)
    .eq('status', 'completed')
    .gte('created_at', `${today}T00:00:00`)
    .lte('created_at', `${today}T23:59:59`);

  if (!data) return 0;
  return data.reduce((sum, s) => sum + (s.words_read || 0), 0);
}

export function getRemainingWords(wordsReadToday: number): number {
  return Math.max(0, DAILY_WORD_LIMIT - wordsReadToday);
}

export function isLimitReached(wordsReadToday: number): boolean {
  return wordsReadToday >= DAILY_WORD_LIMIT;
}
