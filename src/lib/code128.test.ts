import { describe, expect, it } from 'vitest';
import { bars, productCode, QUIET, symbolsOf } from './code128';

describe('Code 128', () => {
  it('knows the check digit of an example that was worked out by hand', () => {
    // 105 + 1 x 0 + 2 x 0 + 3 x 17 = 156, and 156 modulo 103 is 53.
    expect(symbolsOf('000017')).toEqual([105, 0, 0, 17, 53, 106]);
  });

  it('is as wide as its symbols: eleven modules each, thirteen for the stop', () => {
    expect(bars('000017').modules).toBe(2 * QUIET + 5 * 11 + 13);
  });

  it('draws different bars for every product', () => {
    const paths = Array.from({ length: 300 }, (_, at) => bars(productCode(at + 1)).path);
    expect(new Set(paths).size).toBe(300);
  });

  it('refuses what set C cannot say', () => {
    expect(() => symbolsOf('123')).toThrow();
    expect(() => symbolsOf('12a4')).toThrow();
  });
});
