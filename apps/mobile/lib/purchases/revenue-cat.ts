import Purchases, {
  PurchasesPackage,
  CustomerInfo,
  LOG_LEVEL,
} from 'react-native-purchases';
import { Platform } from 'react-native';

// RevenueCat API keys - replace with actual keys from RevenueCat dashboard
const API_KEY_IOS = 'appl_YOUR_IOS_KEY';
const API_KEY_ANDROID = 'goog_YOUR_ANDROID_KEY';

const ENTITLEMENT_ID = 'pro';

export type SubscriptionType = 'monthly' | 'yearly' | 'lifetime' | null;

export interface ProStatus {
  isPro: boolean;
  subscriptionType: SubscriptionType;
  expiryDate: string | null;
}

let isInitialized = false;

export async function initializePurchases(userId?: string): Promise<void> {
  if (isInitialized) return;

  try {
    const apiKey = Platform.OS === 'ios' ? API_KEY_IOS : API_KEY_ANDROID;

    Purchases.setLogLevel(LOG_LEVEL.DEBUG);
    await Purchases.configure({ apiKey, appUserID: userId });
    isInitialized = true;
  } catch (error) {
    console.warn('RevenueCat initialization failed (expected in Expo Go):', error);
  }
}

export async function getOfferings(): Promise<PurchasesPackage[]> {
  try {
    const offerings = await Purchases.getOfferings();
    if (offerings.current?.availablePackages) {
      return offerings.current.availablePackages;
    }
    return [];
  } catch (error) {
    console.warn('Failed to get offerings:', error);
    return [];
  }
}

export async function purchasePackage(pkg: PurchasesPackage): Promise<ProStatus> {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return getProStatus(customerInfo);
  } catch (error: any) {
    if (error.userCancelled) {
      throw new Error('CANCELLED');
    }
    throw error;
  }
}

export async function restorePurchases(): Promise<ProStatus> {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return getProStatus(customerInfo);
  } catch (error) {
    console.warn('Failed to restore purchases:', error);
    return { isPro: false, subscriptionType: null, expiryDate: null };
  }
}

export async function checkProStatus(): Promise<ProStatus> {
  try {
    const customerInfo = await Purchases.getCustomerInfo();
    return getProStatus(customerInfo);
  } catch (error) {
    console.warn('Failed to check pro status:', error);
    return { isPro: false, subscriptionType: null, expiryDate: null };
  }
}

function getProStatus(customerInfo: CustomerInfo): ProStatus {
  const entitlement = customerInfo.entitlements.active[ENTITLEMENT_ID];

  if (!entitlement) {
    return { isPro: false, subscriptionType: null, expiryDate: null };
  }

  let subscriptionType: SubscriptionType = null;
  const productId = entitlement.productIdentifier;

  if (productId.includes('monthly')) {
    subscriptionType = 'monthly';
  } else if (productId.includes('yearly') || productId.includes('annual')) {
    subscriptionType = 'yearly';
  } else if (productId.includes('lifetime')) {
    subscriptionType = 'lifetime';
  }

  return {
    isPro: true,
    subscriptionType,
    expiryDate: entitlement.expirationDate,
  };
}
