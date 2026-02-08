import { useState, useEffect, useCallback } from 'react';
import { StreakData, getStreak, updateStreak } from '../lib/streak-tracker';

export function useStreak(userId: string | undefined) {
  const [streak, setStreak] = useState<StreakData>({
    currentStreak: 0,
    longestStreak: 0,
    lastReadDate: null,
  });
  const [isLoading, setIsLoading] = useState(true);

  const fetchStreak = useCallback(async () => {
    if (!userId) return;
    setIsLoading(true);
    const data = await getStreak(userId);
    setStreak(data);
    setIsLoading(false);
  }, [userId]);

  useEffect(() => {
    fetchStreak();
  }, [fetchStreak]);

  const recordReading = useCallback(async () => {
    if (!userId) return;
    const updated = await updateStreak(userId);
    setStreak(updated);
  }, [userId]);

  return {
    streak,
    isLoading,
    recordReading,
    refresh: fetchStreak,
  };
}
