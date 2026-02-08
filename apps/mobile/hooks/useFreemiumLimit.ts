import { useState, useEffect, useCallback } from 'react';
import {
  DAILY_WORD_LIMIT,
  ProFeature,
  canAccessFeature,
  getWordsReadToday,
  getRemainingWords,
  isLimitReached,
} from '../lib/purchases/freemium-gate';
import { useSubscriptionStore } from '../stores/subscription-store';
import { useAuthStore } from '../stores/auth-store';

export function useFreemiumLimit() {
  const user = useAuthStore((s) => s.user);
  const isPro = useSubscriptionStore((s) => s.isPro);
  const [wordsReadToday, setWordsReadToday] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchWordsToday = useCallback(async () => {
    if (!user) {
      setIsLoading(false);
      return;
    }
    const words = await getWordsReadToday(user.id);
    setWordsReadToday(words);
    setIsLoading(false);
  }, [user]);

  useEffect(() => {
    fetchWordsToday();
  }, [fetchWordsToday]);

  const canAccess = useCallback(
    (feature: ProFeature): boolean => {
      return canAccessFeature(feature, isPro);
    },
    [isPro]
  );

  const addWords = useCallback(
    (count: number) => {
      setWordsReadToday((prev) => prev + count);
    },
    []
  );

  return {
    isPro,
    wordsReadToday,
    remainingWords: isPro ? Infinity : getRemainingWords(wordsReadToday),
    limitReached: !isPro && isLimitReached(wordsReadToday),
    dailyLimit: DAILY_WORD_LIMIT,
    isLoading,
    canAccess,
    addWords,
    refresh: fetchWordsToday,
  };
}
