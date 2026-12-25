import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { saveChoice, setDefaultConsent, updateConsent } from '../assets/consent';
import { readChoice } from '../assets/storage';
import { config, dataLayerEntries, resetPage, signals } from './helpers';

beforeEach(resetPage);
afterEach(() => {
  vi.unstubAllGlobals();
});

describe('consent signals', () => {
  it('denies all four signals by default', () => {
    setDefaultConsent();
    expect(dataLayerEntries()).toEqual([['consent', 'default', signals(false, false)]]);
  });

  it.each([
    { name: 'reject all', analytics: false, marketing: false },
    { name: 'analytics only', analytics: true, marketing: false },
    { name: 'allow all', analytics: true, marketing: true },
    { name: 'marketing only', analytics: false, marketing: true },
  ])('maps the choice "$name" to its signals', ({ analytics, marketing }) => {
    updateConsent({ analytics, marketing });
    expect(dataLayerEntries()).toEqual([['consent', 'update', signals(analytics, marketing)]]);
  });

  it('pushes a consent command as an arguments object', () => {
    setDefaultConsent();
    const entry = (window as unknown as { dataLayer: unknown[] }).dataLayer[0];
    expect(Object.prototype.toString.call(entry)).toBe('[object Arguments]');
  });
});

describe('saveChoice', () => {
  it('stores the choice, updates the consent and pushes the consent_update event', () => {
    saveChoice({ analytics: true, marketing: false }, config);

    expect(readChoice()).toEqual({ analytics: true, marketing: false });
    expect(dataLayerEntries()).toEqual([
      ['consent', 'update', signals(true, false)],
      { event: 'consent_update', consent_analytics: true, consent_marketing: false },
    ]);
  });

  it('sends the choice to the server log', () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', fetchMock);

    saveChoice({ analytics: true, marketing: true }, { ...config, consentLogUrl: '/api/cookie_consent' });

    expect(fetchMock).toHaveBeenCalledWith('/api/cookie_consent', {
      method: 'POST',
      headers: { 'Content-Type': 'application/ld+json' },
      body: JSON.stringify({ preferences: ['analytics', 'marketing'] }),
    });
  });

  it('sends no request without a log address', () => {
    const fetchMock = vi.fn(() => Promise.resolve(new Response()));
    vi.stubGlobal('fetch', fetchMock);

    saveChoice({ analytics: false, marketing: false }, config);

    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('keeps the consent when the server log fails', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('offline'))));

    expect(() => {
      saveChoice({ analytics: true, marketing: false }, { ...config, consentLogUrl: '/log' });
    }).not.toThrow();
    // the rejected request must not become an unhandled rejection
    await Promise.resolve();
    expect(readChoice()).toEqual({ analytics: true, marketing: false });
  });
});
