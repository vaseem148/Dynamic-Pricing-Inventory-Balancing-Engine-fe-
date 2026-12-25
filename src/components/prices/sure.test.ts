import { describe, expect, it } from 'vitest';
import { translator } from '~/i18n';
import { sureText } from './sure';

const said = (percent: number, locale: 'en' | 'ar' = 'en') =>
  sureText(percent, translator(locale), (value) => `${String(Math.round(value))}%`);

describe('how sure a price is', () => {
  it('is never written as certain, neither yes nor no', () => {
    expect([100, 99.96, 99.2].map((percent) => said(percent))).toEqual(Array(3).fill('more than 99%'));
    expect([0, 0.4].map((percent) => said(percent))).toEqual(Array(2).fill('less than 1%'));
    expect(said(100, 'ar')).not.toContain('100');
  });

  it('is a whole percent between the ends', () => {
    expect([99, 87.4, 1].map((percent) => said(percent))).toEqual(['99%', '87%', '1%']);
  });
});
