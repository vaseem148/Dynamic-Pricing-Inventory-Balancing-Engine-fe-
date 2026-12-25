// Every page, in both languages, on a wide screen in the light and on a phone in the dark. On each of them: no error in the
// console, no word of the other language, nothing left unfilled, nothing wider than the screen, and nothing serious that axe
// finds. Works against the real API and against the examples (EXAMPLES=1).
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { launch, watch } from './browser.mjs';

const PAGES = [
  '/',
  '/today',
  '/prices',
  '/changes',
  '/products',
  '/products/1',
  '/fresh',
  '/stock',
  '/labels',
  '/labels/1',
  '/experiments',
  '/lab',
  '/truth',
  '/calendar',
  '/rules',
  '/log',
  '/not/a/page',
];

const LOOKS = [
  { name: 'wide', width: 1440, height: 900, scheme: 'light' },
  { name: 'phone', width: 390, height: 844, scheme: 'dark' },
];

const AT_ONCE = 3; // windows
const PATIENCE = 15_000; // milliseconds for one page; the free computers of GitHub are slow

/** Runs in the page. Returns what a visitor would stumble over. */
function look() {
  const found = [];
  const { lang, dir } = document.documentElement;
  if (dir !== (lang === 'ar' ? 'rtl' : 'ltr')) found.push(`lang ${lang} with dir ${dir}`);
  if (document.documentElement.scrollWidth > window.innerWidth) {
    const wide = [...document.querySelectorAll('body *')]
      .filter((one) => one.getBoundingClientRect().right > window.innerWidth + 1)
      .slice(0, 3)
      .map(
        (one) => `<${one.tagName.toLowerCase()} class="${String(one.getAttribute('class')).slice(0, 60)}">`,
      );
    found.push(`${document.documentElement.scrollWidth} px wide on ${window.innerWidth}: ${wide.join(' ')}`);
  }
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const holder = node.parentElement;
    if (!holder || holder.closest('script, style, noscript, code')) continue;
    // Words of the other language are fine where they say so: the switch, the second name on a label.
    const said = holder.closest('[lang]')?.getAttribute('lang');
    const text = node.data.replace(/[\u2066-\u2069]/g, '').trim();
    if (said === 'en' && /[\u0600-\u06ff]/.test(text))
      found.push(`Arabic on an English page: ${text.slice(0, 60)}`);
    if (said === 'ar' && /[a-z]{2,}(\s+[a-z]{2,}){2,}/i.test(text)) {
      found.push(`English on an Arabic page: ${text.slice(0, 60)}`);
    }
    if (/\{\w+\}|undefined|\bNaN\b|\[object |Infinity/.test(text))
      found.push(`not filled: ${text.slice(0, 60)}`);
  }
  return found;
}

/** A desk of a role, whose day stands still, so that no night changes a page while it is looked at. */
export async function signIn(page, base, role) {
  await page.goto(`${base}/`, { waitUntil: 'domcontentloaded' });
  const status = await page.evaluate(async (as) => {
    const answer = await fetch('/api/v1/session', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ role: as }),
    });
    return answer.status;
  }, role);
  assert.equal(status, 201, 'signing in');
  await page.evaluate(() =>
    fetch('/api/v1/clock', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ playing: false }),
    }),
  );
}

export async function everywhere(base, ok) {
  const axe = await readFile(createRequire(import.meta.url).resolve('axe-core/axe.min.js'), 'utf8');
  const browser = await launch({ language: 'ar-AE' }); // it wants Arabic, and must not get it by itself
  const wrong = [];
  try {
    const door = await browser.newPage();
    await signIn(door, base, 'manager');
    const one = await door.evaluate(async () => {
      const answer = await fetch('/api/v1/experiments');
      return (await answer.json()).items?.[0]?.id;
    });
    await door.close();
    const paths = one ? [...PAGES, `/experiments/${one}`] : PAGES;
    const visits = LOOKS.flatMap((look) =>
      ['', '/ar'].flatMap((language) =>
        paths.map((path) => ({ look, path: language + (path === '/' && language ? '' : path) })),
      ),
    );
    const total = visits.length;

    const window = async () => {
      // A window of its own: a tab in the background draws no frames, and what waits for one would never be there.
      const page = await browser.newPage({ type: 'window' });
      const problems = watch(page);
      for (let visit = visits.shift(); visit; visit = visits.shift()) {
        const { look: screen, path } = visit;
        const where = `${screen.name} ${path}`;
        problems.length = 0;
        await page.setViewport({ width: screen.width, height: screen.height, isMobile: screen.width < 500 });
        await page.emulateMediaFeatures([
          { name: 'prefers-color-scheme', value: screen.scheme },
          { name: 'prefers-reduced-motion', value: 'reduce' },
        ]);
        const there = await page
          .goto(base + path, { waitUntil: 'domcontentloaded', timeout: PATIENCE })
          .catch((error) => void wrong.push(`${where}: ${String(error)}`));
        if (!there) continue;
        // Finished means what a person would call finished: the headline stands there, and nothing says "loading". Asked by
        // a timer, because a tab in the background draws no frames.
        const patience = { timeout: PATIENCE, polling: 100 };
        await page
          .waitForFunction(() => document.querySelector('h1'), patience)
          .catch(() => wrong.push(`${where}: no headline`));
        await page
          .waitForFunction(
            () => ![...document.querySelectorAll('[data-loading]')].some((one) => one.checkVisibility()),
            patience,
          )
          .catch(() => wrong.push(`${where}: still loading`));
        await page.evaluate(() => document.fonts.ready.then(() => undefined));
        await new Promise((resolve) => setTimeout(resolve, 300));
        const missing = path.endsWith('/not/a/page');
        for (const problem of problems) {
          if (!missing && !problem.includes('/not/a/page')) wrong.push(`${where}: ${problem}`);
        }
        for (const problem of await page.evaluate(look)) wrong.push(`${where}: ${problem}`);
        await page.evaluate(axe);
        const serious = await page.evaluate(async () => {
          const tags = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'];
          const { violations } = await window.axe.run(document, { runOnly: { type: 'tag', values: tags } });
          return violations
            .filter((one) => ['serious', 'critical'].includes(one.impact))
            .map((one) => `${one.id} (${one.nodes.length}): ${one.nodes[0].target.join(' ')}`.slice(0, 200));
        });
        for (const problem of serious) wrong.push(`${where}: axe ${problem}`);
      }
      await page.close();
    };
    await Promise.all(Array.from({ length: AT_ONCE }, window));
    assert.deepEqual([...new Set(wrong)], []);
    ok(
      `${total} views of ${paths.length} pages: nothing wrong in either language, on a wide screen and on a phone`,
    );
  } finally {
    await browser.close();
  }
}
