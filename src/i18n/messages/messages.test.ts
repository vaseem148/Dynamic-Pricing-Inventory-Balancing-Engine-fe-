import { describe, expect, it } from 'vitest';
import { translator } from '..';
import { ar } from './ar';
import { en, type MessageKey } from './en';
import type { ArabicForms, Message } from './message';

const files = import.meta.glob<Record<string, Record<string, Message>>>('./{en,ar}/*.ts', { eager: true });
const parts = Object.entries(files).filter(([path]) => !path.endsWith('index.ts'));

/** The names in braces, sorted: both languages have to fill the same ones. */
const holes = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((match) => String(match[1])).sort();
const texts = (message: Message) => (typeof message === 'string' ? [message] : Object.values(message));

describe('the messages', () => {
  it('begin with the name of their part, so that no part can overwrite another', () => {
    expect(parts).toHaveLength(34);
    for (const [path, exported] of parts) {
      const part = path.split('/').at(-1)?.replace('.ts', '') ?? '';
      // The first texts of the site are older than the parts.
      const allowed =
        part === 'common' ? /^(app|language|status|demo|common|error)\./ : new RegExp(`^${part}\\.`);
      for (const key of Object.keys(exported[part] ?? {})) expect(key, path).toMatch(allowed);
    }
  });

  it('fill the same values in both languages', () => {
    for (const key of Object.keys(en) as MessageKey[]) {
      const english: Message = en[key];
      const wanted = [...new Set(texts(english).flatMap(holes))];
      for (const text of texts(ar[key])) {
        for (const hole of holes(text)) expect(wanted, `${key} in Arabic`).toContain(hole);
      }
      if (typeof english === 'string') expect(holes(ar[key] as string), key).toEqual(holes(english));
    }
  });

  it('have no Arabic in the English files except the name of the switch', () => {
    const arabic = (Object.keys(en) as MessageKey[]).filter((key) =>
      texts(en[key]).some((text) => /\p{Script=Arabic}/u.test(text)),
    );
    expect(arabic).toEqual(['language.switch']);
  });

  it('write "one" and "two" as words in Arabic, where the number may be missing, and everywhere else the number', () => {
    for (const [key, message] of Object.entries(ar) as [string, Message][]) {
      if (typeof message === 'string') continue;
      const forms = message as ArabicForms;
      for (const form of [forms.few, forms.many, forms.other]) expect(form, key).toContain('{count}');
    }
  });
});

describe('counting', () => {
  it('chooses the English form', () => {
    const t = translator('en');
    expect(t('common.products', { count: 1 })).toBe('1 product');
    expect(t('common.products', { count: 1240 })).toBe('1,240 products');
  });

  it('chooses among the six Arabic forms', () => {
    const t = translator('ar');
    const plain = (count: number) => t('common.days', { count }).replace(/[\u2068\u2069]/g, '');
    expect([0, 1, 2, 3, 11, 100].map(plain)).toEqual([
      'أقل من يوم',
      'يوم واحد',
      'يومان',
      '3 أيام',
      '11 يومًا',
      '100 يوم',
    ]);
  });
});
