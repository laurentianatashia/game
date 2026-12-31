import { describe, it, expect, beforeEach } from 'vitest';
import { t, setLocale, getLocale, STRINGS } from '../src/data/i18n.js';

describe('i18n', () => {
  beforeEach(() => {
    localStorage.clear();
    setLocale('en');
  });

  it('defaults to English', () => {
    expect(getLocale()).toBe('en');
  });

  it('returns English string by default', () => {
    expect(t('menu.start')).toBe('START');
  });

  it('switches to Indonesian', () => {
    setLocale('id');
    expect(t('menu.start')).toBe('MULAI');
  });

  it('persists locale to localStorage', () => {
    setLocale('id');
    expect(localStorage.getItem('poipoi-game:locale')).toBe('id');
  });

  it('interpolates variables', () => {
    expect(t('gameover.snacks', { count: 5 })).toBe('Snacks collected: 5');
    setLocale('id');
    expect(t('gameover.snacks', { count: 5 })).toBe('Snack dikumpulkan: 5');
  });

  it('has all required keys in both locales', () => {
    for (const locale of ['en', 'id']) {
      setLocale(locale);
      for (const key of Object.keys(STRINGS.en)) {
        expect(STRINGS[locale][key], `missing ${locale}:${key}`).toBeDefined();
      }
    }
  });
});
