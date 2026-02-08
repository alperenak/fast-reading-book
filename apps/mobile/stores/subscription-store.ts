import { create } from 'zustand';
import { SubscriptionType } from '../lib/purchases/revenue-cat';

interface SubscriptionState {
  isPro: boolean;
  subscriptionType: SubscriptionType;
  expiryDate: string | null;
  isLoading: boolean;

  setProStatus: (isPro: boolean, subscriptionType: SubscriptionType, expiryDate: string | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  isPro: false,
  subscriptionType: null,
  expiryDate: null,
  isLoading: true,

  setProStatus: (isPro, subscriptionType, expiryDate) =>
    set({ isPro, subscriptionType, expiryDate }),

  setLoading: (isLoading) => set({ isLoading }),

  reset: () =>
    set({
      isPro: false,
      subscriptionType: null,
      expiryDate: null,
      isLoading: false,
    }),
}));
