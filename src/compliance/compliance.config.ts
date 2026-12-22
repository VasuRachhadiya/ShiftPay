// Legal templates should be reviewed by qualified counsel before commercial launch.

export interface StorageInventoryItem {
  name: string;
  type: 'localStorage' | 'Cache Storage';
  category: 'Essential';
  purpose: string;
  retention: string;
}

export interface SdkInventoryItem {
  name: string;
  provider: string;
  purpose: string;
  dataProcessed: string;
  activeWhen: string;
}

export interface PermissionInventoryItem {
  permission: string;
  source: string;
  purpose: string;
  runtime: boolean;
}

export interface LicenseItem {
  name: string;
  version: string;
  license: string;
  author: string;
  repository: string;
  dev: boolean;
}

function resolvePublicBaseUrl(): string {
  const envUrl = import.meta.env.VITE_PUBLIC_BASE_URL;
  if (typeof envUrl === 'string' && envUrl.trim().length > 0) {
    return envUrl.trim().replace(/\/+$/, '');
  }
  if (typeof window !== 'undefined' && window.location?.origin) {
    return window.location.origin;
  }
  return 'http://localhost';
}

export const COMPLIANCE_CONFIG = {
  appName: 'ShiftPay',
  appId: 'com.shiftpay.calculator',
  platform: 'Web PWA & Android (Capacitor v9)',
  legalEntityName: 'TODO_LEGAL_NAME',
  registeredLocation: 'TODO_CITY_STATE_INDIA',
  supportEmail: 'TODO_SUPPORT_EMAIL@example.com',
  grievanceOfficerName: 'TODO_GRIEVANCE_OFFICER_NAME',
  grievanceOfficerEmail: 'TODO_GRIEVANCE_EMAIL@example.com',
  publicBaseUrl: resolvePublicBaseUrl(),
  policyVersion: '1.0.0',
  effectiveDate: new Date().toISOString().slice(0, 10),
  proPriceDisplay: '₹149 / $2.99 (one-time)',
  sla: {
    acknowledgmentHours: 48,
    consumerProtectionDays: 30,
    gdprDays: 30,
    dpdpDays: 90,
  },
  features: {
    hasUserAccounts: false,
    hasBackendOrDatabase: false,
    hasAnalyticsOrAds: true,
    hasPaymentsOrSubscriptions: true,
    hasAiFeatures: false,
    isAndroidOrPlayStore: true,
  },
} as const;

export const STORAGE_INVENTORY: StorageInventoryItem[] = [
  {
    name: 'shiftpay_shifts',
    type: 'localStorage',
    category: 'Essential',
    purpose: 'Stores logged shifts (date, times, break, holiday flag, rate snapshot, optional note) strictly on-device.',
    retention: 'Until deleted by user or Reset data',
  },
  {
    name: 'shiftpay_settings',
    type: 'localStorage',
    category: 'Essential',
    purpose: 'Stores theme, currency symbol, job profiles, shift presets, and local Pro preview flag.',
    retention: 'Until Reset data or app uninstall',
  },
  {
    name: 'shiftpay_active',
    type: 'localStorage',
    category: 'Essential',
    purpose: 'Persists an active Clock In timer start timestamp, job ID, and holiday flag across reloads.',
    retention: 'Until clocked out, cancelled, or Reset data',
  },
  {
    name: 'shiftpay_consent',
    type: 'localStorage',
    category: 'Essential',
    purpose: 'Records privacy consent status, policy version, timestamp, and Global Privacy Control detection.',
    retention: 'Until policy version changes or browser/app data cleared',
  },
  {
    name: 'shiftpay_grievances',
    type: 'localStorage',
    category: 'Essential',
    purpose: 'Stores locally submitted grievance ticket receipts (reference ID, category, summary, timestamp) while offline.',
    retention: 'Until cleared by user or browser/app data reset',
  },
  {
    name: 'shiftpay-v2',
    type: 'Cache Storage',
    category: 'Essential',
    purpose: 'Caches app shell assets for offline-first loading via the service worker.',
    retention: 'Replaced on app version update or cache clear',
  },
];

