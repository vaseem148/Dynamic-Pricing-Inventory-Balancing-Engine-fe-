// The way of one price from the proposal to the shelf, gone with the mouse and by the words on the page, like a visitor would.
// A second tab of the same visitor is never touched after it is open: whatever is new there came through the live stream.
import assert from 'node:assert/strict';
import { launch, watch } from './browser.mjs';

const PATIENCE = 20_000;
const ONE_NIGHT = 120_000; // the free computers of GitHub are slow
const WIDE = { width: 1440, height: 900 };

const button = (words) => `::-p-xpath(//button[contains(normalize-space(.), "${words}")])`;
const ask = (page, path) =>
  page.evaluate(async (at) => {
    const answer = await fetch(`/api/v1${at}`);
    return { status: answer.status, body: answer.ok ? await answer.json() : null };
  }, path);
const at = (page, pathname) =>
  page.waitForFunction((path) => window.location.pathname === path, { polling: 100 }, pathname);

/** Comes in through the first page, with the mouse or with the keyboard. Before the page is awake neither does anything, so
 *  it is repeated until the door opens. */
export async function comeIn(page, base, role, { keyboard = false } = {}) {
  await page.goto(`${base}/`, { waitUntil: 'networkidle2' });
  for (let tries = 0; tries < 10; tries += 1) {
    if (keyboard) {
      const door = await page.waitForSelector(button(role));
      await door.focus();
      await page.keyboard.press('Enter');
    } else await page.locator(button(role)).click();
    const inside = await page
      .waitForFunction(() => window.location.pathname !== '/', { timeout: 4_000, polling: 100 })
      .catch(() => null);
    if (inside) return;
  }
  throw new Error(`the door does not open for: ${role}`);
}

/** The number beside "Prices": what waits for a decision. */
const waiting = (page) =>
  page.evaluate(() =>
    Number(document.querySelector('nav a[href="/prices"] .num [aria-hidden]')?.textContent ?? 0),
  );
const waitsFor = (page, count) =>
  page.waitForFunction(
    (wanted) =>
      Number(document.querySelector('nav a[href="/prices"] .num [aria-hidden]')?.textContent ?? 0) === wanted,
    { polling: 100 },
    count,
  );
const dayOf = (page) =>
  page.evaluate(() => Number(/Day (\d+) of/.exec(document.body.innerText)?.[1] ?? Number.NaN));

