import { trackEvent } from './events';
import type { ConsentConfig } from './config';

const linkTextLimit = 100;

/**
 * Sends the click events that need no knowledge of the website: contact links and call-to-action elements.
 * The returned function stops the listener.
 */
export function trackClicks(config: ConsentConfig): () => void {
  const onClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    const scheme = (link?.getAttribute('href') ?? '').trim().toLowerCase();
    // a contact link never sends its number or address
    if (scheme.startsWith('tel:')) {
      trackEvent('contact_click', { method: 'phone' });
      return;
    }
    if (scheme.startsWith('mailto:')) {
      trackEvent('contact_click', { method: 'email' });
      return;
    }
    if (!config.ctaSelector) return;
    // a call to action can be a button, or a link that has no href and that a script handles
    const cta = event.target.closest(config.ctaSelector);
    if (!cta) return;
    trackEvent('cta_click', {
      link_text: cta.textContent.trim().replace(/\s+/g, ' ').slice(0, linkTextLimit),
      // always present: an absent key would leave the address of the previous click in the data layer
      link_url: cta.closest<HTMLAnchorElement>('a[href]')?.href ?? '',
    });
  };
  document.addEventListener('click', onClick);
  return () => {
    document.removeEventListener('click', onClick);
  };
}
