import { trackEvent } from './events';
import type { ConsentConfig } from './config';

const linkTextLimit = 100;

/**
 * Sends the click events that need no knowledge of the website: contact links and call-to-action links.
 * The returned function stops the listener.
 */
export function trackClicks(config: ConsentConfig): () => void {
  const onClick = (event: MouseEvent): void => {
    if (!(event.target instanceof Element)) return;
    const link = event.target.closest<HTMLAnchorElement>('a[href]');
    if (!link) return;
    const scheme = (link.getAttribute('href') ?? '').trim().toLowerCase();
    // a contact link never sends its number or address
    if (scheme.startsWith('tel:')) {
      trackEvent('contact_click', { method: 'phone' });
      return;
    }
    if (scheme.startsWith('mailto:')) {
      trackEvent('contact_click', { method: 'email' });
      return;
    }
    if (config.ctaSelector && link.matches(config.ctaSelector)) {
      trackEvent('cta_click', {
        link_text: link.textContent.trim().replace(/\s+/g, ' ').slice(0, linkTextLimit),
        link_url: link.href,
      });
    }
  };
  document.addEventListener('click', onClick);
  return () => {
    document.removeEventListener('click', onClick);
  };
}
