import { beforeEach, describe, expect, it } from 'vitest';
import { start } from '../assets/start';
import { addContainerId, dataLayerEntries, resetPage, signals, storeRaw } from './helpers';

beforeEach(resetPage);

const gtmScripts = (): string[] => Array.from(document.head.querySelectorAll('script'))
  .map((script) => script.src)
  .filter((src) => src.includes('googletagmanager.com'));

describe('start', () => {
  it('sets the default before it loads the tag manager', () => {
    addContainerId('GTM-TEST');
    start();

    expect(dataLayerEntries()).toEqual([
      ['consent', 'default', signals(false, false)],
      { 'gtm.start': expect.any(Number) as number, event: 'gtm.js' },
    ]);
    expect(gtmScripts()).toEqual(['https://www.googletagmanager.com/gtm.js?id=GTM-TEST']);
  });

  it('sends the stored choice between the default and the tag manager', () => {
    storeRaw('{"preferences":{"evaluated":true,"analytics":true,"marketing":false,"version":1}}');
    addContainerId('GTM-TEST');
    start();

    expect(dataLayerEntries()).toEqual([
      ['consent', 'default', signals(false, false)],
      ['consent', 'update', signals(true, false)],
      { 'gtm.start': expect.any(Number) as number, event: 'gtm.js' },
    ]);
  });

  it('loads no tag manager without a container ID', () => {
    start();

    expect(dataLayerEntries()).toEqual([['consent', 'default', signals(false, false)]]);
    expect(gtmScripts()).toEqual([]);
  });

  it('loads each container one time', () => {
    addContainerId('GTM-ONE');
    addContainerId('GTM-TWO');
    addContainerId('GTM-ONE');
    start();

    expect(gtmScripts()).toEqual([
      'https://www.googletagmanager.com/gtm.js?id=GTM-ONE',
      'https://www.googletagmanager.com/gtm.js?id=GTM-TWO',
    ]);
  });

  it('shows the cookie bar only to a visitor without a stored choice', () => {
    start();
    expect(document.querySelector('.consent-bar')).not.toBeNull();

    resetPage();
    storeRaw('{"preferences":{"evaluated":true,"analytics":false,"marketing":false,"version":1}}');
    start();
    expect(document.querySelector('.consent-bar')).toBeNull();
  });

  it('applies the choice of a bar button and removes the bar', () => {
    start();
    const buttons = document.querySelectorAll<HTMLButtonElement>('.consent-bar button');
    buttons[1]?.click();

    expect(dataLayerEntries().slice(1)).toEqual([
      ['consent', 'update', signals(true, false)],
      { event: 'consent_update', consent_analytics: true, consent_marketing: false },
    ]);
    expect(document.querySelector('.consent-bar')).toBeNull();
  });
});
