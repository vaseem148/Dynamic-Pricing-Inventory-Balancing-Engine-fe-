// Uses the running site like a visitor would, against the real API.
//   API and web started, then:  pnpm drive [--only language,phone,story,fresh,rules] [--base http://localhost:3020]
// A whole drive opens 13 desks, and the server gives one address no more than 20 in an hour.
import assert from 'node:assert/strict';
import { baseUrl, launch, option, watch } from './browser.mjs';
import { everywhere } from './everywhere.mjs';
import { goods } from './goods.mjs';
import { labels } from './labels.mjs';
import { roles, story } from './story.mjs';
import { prices, products, today, welcome } from './manager.mjs';

const base = baseUrl();
const only = option('only')?.split(',');
let checks = 0;
const ok = (text) => {
  checks += 1;
  console.log(`  ok  ${text}`);
};

const parts = {
  async language() {
    // A browser that wants Arabic, on a page that is English whatever the browser wants.
    const browser = await launch({ language: 'ar-AE' });
    try {
      const page = await browser.newPage();
      await page.setExtraHTTPHeaders({ 'accept-language': 'ar-AE,ar;q=0.9' });
      const problems = watch(page);
      const read = () =>
        page.evaluate(() => ({
          lang: document.documentElement.lang,
          dir: document.documentElement.dir,
          arabic: (document.body.innerText.match(/[\u0600-\u06ff]+/g) ?? []).join(' '),
        }));

      await page.goto(`${base}/`, { waitUntil: 'networkidle2' });
      assert.deepEqual(await read(), { lang: 'en', dir: 'ltr', arabic: 'العربية' });
      ok('/ is English for an Arabic browser, and the only Arabic word is the switch');

      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
        page.click('a[hreflang=ar]'),
      ]);
      const arabic = await read();
      assert.equal(new URL(page.url()).pathname, '/ar');
      assert.deepEqual([arabic.lang, arabic.dir], ['ar', 'rtl']);
      ok('the switch leads to /ar, right to left');

      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle2' }),
        page.click('a[hreflang=en]'),
      ]);
      assert.equal((await read()).lang, 'en');
      ok('and back to English');
      assert.deepEqual(problems, []);
      ok('no errors in the console');
    } finally {
      await browser.close();
    }
  },

  async phone() {
    const browser = await launch();
    try {
      const page = await browser.newPage();
      await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
      for (const path of ['/', '/ar']) {
        await page.goto(base + path, { waitUntil: 'networkidle2' });
        const { inner, scroll } = await page.evaluate(() => ({
          inner: window.innerWidth,
          scroll: document.documentElement.scrollWidth,
        }));
        assert.ok(scroll <= inner, `${path} is ${scroll} px wide on a screen of ${inner} px`);
      }
      ok('fits a phone in both languages');
    } finally {
      await browser.close();
    }
  },

  story: () => story(base, ok),
  roles: () => roles(base, ok),
  labels: () => labels(base, ok),
  welcome: () => welcome(base, ok),
  today: () => today(base, ok),
  prices: () => prices(base, ok),
  products: () => products(base, ok),
  ...goods(base, ok),
  everywhere: () => everywhere(base, ok),
};

for (const [name, run] of Object.entries(parts)) {
  if (only && !only.includes(name)) continue;
  console.log(name);
  await run();
}
console.log(`${checks} checks passed`);
