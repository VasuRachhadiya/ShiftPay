import { Capacitor } from '@capacitor/core';
import {
  AdMob,
  AdmobConsentStatus,
  BannerAdPosition,
  BannerAdSize,
} from '@capacitor-community/admob';
import {
  hasConsentDecision,
  isPersonalizedAdsAllowed,
  loadConsentState,
} from '../compliance/consent';
import { safeLog } from '../compliance/security';

export const PRO_PRICE_LABEL = '₹149 / $2.99';

export const TEST_AD_UNIT_IDS = {
  android: {
    banner: 'ca-app-pub-3940256099942544/6300978111',
    rewarded: 'ca-app-pub-3940256099942544/5224354917',
  },
  ios: {
    banner: 'ca-app-pub-3940256099942544/2934735716',
    rewarded: 'ca-app-pub-3940256099942544/1712485313',
  },
} as const;

let initPromise: Promise<boolean> | null = null;

export function isNativePlatform(): boolean {
  return Capacitor.isNativePlatform();
}

function getPlatformAdIds() {
  if (Capacitor.getPlatform() === 'ios') {
    return {
      banner: import.meta.env.VITE_ADMOB_IOS_BANNER_ID || TEST_AD_UNIT_IDS.ios.banner,
      rewarded: import.meta.env.VITE_ADMOB_IOS_REWARDED_ID || TEST_AD_UNIT_IDS.ios.rewarded,
    };
  }
  return {
    banner: import.meta.env.VITE_ADMOB_ANDROID_BANNER_ID || TEST_AD_UNIT_IDS.android.banner,
    rewarded: import.meta.env.VITE_ADMOB_ANDROID_REWARDED_ID || TEST_AD_UNIT_IDS.android.rewarded,
  };
}

export async function initializeMonetization(): Promise<boolean> {
  if (!isNativePlatform()) return false;
  if (initPromise) return initPromise;

  initPromise = (async () => {
    try {
      await AdMob.initialize({ initializeForTesting: true });
      const consent = await AdMob.requestConsentInfo();
      if (
        consent.status === AdmobConsentStatus.REQUIRED &&
        consent.isConsentFormAvailable
      ) {
        const updated = await AdMob.showConsentForm();
        return updated.canRequestAds;
      }
      return consent.canRequestAds;
    } catch (err) {
      safeLog.warn('AdMob initialization skipped', err);
      initPromise = null;
      return false;
    }
  })();

  return initPromise;
}

export async function showBottomBanner(marginBottom = 64): Promise<boolean> {
  if (!isNativePlatform()) return false;
  const appConsent = loadConsentState();
  if (!hasConsentDecision(appConsent)) return false;

  const canShow = await initializeMonetization();
  if (!canShow) return false;

  const npa = !isPersonalizedAdsAllowed(appConsent);
  try {
    await AdMob.showBanner({
      adId: getPlatformAdIds().banner,
      adSize: BannerAdSize.ADAPTIVE_BANNER,
      position: BannerAdPosition.BOTTOM_CENTER,
      margin: marginBottom,
      isTesting: true,
      npa,
    });
    return true;
  } catch {
    return false;
  }
}

export async function removeBottomBanner(): Promise<void> {
  if (!isNativePlatform()) return;
  try {
    await AdMob.removeBanner();
  } catch {
    return;
  }
}

export interface RewardedAdResult {
  rewarded: boolean;
  simulated: boolean;
  error?: string;
}

export async function showRewardedExportAd(): Promise<RewardedAdResult> {
  if (!isNativePlatform()) {
    return { rewarded: true, simulated: true };
  }

  const canShow = await initializeMonetization();
  if (!canShow) {
    return {
      rewarded: false,
      simulated: false,
      error: 'Ads unavailable right now. Check connection or upgrade to Pro.',
    };
  }

  const npa = !isPersonalizedAdsAllowed(loadConsentState());
  try {
    await AdMob.prepareRewardVideoAd({
      adId: getPlatformAdIds().rewarded,
      isTesting: true,
      npa,
    });
    const reward = await AdMob.showRewardVideoAd();
    return { rewarded: Boolean(reward), simulated: false };
  } catch {
    return {
      rewarded: false,
      simulated: false,
      error: 'Ad could not be completed. Try again or upgrade to Pro.',
    };
  }
}

export interface BillingResult {
  success: boolean;
  isPro: boolean;
  message: string;
}

export async function purchasePro(): Promise<BillingResult> {
  // Wire Google Play Billing / RevenueCat purchase call here.
  return {
    success: false,
    isPro: false,
    message:
      'Store billing is not connected in this build. Use the Pro dev toggle in Settings to test Pro locally.',
  };
}

export async function restorePurchases(): Promise<BillingResult> {
  // Wire Google Play Billing / RevenueCat restorePurchases call here.
  return {
    success: false,
    isPro: false,
    message:
      'No store billing provider connected yet. Restore will check your account once linked.',
  };
}
