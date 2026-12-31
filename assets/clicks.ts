import { trackEvent } from './events';
import type { ConsentConfig } from './config';

const linkTextLimit = 100;

type ContactMethod = 'phone' | 'email';

/** The link that the element is in, or the element itself. Only a link with an address counts. */
function linkAround(element: Element): HTMLAnchorElement | null {
  return element.closest<HTMLAnchorElement>('a[href]');
}

/** How a phone link or an e-mail link contacts the company. Null for all other links. */
function contactMethod(link: HTMLAnchorElement | null): ContactMethod | null {
  const address = (link?.getAttribute('href') ?? '').trim().toLowerCase();
  if (address.startsWith('tel:')) return 'phone';
  if (address.startsWith('mailto:')) return 'email';
  return null;
}

/** The text of the element on one line, cut to the length limit. */
function shortText(element: Element): string {
  return element.textContent.trim().replace(/\s+/g, ' ').slice(0, linkTextLimit);
}

/**
 * Sends the click events that need no knowledge of the website: contact links and call-to-action elements.
 * The returned function stops the listener.
 */
export function trackClicks(config: ConsentConfig): () => void {
  const onClick = (event: MouseEvent): void => {
    const clicked = event.target;
    if (!(clicked instanceof Element)) return;

    // A contact link has priority: it sends only the method, never its number or address.
    const method = contactMethod(linkAround(clicked));
    if (method) {
      trackEvent('contact_click', { method });
      return;
    }

    // A call to action can be a button, or a link that has no href and that a script handles.
    const cta = config.ctaSelector ? clicked.closest(config.ctaSelector) : null;
    if (cta) {
      trackEvent('cta_click', {
        link_text: shortText(cta),
        // always present: an absent key would leave the address of the previous click in the data layer
        link_url: linkAround(cta)?.href ?? '',
      });
    }
  };

  // The capture phase: website code that stops a click in the bubble phase must not hide the click.
  document.addEventListener('click', onClick, true);
  return () => {
    document.removeEventListener('click', onClick, true);
  };
}
