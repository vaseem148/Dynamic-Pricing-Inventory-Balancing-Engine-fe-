// A morning of the pricing manager, against the real server: comes in, reads the first page, decides prices with the
// keyboard, takes decisions back, lets the night pass and looks at the shelf. What the page says is compared with the API.
import assert from 'node:assert/strict';
import { launch, watch } from './browser.mjs';

const PATIENCE = { timeout: 20_000, polling: 100 };
/** A night of the real market takes some seconds, more on a busy computer. */
const NIGHT = { timeout: 90_000, polling: 300 };

/** One browser with one visitor. `work` gets the page and a few hands; at the end the console has to be empty. */
async function visit(base, ok, work, role = 'manager') {
  const browser = await launch();
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1440, height: 900 });
    if (role) {
      await page.goto(`${base}/`, { waitUntil: 'networkidle2' });
      const status = await page.evaluate(
        (body) =>
          fetch('/api/v1/session', {
            method: 'POST',
            headers: { 'content-type': 'application/json' },
            body,
          }).then((answer) => answer.status),
        JSON.stringify({ role }),
      );
      assert.equal(status, 201, 'nobody could sign in');
    }
    const problems = watch(page);
    const hands = {
      page,
      api: (path) => page.evaluate((at) => fetch(`/api/v1${at}`).then((answer) => answer.json()), path),
      open: (path) => page.goto(base + path, { waitUntil: 'networkidle2', timeout: 60_000 }),
      at: (path) => page.waitForFunction((want) => window.location.pathname === want, PATIENCE, path),
      text: (selector) => page.$eval(selector, (one) => one.textContent ?? ''),
      /** Presses the button or link with these words. */
      press: async (words, within = 'body') => {
        const handle = await page.waitForFunction(
          (want, box) =>
            [...(document.querySelector(box)?.querySelectorAll('button, a') ?? [])].find(
              (one) => one.textContent?.includes(want) && one.getClientRects().length > 0,
            ),
          PATIENCE,
          words,
          within,
        );
        await handle.asElement().click();
      },
      /** Waits until the API answers what we want, and gives the answer. */
      until: async (path, good, what) => {
        for (let round = 0; round < 100; round += 1) {
          const answer = await hands.api(path);
          if (good(answer)) return answer;
          await new Promise((resolve) => setTimeout(resolve, 200));
        }
        throw new Error(`waited in vain: ${what}`);
      },
    };
    await work(hands);
    assert.deepEqual(problems, []);
    ok('no errors in the console');
  } finally {
    await browser.close();
  }
}

export const welcome = (base, ok) =>
  visit(
    base,
    ok,
    async ({ page, open, press, at }) => {
      await open('/');
      await press('Pricing manager');
      await at('/today');
      await page.waitForFunction(
        () => /^Good morning, \p{L}+$/u.test(document.querySelector('main h1')?.textContent ?? ''),
        PATIENCE,
      );
      ok('one click on the first page, and the pricing manager stands in the morning');
    },
    null,
  );

export const today = (base, ok) =>
  visit(base, ok, async ({ api, open, press, at, text }) => {
    const { against_old_rule: against, to_do: waiting } = await api('/today');
    await open('/today');
    const main = await text('main');
    const gain = Math.round(Math.abs(against.gain_fils) / 100).toLocaleString('en');
    assert.ok(main.includes(`AED\u00a0${gain}`), `the difference to the old rule is not ${gain}`);
    assert.equal(
      against.gain_fils,
      against.days.reduce((sum, day) => sum + day.ours_fils - day.old_rule_fils, 0),
    );
    ok(
      `the difference to the old rule is the sum of its ${String(against.days.length)} days: ${gain} dirhams`,
    );
    const prices = waiting.find((one) => one.kind === 'proposals')?.count ?? 0;
    await press(`Decide ${String(prices)} price`);
    await at('/prices');
    ok(`the yellow button leads to the ${String(prices)} prices`);
  });

