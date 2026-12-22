// Legal templates should be reviewed by qualified counsel before commercial launch.
import { COMPLIANCE_CONFIG } from './compliance.config';

export const CONSENT_STORAGE_KEY = 'shiftpay_consent';

export type ConsentDecision = 'unset' | 'accepted_all' | 'rejected_non_essential' | 'custom';

export interface ConsentState {
  policyVersion: string;
  decision: ConsentDecision;
  personalizedAds: boolean;
  gpcDetected: boolean;
  updatedAt: string;
}

type ConsentListener = (state: ConsentState) => void;
const listeners = new Set<ConsentListener>();

export function detectGpc(): boolean {
  if (typeof navigator === 'undefined') return false;
  return Boolean((navigator as Navigator & { globalPrivacyControl?: boolean }).globalPrivacyControl === true);
}

function defaultState(gpcDetected = detectGpc()): ConsentState {
  return {
    policyVersion: COMPLIANCE_CONFIG.policyVersion,
    decision: gpcDetected ? 'rejected_non_essential' : 'unset',
    personalizedAds: false,
    gpcDetected,
    updatedAt: new Date().toISOString(),
  };
}

export function loadConsentState(): ConsentState {
  const gpc = detectGpc();
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return defaultState(gpc);
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (parsed.policyVersion !== COMPLIANCE_CONFIG.policyVersion) {
      return defaultState(gpc);
    }
    const validDecision: ConsentDecision =
      parsed.decision === 'accepted_all' ||
      parsed.decision === 'rejected_non_essential' ||
      parsed.decision === 'custom'
        ? parsed.decision
        : 'unset';

    return {
      policyVersion: COMPLIANCE_CONFIG.policyVersion,
      decision: gpc ? 'rejected_non_essential' : validDecision,
      personalizedAds: gpc ? false : parsed.personalizedAds === true,
      gpcDetected: gpc,
      updatedAt:
        typeof parsed.updatedAt === 'string'
          ? parsed.updatedAt
          : new Date().toISOString(),
    };
  } catch {
    return defaultState(gpc);
  }
}

export function saveConsentState(next: Omit<ConsentState, 'policyVersion' | 'gpcDetected' | 'updatedAt'>): ConsentState {
  const gpc = detectGpc();
  const state: ConsentState = {
    policyVersion: COMPLIANCE_CONFIG.policyVersion,
    decision: gpc && next.personalizedAds ? 'custom' : next.decision,
    personalizedAds: gpc ? false : next.personalizedAds,
    gpcDetected: gpc,
    updatedAt: new Date().toISOString(),
  };
  try {
    window.localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage unavailable; keep in-memory behavior safe.
  }
  listeners.forEach((fn) => fn(state));
  return state;
}

export function subscribeConsent(listener: ConsentListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function hasConsentDecision(state: ConsentState): boolean {
  return state.decision !== 'unset';
}

export function isPersonalizedAdsAllowed(state: ConsentState): boolean {
  return !state.gpcDetected && state.personalizedAds === true;
}
