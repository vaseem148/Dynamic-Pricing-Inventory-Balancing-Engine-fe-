import { describe, expect, it } from 'vitest';
import { delocalize, directionOf, intlTag, localeOf, localize, switchHref } from './locale';

const url = (path: string) => new URL(path, 'https://thaman.example');

describe('the language of an address', () => {
  it('is English everywhere except behind /ar', () => {
    expect(localeOf('/')).toBe('en');
    expect(localeOf('/products')).toBe('en');
    expect(localeOf('/arabica')).toBe('en');
    expect(localeOf('/ar')).toBe('ar');
    expect(localeOf('/ar/products')).toBe('ar');
  });

  it('comes off and goes on again without a trace', () => {
    expect(delocalize(url('/ar')).pathname).toBe('/');
    expect(delocalize(url('/ar/products/12')).pathname).toBe('/products/12');
    expect(localize(url('/'), 'ar').pathname).toBe('/ar');
    expect(localize(url('/lab'), 'ar').pathname).toBe('/ar/lab');
    expect(localize(url('/ar/lab'), 'ar').pathname).toBe('/ar/lab');
    expect(localize(url('/lab'), 'en').pathname).toBe('/lab');
  });

  it('switches on the same page and keeps the filters', () => {
    expect(switchHref('/products?category=dairy&page=2', 'ar')).toBe('/ar/products?category=dairy&page=2');
    expect(switchHref('/ar/products?category=dairy', 'en')).toBe('/products?category=dairy');
    expect(switchHref('/', 'ar')).toBe('/ar');
    expect(switchHref('/ar', 'en')).toBe('/');
  });

  it('decides the direction, and digits stay Western', () => {
    expect(directionOf('en')).toBe('ltr');
    expect(directionOf('ar')).toBe('rtl');
    expect(new Intl.NumberFormat(intlTag('ar')).format(1234.5)).toBe('1,234.5');
  });
});
