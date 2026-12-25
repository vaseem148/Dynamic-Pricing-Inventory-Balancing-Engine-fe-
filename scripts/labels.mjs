// A store manager sees one shelf. The pricing manager goes where labels do not answer and mends them, with the keyboard only.
import assert from 'node:assert/strict';
import { launch, watch } from './browser.mjs';
import { comeIn } from './story.mjs';

export async function labels(base, ok) {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    const problems = watch(page);
    const press = async (text) => {
      const words = `[contains(., "${text}")]`;
      const target = await page.waitForSelector(`::-p-xpath(//button${words} | //nav//a${words})`);
      await target.focus();
      await page.keyboard.press('Enter');
    };
    const ask = (path) => page.evaluate(async (from) => (await fetch(`/api/v1${from}`)).json(), path);

    await comeIn(page, base, 'Store manager', { keyboard: true });
    await page.waitForFunction(() => location.pathname === '/fresh');
    await press('Shelf labels');
    await page.waitForFunction(() => /^\/labels\/\d+$/.test(location.pathname));
    const store = Number(new URL(page.url()).pathname.split('/')[2]);
    await page.waitForSelector('.shelf li');
    ok(`a store manager comes to the own shelf, /labels/${store}`);

    await page.goto(`${base}/labels/${store === 1 ? 2 : 1}`, { waitUntil: 'networkidle2' });
    assert.equal(new URL(page.url()).pathname, `/labels/${store}`);
    ok('and sees no other');

    await comeIn(page, base, 'Pricing manager', { keyboard: true });
    await page.waitForFunction(() => location.pathname === '/today');
    // On most mornings a few labels do not answer. If none does today, the next morning is asked.
    const byNeed = async () => (await ask('/labels')).stores.toSorted((a, b) => b.silent - a.silent);
    let [{ store_id: worst, silent: needs }] = await byNeed();
    for (let night = 0; needs === 0 && night < 3; night += 1) {
      const { day_number: day } = (await ask('/session')).clock;
      await page.evaluate(() => fetch('/api/v1/clock/next', { method: 'POST' }));
      await page.waitForFunction(
        async (now) => (await (await fetch('/api/v1/session')).json()).clock.day_number > now,
        { polling: 1000, timeout: 120_000 },
        day,
      );
      [{ store_id: worst, silent: needs }] = await byNeed();
    }
    const silent = async () => (await ask(`/labels/${worst}`)).store.silent;
    await page.goto(`${base}/labels/${worst}`, { waitUntil: 'networkidle2' });

    // What the page says about labels that do not answer, until it says what it should.
    const says = (count) =>
      page.waitForFunction(
        (words) => {
          const text = document.querySelector('main')?.innerText ?? '';
          return words ? text.includes(words) : !text.includes('not answer');
        },
        {},
        count === 0 ? '' : count === 1 ? 'This label does not answer' : `These ${count} labels do not answer`,
      );
    const before = await silent();
    await says(before);
    if (before > 1) {
      await press('Put right');
      await says(before - 1);
      assert.equal(await silent(), before - 1);
    }
    if (before > 0) {
      await press(`Put ${Math.max(1, before - 1)} label`);
      await says(0);
      assert.equal(await silent(), 0);
    }
    ok(`in store ${worst}, ${before} labels that did not answer are mended`);

    const file = await page.evaluate(
      async (id) => (await fetch(`/api/v1/exports/tills.csv?store_id=${id}`)).text(),
      store,
    );
    const { store: counted } = await ask(`/labels/${store}`);
    assert.equal(file.trim().split('\n').length, counted.labels + 1);
    ok(`the file for the tills has ${counted.labels} prices`);
    assert.deepEqual(problems, []);
    ok('no errors in the console');
  } finally {
    await browser.close();
  }
}