export async function story(base, ok) {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    page.setDefaultTimeout(PATIENCE);
    await page.setViewport(WIDE);
    const problems = watch(page);
    await comeIn(page, base, 'Pricing manager');
    await at(page, '/today');
    if (await page.$('button[aria-label="Stop the time"]')) {
      await page.locator('button[aria-label="Stop the time"]').click();
      await page.waitForSelector('button[aria-label="Let the day pass"]');
    }
    ok('one click, no password, and the manager stands at a desk; the clock can be stopped');

    await page.locator('nav a[href="/prices"]').click();
    const first = await page.waitForSelector('[role=grid] [role=row] a[href^="/prices/"]');
    const other = await browser.newPage();
    other.setDefaultTimeout(PATIENCE);
    await other.setViewport(WIDE);
    await other.goto(`${base}/prices`, { waitUntil: 'networkidle2' });
    const before = await waiting(page);
    assert.ok(before > 1, `only ${before} proposals wait`);
    await waitsFor(other, before);
    await page.bringToFront(); // a tab in the background draws no frames, and nothing can be clicked in it

    const href = await first.evaluate((link) => link.getAttribute('href'));
    await first.click();
    await at(page, href);
    const { body: opened } = await ask(page, `/proposals/${/\d+/.exec(href)[0]}`);
    const { product_id: product, cluster_id: cluster, new_fils: fils } = opened.proposal;
    const price = `AED ${(fils / 100).toFixed(2)}`;
    // The button carries the price that it approves, so it cannot be the one of the line before.
    const approve = `::-p-xpath(//button[starts-with(normalize-space(.), "Approve") and contains(., "${(fils / 100).toFixed(2)}")])`;
    await page.locator(approve).click();
    await waitsFor(page, before - 1);
    await waitsFor(other, before - 1);
    ok(`${price} is approved, and the other tab knows it without a reload`);

    await page.locator(button('Undo')).click();
    await waitsFor(page, before);
    await waitsFor(other, before);
    ok('taken back from the message, in both tabs');

    await page.goto(base + href, { waitUntil: 'networkidle2' });
    await page.locator(approve).click();
    await waitsFor(page, before - 1);

    const today = await dayOf(page);
    await page.locator(button('Next day')).click();
    for (const tab of [page, other]) {
      await tab.waitForFunction(
        (next) => document.body.innerText.includes(`Day ${next} of`),
        { timeout: ONE_NIGHT, polling: 250 },
        today + 1,
      );
    }
    ok('the night passes, and both tabs are in the next morning');

    const { body: catalogue } = await ask(page, '/catalogue');
    let store;
    for (const one of catalogue.stores.filter((each) => each.cluster_id === cluster)) {
      const { body } = await ask(page, `/labels/${one.id}`);
      const label = body.labels.find((each) => each.product_id === product);
      assert.equal(label.should_show_fils, fils, `the label in store ${one.id} should show the new price`);
      if (label.state === 'right') store ??= one; // one in a hundred labels does not answer: go where it does
    }
    assert.ok(store, 'no label of the whole area answers');
    await page.goto(`${base}/labels/${store.id}`, { waitUntil: 'networkidle2' });
    await page.locator('input[type=search]').fill(String(product));
    await page.waitForFunction(
      (words) =>
        [...document.querySelectorAll('.shelf-rows li')].some((label) => label.textContent.includes(words)),
      { polling: 100 },
      price,
    );
    ok(`and in ${store.name.en} the label shows ${price}`);

    assert.deepEqual(problems, []);
    ok('no errors in the console');
  } finally {
    await browser.close();
  }
}

const SEEN = {
  'Pricing manager': { home: '/today', decides: true, plans: true },
  'Pricing analyst': { home: '/today', decides: false, plans: true },
  'Store manager': { home: '/fresh' },
  Viewer: { home: '/today', decides: false, plans: false },
};

/** The same desk as each of the four: what is offered is what may be done, and the server says no to the rest anyway. */
export async function roles(base, ok) {
  const browser = await launch();
  try {
    for (const [role, sees] of Object.entries(SEEN)) {
      const visitor = await browser.createBrowserContext();
      const page = await visitor.newPage();
      page.setDefaultTimeout(PATIENCE);
      await page.setViewport(WIDE);
      const problems = watch(page);
      await comeIn(page, base, role);
      await at(page, sees.home);
      if (role === 'Store manager') {
        const { body: me } = await ask(page, '/session');
        const own = await ask(page, `/labels/${me.store_id}`);
        const others = await ask(page, `/labels/${(me.store_id % 20) + 1}`);
        assert.deepEqual([own.status, others.status], [200, 403]);
        problems.length = 0; // the 403 was asked for
      } else {
        await page.goto(`${base}/prices`, { waitUntil: 'networkidle2' });
        await page.waitForSelector('[role=grid] [role=row]');
        assert.equal((await page.$(button('Approve'))) !== null, sees.decides, `${role}: approve`);
        await page.goto(`${base}/experiments`, { waitUntil: 'networkidle2' });
        await page.waitForSelector('h1');
        assert.equal((await page.$(button('Plan an experiment'))) !== null, sees.plans, `${role}: plan`);
      }
      assert.deepEqual(problems, [], role);
      await visitor.close();
    }
    ok('manager, analyst, store manager and viewer: each is offered what the role may do, and nothing else');
  } finally {
    await browser.close();
  }
}
