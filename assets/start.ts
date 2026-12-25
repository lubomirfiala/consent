import { trackClicks } from './clicks';
import { readConfig, readContainerIds } from './config';
import { setDefaultConsent, updateConsent } from './consent';
import { loadGtm } from './gtm';
import { readChoice } from './storage';
import { mountConsentUi } from './ui';

/**
 * Runs one time for each page load.
 */
export function start(): void {
  const config = readConfig();

  // The order matters: the tag manager must find the consent in the data layer when it starts.
  setDefaultConsent();
  const storedChoice = readChoice();
  if (storedChoice) updateConsent(storedChoice);
  readContainerIds().forEach(loadGtm);

  trackClicks(config);

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { mountConsentUi(config); }, { once: true });
  } else {
    mountConsentUi(config);
  }
}
