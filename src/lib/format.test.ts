import { describe, expect, it } from 'vitest';
import { addDays, datesIn, daysBetween, weekdayOf } from './dates';
import { moneyIn, percentIn, perUnit } from './money';

const plain = (text: string) => text.replace(/\u00a0/g, ' ');

describe('money', () => {
  it('is written from fils, never rounded on a price', () => {
    const money = moneyIn('en');
    expect(plain(money.price(1295))).toBe('AED 12.95');
    expect(plain(money.price(5))).toBe('AED 0.05');
    expect(plain(money.sum(7_236_074))).toBe('AED 72,361');
    expect(plain(money.gain(124_000))).toBe('+AED 1,240');
    expect(plain(money.gain(-49))).toBe('AED 0');
    expect(plain(money.gain(-124_000))).toBe('\u2212AED 1,240');
  });

  it('has the currency after the number in Arabic, with the same digits', () => {
    expect(plain(moneyIn('ar').price(1295))).toBe('12.95 درهم');
  });

  it('keeps a sign on the left of its number in Arabic', () => {
    expect(plain(moneyIn('ar').gain(287_000))).toBe('\u2066+2,870\u2069 درهم');
    expect(plain(moneyIn('ar').gain(-4_000))).toBe('\u2066\u221240\u2069 درهم');
  });

  it('gives a change its sign, and nothing to no change', () => {
    const change = percentIn('en');
    expect([change(4.25), change(-3), change(0)]).toEqual(['+4.3%', '\u22123%', '0%']);
  });

  it('knows the price of one kilogram', () => {
    expect(perUnit(1295, 1.5)).toBe(863);
  });
});

describe('days', () => {
  it('are counted without hours, over months and years and in both directions', () => {
    expect(addDays('2027-02-28', 1)).toBe('2027-03-01');
    expect(daysBetween('2027-01-18', '2027-02-08')).toBe(21);
    expect(daysBetween('2027-02-08', '2027-01-18')).toBe(-21);
    expect([weekdayOf('2027-01-18'), weekdayOf('2027-01-24')]).toEqual([1, 7]);
  });

  it('are written the way people here write them', () => {
    const dates = datesIn('en');
    expect(dates.day('2027-01-18')).toBe('Mon 18 Jan');
    expect(dates.long('2027-02-08')).toBe('8 February 2027');
    expect(datesIn('ar').long('2027-02-08')).toContain('2027');
  });
});
