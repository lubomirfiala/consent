import { describe, expect, it } from 'vitest';
import { getTexts } from '../assets/translations';

const locales = ['cs', 'en', 'sk', 'de', 'pl'];

describe('translations', () => {
  it('has each text in each language', () => {
    const keys = Object.keys(getTexts('en')).sort();
    for (const locale of locales) {
      const texts = getTexts(locale);
      expect(Object.keys(texts).sort(), locale).toEqual(keys);
      for (const text of Object.values<string>({ ...texts })) {
        expect(text.trim(), locale).not.toBe('');
      }
    }
  });

  it('has a different text set for each language', () => {
    const titles = locales.map((locale) => getTexts(locale).intro);
    expect(new Set(titles).size).toBe(locales.length);
  });

  it('keeps the link marker in each policy notice', () => {
    for (const locale of locales) {
      expect(getTexts(locale).policyNotice, locale).toContain('{link}');
    }
  });

  it.each(['cs_CZ', 'CS', 'cs-cz'])('accepts the locale form %s', (locale) => {
    expect(getTexts(locale)).toBe(getTexts('cs'));
  });

  it.each(['fr', '', 'xx_YY'])('gives English for the unknown locale "%s"', (locale) => {
    expect(getTexts(locale)).toBe(getTexts('en'));
  });
});
