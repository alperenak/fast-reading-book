import { useState, useEffect, useCallback } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { PurchasesPackage } from 'react-native-purchases';
import {
  initializePurchases,
  getOfferings,
  purchasePackage as doPurchase,
  restorePurchases as doRestore,
  checkProStatus,
} from '../lib/purchases/revenue-cat';
import { useSubscriptionStore } from '../stores/subscription-store';
import { useAuthStore } from '../stores/auth-store';

export function usePurchases() {
  const user = useAuthStore((s) => s.user);
  const { isPro, subscriptionType, expiryDate, isLoading, setProStatus, setLoading } =
    useSubscriptionStore();

  const [packages, setPackages] = useState<PurchasesPackage[]>([]);
  const [purchasing, setPurchasing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialize RevenueCat
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      try {
        await initializePurchases(user?.id);
        const status = await checkProStatus();
        setProStatus(status.isPro, status.subscriptionType, status.expiryDate);
      } catch {
        // Expected to fail in Expo Go
      }
      setLoading(false);
    };
    init();
  }, [user?.id]);

  // Check status when app returns from background
  useEffect(() => {
    const handleAppState = async (state: AppStateStatus) => {
      if (state === 'active') {
        try {
          const status = await checkProStatus();
          setProStatus(status.isPro, status.subscriptionType, status.expiryDate);
        } catch {
          // Ignore
        }
      }
    };

    const subscription = AppState.addEventListener('change', handleAppState);
    return () => subscription.remove();
  }, []);

  // Load offerings
  const loadOfferings = useCallback(async () => {
    try {
      const pkgs = await getOfferings();
      setPackages(pkgs);
    } catch {
      // Ignore
    }
  }, []);

  // Purchase
  const purchase = useCallback(async (pkg: PurchasesPackage) => {
    setPurchasing(true);
    setError(null);
    try {
      const status = await doPurchase(pkg);
      setProStatus(status.isPro, status.subscriptionType, status.expiryDate);
    } catch (err: any) {
      if (err.message === 'CANCELLED') {
        // User cancelled - no error
      } else {
        setError('Satın alma işlemi başarısız oldu. Lütfen tekrar deneyin.');
      }
    }
    setPurchasing(false);
  }, []);

  // Restore
  const restore = useCallback(async () => {
    setPurchasing(true);
    setError(null);
    try {
      const status = await doRestore();
      setProStatus(status.isPro, status.subscriptionType, status.expiryDate);
      if (!status.isPro) {
        setError('Geri yüklenecek satın alma bulunamadı.');
      }
    } catch {
      setError('Geri yükleme başarısız oldu.');
    }
    setPurchasing(false);
  }, []);

  return {
    isPro,
    subscriptionType,
    expiryDate,
    isLoading,
    packages,
    purchasing,
    error,
    loadOfferings,
    purchase,
    restore,
  };
}
