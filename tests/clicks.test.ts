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
  (document.querySelector<HTMLElement>('[data-target]') ?? document.body.firstElementChild as HTMLElement | null)?.click();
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

  it('sends cta_click for a button, with an empty link_url', () => {
    stop = trackClicks({ ...config, ctaSelector: '.btn' });
    clickLink('<button type="button" class="btn"><span data-target>Open the form</span></button>');

    expect(dataLayerEntries()).toEqual([{ event: 'cta_click', link_text: 'Open the form', link_url: '' }]);
  });

  it('sends cta_click for a link without an href', () => {
    stop = trackClicks({ ...config, ctaSelector: '.btn' });
    clickLink('<a class="btn" role="button">Open the form</a>');

    expect(dataLayerEntries()).toEqual([{ event: 'cta_click', link_text: 'Open the form', link_url: '' }]);
  });

  it('takes link_url from the link around a matching element', () => {
    stop = trackClicks({ ...config, ctaSelector: '.btn' });
    clickLink('<a href="/contact"><span class="btn" data-target>Contact</span></a>');

    expect(dataLayerEntries()).toEqual([
      { event: 'cta_click', link_text: 'Contact', link_url: new URL('/contact', location.href).href },
    ]);
  });

  it('sends the events when website code stops the click', () => {
    stop = trackClicks({ ...config, ctaSelector: '.btn' });
    document.body.innerHTML = '<button type="button" class="btn">Open the form</button><a href="tel:+420123456789">Call</a>';
    document.body.querySelectorAll<HTMLElement>('button, a').forEach((element) => {
      element.addEventListener('click', (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      element.click();
    });

    expect(dataLayerEntries()).toEqual([
      { event: 'cta_click', link_text: 'Open the form', link_url: '' },
      { event: 'contact_click', method: 'phone' },
    ]);
  });

  it('sends nothing after the stop function', () => {
    trackClicks({ ...config, ctaSelector: '.btn' })();
    clickLink('<button type="button" class="btn">Open the form</button>');

    expect(dataLayerEntries()).toEqual([]);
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
