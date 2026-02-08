declare global {
  interface Window {
    gtag: (...args: unknown[]) => void;
    dataLayer: unknown[];
  }
}

export const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_ID ?? '';

export function pageview(url: string) {
  if (!GA_MEASUREMENT_ID) return;
  window.gtag('config', GA_MEASUREMENT_ID, { page_path: url });
}

export function event(action: string, params?: Record<string, unknown>) {
  if (!GA_MEASUREMENT_ID) return;
  window.gtag('event', action, params);
}

// Pre-defined conversion events
export function trackStoreClick(store: 'app_store' | 'google_play') {
  event('store_click', { store, location: window.location.pathname });
}

export function trackPricingClick(plan: string) {
  event('pricing_click', { plan });
}

export function trackCTAClick(location: string) {
  event('cta_click', { location });
}