export const SDK_INVENTORY: SdkInventoryItem[] = [
  {
    name: '@capacitor-community/admob (Google Mobile Ads SDK / UMP)',
    provider: 'Google LLC',
    purpose: 'Serves banner and rewarded ads on the Free tier and presents Google UMP consent forms where required.',
    dataProcessed: 'IP address, device/OS metadata, Android Advertising ID (AD_ID, when permitted), ad interaction events.',
    activeWhen: 'Native Android app, Free tier only, after affirmative consent (defaults to Non-Personalized Ads when declined).',
  },
];

export const ANDROID_PERMISSIONS: PermissionInventoryItem[] = [
  {
    permission: 'android.permission.INTERNET',
    source: 'App manifest & @capacitor-community/admob',
    purpose: 'Required to request AdMob ads and Google UMP consent forms on the Free tier.',
    runtime: false,
  },
  {
    permission: 'android.permission.ACCESS_NETWORK_STATE',
    source: '@capacitor-community/admob',
    purpose: 'Checks network connectivity before attempting ad or consent requests.',
    runtime: false,
  },
  {
    permission: 'com.google.android.gms.permission.AD_ID',
    source: 'Google Mobile Ads SDK (merged at Gradle build on Android 13+)',
    purpose: 'Used for ad delivery, frequency capping, and fraud prevention when ads are permitted.',
    runtime: false,
  },
];

export const OPEN_SOURCE_LICENSES: LicenseItem[] = [
  { name: '@capacitor-community/admob', version: '9.1.2', license: 'MIT', author: 'Masahiko Sakakibara', repository: 'https://github.com/capacitor-community/admob', dev: false },
  { name: '@capacitor/android', version: '9.2.0', license: 'MIT', author: 'Ionic Team', repository: 'https://github.com/ionic-team/capacitor', dev: false },
  { name: '@capacitor/core', version: '9.2.0', license: 'MIT', author: 'Ionic Team', repository: 'https://github.com/ionic-team/capacitor', dev: false },
  { name: 'jspdf', version: '4.2.1', license: 'MIT', author: 'Parallax / jsPDF contributors', repository: 'https://github.com/parallax/jsPDF', dev: false },
  { name: 'jspdf-autotable', version: '5.0.9', license: 'MIT', author: 'Simon Bengtsson', repository: 'https://github.com/simonbengtsson/jsPDF-AutoTable', dev: false },
  { name: 'lucide-react', version: '0.511.0', license: 'ISC', author: 'Eric Fennis', repository: 'https://github.com/lucide-icons/lucide', dev: false },
  { name: 'react', version: '19.3.1', license: 'MIT', author: 'Meta Platforms, Inc.', repository: 'https://github.com/react/react', dev: false },
  { name: 'react-dom', version: '19.3.1', license: 'MIT', author: 'Meta Platforms, Inc.', repository: 'https://github.com/react/react', dev: false },
  { name: '@capacitor/cli', version: '9.2.0', license: 'MIT', author: 'Ionic Team', repository: 'https://github.com/ionic-team/capacitor', dev: true },
  { name: '@tailwindcss/vite', version: '4.3.5', license: 'MIT', author: 'Tailwind Labs', repository: 'https://github.com/tailwindlabs/tailwindcss', dev: true },
  { name: '@types/react', version: '19.3.4', license: 'MIT', author: 'DefinitelyTyped', repository: 'https://github.com/DefinitelyTyped/DefinitelyTyped', dev: true },
  { name: '@types/react-dom', version: '19.3.0', license: 'MIT', author: 'DefinitelyTyped', repository: 'https://github.com/DefinitelyTyped/DefinitelyTyped', dev: true },
  { name: '@vitejs/plugin-react', version: '4.7.0', license: 'MIT', author: 'Evan You', repository: 'https://github.com/vitejs/vite-plugin-react', dev: true },
  { name: 'tailwindcss', version: '4.3.5', license: 'MIT', author: 'Tailwind Labs', repository: 'https://github.com/tailwindlabs/tailwindcss', dev: true },
  { name: 'typescript', version: '5.9.3', license: 'Apache-2.0', author: 'Microsoft Corp.', repository: 'https://github.com/microsoft/TypeScript', dev: true },
  { name: 'vite', version: '6.4.6', license: 'MIT', author: 'Evan You', repository: 'https://github.com/vitejs/vite', dev: true },
];
