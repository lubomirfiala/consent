import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { readChoice, writeChoice } from '../assets/storage';
import { resetPage, storeRaw } from './helpers';

beforeEach(resetPage);
afterEach(() => {
  vi.restoreAllMocks();
});

describe('stored choice', () => {
  it('gives null when nothing is stored', () => {
    expect(readChoice()).toBeNull();
  });

  it('reads a value in the format of the earlier Pinia store', () => {
    storeRaw('{"preferences":{"evaluated":true,"analytics":true,"marketing":false,"version":1,"response":null}}');
    expect(readChoice()).toEqual({ analytics: true, marketing: false });
  });

  it('reads back what it wrote', () => {
    writeChoice({ analytics: false, marketing: true });
    expect(readChoice()).toEqual({ analytics: false, marketing: true });
  });

  it('keeps the key and the shape of the earlier store', () => {
    writeChoice({ analytics: true, marketing: true });
    expect(JSON.parse(localStorage.getItem('CookiePreferences') ?? '')).toEqual({
      preferences: { evaluated: true, analytics: true, marketing: true, version: 1 },
    });
  });

  it('ignores a value of a visitor who did not choose', () => {
    storeRaw('{"preferences":{"evaluated":false,"analytics":true,"marketing":true,"version":1}}');
    expect(readChoice()).toBeNull();
  });

  it.each(['not json', 'null', '{}', '[]', '{"preferences":"x"}'])('ignores the damaged value %s', (value) => {
    storeRaw(value);
    expect(readChoice()).toBeNull();
  });

  it('works without access to the storage', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new Error('denied');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('denied');
    });

    expect(readChoice()).toBeNull();
    expect(() => {
      writeChoice({ analytics: true, marketing: true });
    }).not.toThrow();
  });
});
