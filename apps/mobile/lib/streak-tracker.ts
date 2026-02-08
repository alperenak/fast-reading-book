import { supabase } from './supabase';

export interface StreakData {
  currentStreak: number;
  longestStreak: number;
  lastReadDate: string | null; // YYYY-MM-DD
}

function getTodayStr(): string {
  return new Date().toISOString().split('T')[0];
}

function getYesterdayStr(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
}

/**
 * Fetch current streak data for a user.
 */
export async function getStreak(userId: string): Promise<StreakData> {
  const { data, error } = await supabase
    .from('profiles')
    .select('current_streak, longest_streak, last_read_date')
    .eq('id', userId)
    .single();

  if (error || !data) {
    return { currentStreak: 0, longestStreak: 0, lastReadDate: null };
  }

  return {
    currentStreak: data.current_streak ?? 0,
    longestStreak: data.longest_streak ?? 0,
    lastReadDate: data.last_read_date ?? null,
  };
}

/**
 * Update the user's reading streak after a session.
 *
 * Logic:
 * - If last_read_date is today: no change (already counted today)
 * - If last_read_date is yesterday: increment current_streak
 * - Otherwise (or null): reset current_streak to 1
 *
 * Always updates longest_streak if current exceeds it.
 */
export async function updateStreak(userId: string): Promise<StreakData> {
  const current = await getStreak(userId);
  const today = getTodayStr();
  const yesterday = getYesterdayStr();

  // Already read today
  if (current.lastReadDate === today) {
    return current;
  }

  let newStreak: number;

  if (current.lastReadDate === yesterday) {
    // Consecutive day
    newStreak = current.currentStreak + 1;
  } else {
    // Streak broken or first read
    newStreak = 1;
  }

  const newLongest = Math.max(newStreak, current.longestStreak);

  await supabase
    .from('profiles')
    .update({
      current_streak: newStreak,
      longest_streak: newLongest,
      last_read_date: today,
    })
    .eq('id', userId);

  return {
    currentStreak: newStreak,
    longestStreak: newLongest,
    lastReadDate: today,
  };
}