export const prices = (base, ok) =>
  visit(base, ok, async ({ page, api, open, press, at, until }) => {
    const openOnes = async () => (await api('/proposals?state=open')).items;
    const stateOf = (id, state) =>
      until(`/proposals/${id}`, (answer) => answer.proposal?.state === state, `proposal ${id} is ${state}`);
    const idInAddress = async (not) => {
      await page.waitForFunction(
        (old) => /^\/prices\/\d+$/.test(window.location.pathname) && !window.location.pathname.endsWith(old),
        PATIENCE,
        `/${not ?? 'none'}`,
      );
      return new URL(page.url()).pathname.split('/').pop();
    };
    const before = (await openOnes()).length;
    await open('/prices');
    await page.focus('[role=grid]');
    await page.keyboard.press('ArrowDown');
    const first = await idInAddress();
    await page.waitForSelector('article h2');
    await page.keyboard.press('a');
    await stateOf(first, 'approved');
    const second = await idInAddress(first);
    ok('the arrow key opens a proposal, A approves it and goes on to the next');

    await press('Undo', '[data-sonner-toaster]');
    await stateOf(first, 'open');
    assert.equal((await openOnes()).length, before);
    ok('Undo gives the decision back');

    await page.focus('[role=grid]');
    await page.keyboard.press('r');
    await page.waitForSelector('[role=dialog] button[type=submit]');
    await page.click('[role=dialog] button[type=submit]');
    const { proposal } = await stateOf(await refusedOf(api, second, first), 'rejected');
    ok(`R asks for the reason and refuses (${String(proposal.id)})`);

    // One more yes, then the way back before the night.
    await open('/prices');
    const [top] = await openOnes();
    await open(`/prices/${top.id}`);
    await page.focus('[role=grid]');
    await page.keyboard.press('a');
    await stateOf(top.id, 'approved');
    await open('/changes?state=planned');
    await press('Take back', 'main ul');
    await page.waitForSelector('[role=dialog] button[type=submit]');
    await page.click('[role=dialog] button[type=submit]');
    await stateOf(top.id, 'open');
    ok('a planned change is taken back, and its proposal waits again');

    // And once more, through the night.
    await open(`/prices/${top.id}`);
    await page.focus('[role=grid]');
    await page.keyboard.press('a');
    await stateOf(top.id, 'approved');
    const { day } = (await api('/session')).clock;
    await press('Next day', 'header');
    await page.waitForFunction(
      (old) =>
        fetch('/api/v1/session')
          .then((answer) => answer.json())
          .then((me) => me.clock.day > old),
      NIGHT,
      day,
    );
    const onShelf = (change) =>
      change.product_id === top.product_id &&
      change.cluster_id === top.cluster_id &&
      change.state === 'on_shelf';
    const { items } = await until(
      '/changes',
      (list) => list.items.some(onShelf),
      'the price is on the shelf',
    );
    const live = items.find(onShelf);
    assert.equal(live.new_fils, top.new_fils);
    ok(`after the night the new price is on the shelf, on ${live.labels_right} of ${live.labels} labels`);

    await open('/changes');
    await press('Take back', 'main ul');
    await page.waitForSelector('[role=dialog] button[type=submit]');
    await page.click('[role=dialog] button[type=submit]');
    await until(
      '/changes',
      (list) => list.items.some((change) => change.source === 'take_back' && change.state === 'planned'),
      'the old price comes back tomorrow',
    );
    ok('a price on the shelf is taken back: the old one is planned for tomorrow');
    await open('/today');
    await at('/today');
  });

/** The no belongs to the proposal that was open: after Undo that may be the first or the second. */
async function refusedOf(api, ...ids) {
  for (let round = 0; round < 60; round += 1) {
    for (const id of ids) if ((await api(`/proposals/${id}`)).proposal.state === 'rejected') return id;
    await new Promise((resolve) => setTimeout(resolve, 200));
  }
  return ids[0];
}

export const products = (base, ok) =>
  visit(base, ok, async ({ page, open, press, text }) => {
    await open('/products');
    await page.type('main input', 'khubz');
    await page.waitForFunction(() => {
      const names = [...document.querySelectorAll('main [role=row] a')].map((one) => one.textContent);
      return names.length > 0 && names.every((name) => name?.toLowerCase().includes('khubz'));
    }, PATIENCE);
    const name = await text('main [role=row] a');
    await page.click('main [role=row] a');
    await page.waitForFunction(
      (want) => document.querySelector('main h1')?.textContent === want,
      PATIENCE,
      name,
    );
    ok(`the search finds the products, and a click opens ${name}`);
    await page.waitForFunction(() => document.querySelectorAll('main figure svg path').length > 4, PATIENCE);
    const weeks = await page.$$eval('main figure:first-of-type tbody tr', (rows) => rows.length);
    assert.ok(weeks > 100, `only ${weeks} weeks`);
    ok(`two years stand there: ${weeks} weeks, as a picture and as a table`);
    await press('All products');
    await page.waitForFunction(() => window.location.pathname === '/products', PATIENCE);
  });
