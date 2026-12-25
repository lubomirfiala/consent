import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { trackClicks } from '../assets/clicks';
import { config, dataLayerEntries, resetPage } from './helpers';

let stop: () => void = () => undefined;

beforeEach(resetPage);
afterEach(() => {
  stop();
});

function clickLink(html: string): void {
  document.body.innerHTML = html;
  // the test environment has no navigation
  document.body.addEventListener('click', (event) => { event.preventDefault(); });
  // a click on a child element must count for its link
  (document.querySelector<HTMLElement>('[data-target]') ?? document.querySelector('a'))?.click();
}

describe('click events', () => {
  it.each([
    { href: 'tel:+420123456789', method: 'phone' },
    { href: 'TEL:+420123456789', method: 'phone' },
    { href: ' mailto:info@example.com', method: 'email' },
    { href: 'MailTo:info@example.com', method: 'email' },
  ])('sends contact_click for $href', ({ href, method }) => {
    stop = trackClicks({ ...config, ctaSelector: 'a.btn' });
    clickLink(`<a class="btn" href="${href}"><span data-target>Contact</span></a>`);

    expect(dataLayerEntries()).toEqual([{ event: 'contact_click', method }]);
  });

  it('never sends a number or an address', () => {
    stop = trackClicks({ ...config, ctaSelector: 'a' });
    clickLink('<a href="tel:+420123456789">+420 123 456 789</a>');
    clickLink('<a href="mailto:info@example.com">info@example.com</a>');

    const sent = JSON.stringify(dataLayerEntries());
    expect(sent).not.toContain('123');
    expect(sent).not.toContain('example.com');
  });

  it('sends cta_click for a link that matches the selector', () => {
    stop = trackClicks({ ...config, ctaSelector: 'a.btn' });
    clickLink('<a class="btn" href="/contact">  Get an\n   offer </a>');

    expect(dataLayerEntries()).toEqual([
      { event: 'cta_click', link_text: 'Get an offer', link_url: new URL('/contact', location.href).href },
    ]);
  });

  it('cuts the link text to 100 characters', () => {
    stop = trackClicks({ ...config, ctaSelector: 'a.btn' });
    clickLink(`<a class="btn" href="/x">${'a'.repeat(150)}</a>`);

    expect(dataLayerEntries()).toEqual([expect.objectContaining({ link_text: 'a'.repeat(100) })]);
  });

  it('sends nothing for other links and without a selector', () => {
    stop = trackClicks({ ...config, ctaSelector: 'a.btn' });
    clickLink('<a href="/contact">Contact</a>');
    stop();
    stop = trackClicks(config);
    clickLink('<a class="btn" href="/contact">Contact</a>');

    expect(dataLayerEntries()).toEqual([]);
  });
});
