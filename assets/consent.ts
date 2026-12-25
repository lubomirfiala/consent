import { dataLayer, trackEvent } from './events';
import { writeChoice } from './storage';
import type { Choice } from './storage';
import type { ConsentConfig } from './config';

type SignalValue = 'granted' | 'denied';

interface ConsentSignals {
  analytics_storage: SignalValue;
  ad_storage: SignalValue;
  ad_user_data: SignalValue;
  ad_personalization: SignalValue;
}

function gtag(..._args: unknown[]): void {
  // The tag manager reads a consent command only from an `arguments` object, not from an array.
  // eslint-disable-next-line prefer-rest-params
  dataLayer().push(arguments);
}

const signalValue = (granted: boolean): SignalValue => (granted ? 'granted' : 'denied');

function getConsentSignals(choice: Choice | null): ConsentSignals {
  const analytics = signalValue(choice?.analytics === true);
  const marketing = signalValue(choice?.marketing === true);
  return {
    analytics_storage: analytics,
    ad_storage: marketing,
    ad_user_data: marketing,
    ad_personalization: marketing,
  };
}

/**
 * Denies all signals. This must run before the tag manager loads.
 */
export function setDefaultConsent(): void {
  gtag('consent', 'default', getConsentSignals(null));
}

export function updateConsent(choice: Choice): void {
  gtag('consent', 'update', getConsentSignals(choice));
}

function logChoice(choice: Choice, url: string): void {
  const preferences: string[] = [];
  if (choice.analytics) preferences.push('analytics');
  if (choice.marketing) preferences.push('marketing');
  // the log is a record only; its failure must not stop the consent
  fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/ld+json' },
    body: JSON.stringify({ preferences }),
  }).catch(() => undefined);
}

/**
 * Applies a choice that the visitor made now: stores it, tells the tag manager and writes the server log.
 */
export function saveChoice(choice: Choice, config: ConsentConfig): void {
  writeChoice(choice);
  updateConsent(choice);
  // tags that do not read the consent signals use this event as their trigger
  trackEvent('consent_update', {
    consent_analytics: choice.analytics,
    consent_marketing: choice.marketing,
  });
  if (config.consentLogUrl) logChoice(choice, config.consentLogUrl);
}
