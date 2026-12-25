// Fresh goods, stock, experiments, the laboratory, the truth, the calendar, the rules and the log, used as their visitors
// use them: in English on a wide screen and in Arabic on a phone. What a page says is held against what the API says.
import assert from 'node:assert/strict';
import { LADDER } from '../src/lib/ladder.ts';
import { launch, watch } from './browser.mjs';

const VIEWS = [
  { name: 'wide, English', language: 'en', path: '', width: 1440, height: 900 },
  { name: 'phone, Arabic', language: 'ar', path: '/ar', width: 390, height: 844 },
];
const FILES = ['common', 'experiments', 'frame', 'fresh', 'lab', 'rules', 'stock', 'truth'];
const PATIENCE = 40_000; // milliseconds; a night on a small server takes some seconds

async function wordsOf(language) {
  const files = await Promise.all(FILES.map((name) => import(`../src/i18n/messages/${language}/${name}.ts`)));
  return Object.assign({}, ...files.map((file, at) => file[FILES[at]]));
}

/** The desk of each view, which all parts share: the server gives one address no more than twenty new ones an hour. */
const desks = new Map();

/** What every part needs: a manager at a desk whose day stands still, and hands to press and to ask with. */
async function sitDown(page, base, view) {
  const phone = view.width < 500;
  await page.setViewport({ width: view.width, height: view.height, isMobile: phone, hasTouch: phone });
  const words = await wordsOf(view.language);
  const ask = (path, method = 'GET', body) =>
    page.evaluate(
      async (to, how, what) => {
        const answer = await fetch(`/api/v1${to}`, {
          method: how,
          headers: { 'content-type': 'application/json' },
          ...(what ? { body: JSON.stringify(what) } : {}),
        });
        if (!answer.ok) throw new Error(`${how} ${to}: ${answer.status}`);
        return answer.status === 204 ? undefined : answer.json();
      },
      path,
      method,
      body,
    );
  const until = async (look, what) => {
    const end = Date.now() + PATIENCE;
    for (;;) {
      const found = await look();
      if (found) return found;
      assert.ok(Date.now() < end, `waited in vain: ${what}`);
      await new Promise((resolve) => setTimeout(resolve, 200));
    }
  };
  const go = async (path) => {
    await page.goto(base + view.path + path, { waitUntil: 'networkidle2' });
    await page.waitForSelector('h1', { timeout: PATIENCE });
  };
  const button = (key) => `::-p-aria([name="${words[key]}"][role="button"])`;
  const press = (key) => page.locator(button(key)).setTimeout(PATIENCE).click();
  const text = () => page.evaluate(() => document.body.innerText.replace(/[\u2066-\u2069\u200e\u200f]/g, ''));
  const browser = page.browserContext();
  const known = desks.get(view);
  if (known) await browser.setCookie(...known);
  await page.goto(base + (view.path || '/'), { waitUntil: 'domcontentloaded' });
  if (!known) {
    await ask('/session', 'POST', { role: 'manager' });
    await ask('/clock', 'PUT', { playing: false });
    desks.set(view, await browser.cookies());
  }
  return { page, base, words, ask, until, go, button, press, text };
}

/** A product whose price may move today. Most have moved a short time ago, or cost too different prices in the four areas;
 *  the questions are asked from here, because a refusal would stand in the console of the page. */
async function freeProduct(page, base, ask) {
  const cookie = (await page.cookies()).map((one) => `${one.name}=${one.value}`).join('; ');
  const step = (await ask('/rules')).rules.largest_step_percent / 100;
  const { items } = await ask('/products');
  for (const product of items.filter((one) => !one.needs_permission)) {
    // The price that the page offers first: the next one above today's prices, as near to all of them as a step may be.
    const [low, high] = [Math.min(...product.prices_fils), Math.max(...product.prices_fils)];
    const b_fils = LADDER.find((price) => price >= high * 1.01 && price <= low * (1 + step));
    if (b_fils === undefined) continue;
    const answer = await fetch(`${base}/api/v1/experiments/plan`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: base, cookie },
      body: JSON.stringify({ product_id: product.id, b_fils, days: 28 }),
    });
    if (answer.ok) return product.id;
  }
  throw new Error('No product can be tried today.');
}

const uses = {
  async fresh({ page, ask, until, go, press, text }) {
    await go('/fresh');
    const { open } = await ask('/markdowns');
    assert.ok(open >= 2, `${open} plans wait`);
    for (const box of (await page.$$('main li button[role=checkbox]')).slice(0, 2)) await box.click();
    await press('fresh.approve');
    await until(async () => (await ask('/markdowns')).open === open - 2, 'two plans are approved');
    await press('common.undo');
    await until(async () => (await ask('/markdowns')).open === open, 'both wait again');

    // The night, seen by a page that nobody loads again.
    const { clock } = await ask('/session');
    await press('frame.clock.next');
    await until(
      async () => (await ask('/session')).clock.day_number === clock.day_number + 1,
      'the next day',
    );
    const next = await ask('/markdowns');
    assert.ok(
      next.items.every((plan) => plan.last_day > clock.day),
      'what went off yesterday is no longer in the list',
    );
    await until(async () => (await text()).includes(String(next.open)), `${next.open} plans on the page`);
    return `two plans approved and taken back; after a night ${next.open} plans wait, without loading the page`;
  },

  async stock({ page, ask, until, go, press }) {
    const { lorries } = await ask('/balance');
    const first = lorries.find((lorry) => lorry.state === 'open');
    await go(first ? `/stock?lorry=${first.id}` : '/stock');
    // With a map or, where none can be drawn, with the list of the stores in its place.
    await until(
      () =>
        page.evaluate(() => Boolean(document.querySelector('[data-map=ready], main table [aria-pressed]'))),
      'the map or its list',
    );
    if (!first) return 'the stores; no lorry waits today';
    const state = async () => (await ask('/balance')).lorries.find((one) => one.id === first.id)?.state;
    await press('stock.approve');
    await until(async () => (await state()) === 'approved', 'the lorry leaves tonight');
    await press('common.undo');
    await until(async () => (await state()) === 'open', 'the lorry waits again');
    return `${lorries.length} lorries; one sent and called back`;
  },

  async experiments({ page, base, ask, until, go, button, press }) {
    const product = await freeProduct(page, base, ask);
    await go(`/experiments?plan=true&product=${product}`);
    await until(async () => {
      const start = await page.$(button('experiments.start'));
      return start && !(await start.evaluate((one) => one.disabled));
    }, 'a plan that can begin');
    await press('experiments.start');
    await until(() => /\/experiments\/\d+$/.test(new URL(page.url()).pathname), 'the page of the new one');
    const id = Number(page.url().split('/').at(-1));
    const state = async () => (await ask('/experiments')).items.find((one) => one.id === id)?.state;
    assert.equal(await state(), 'planned');

    // It begins in the night and has something to show after a day in the stores.
    for (let night = 0; night < 2; night += 1) {
      const { clock } = await ask('/session');
      await press('frame.clock.next');
      await until(
        async () => (await ask('/session')).clock.day_number === clock.day_number + 1,
        'the next day',
      );
    }
    assert.equal(await state(), 'running');
    await until(async () => (await ask(`/experiments/${id}`)).points.length > 0, 'the first day of sales');
    await press('experiments.stop');
    await page.waitForSelector('[role=dialog]', { timeout: PATIENCE });
    await press('experiments.backToA');
    await until(async () => !['planned', 'running'].includes(await state()), 'the end');
    return 'one planned, begun in the night, measured, and ended with the old price';
  },

  async lab({ ask, until, go, press, text, words }) {
    const { prepared } = await ask('/lab');
    assert.equal(prepared.strategies.length, 4);
    await go('/lab');
    const shown = await text();
    for (const { code } of prepared.strategies) assert.ok(shown.includes(words[`lab.rule.${code}`]), code);
    const known = (await ask('/lab')).runs.map((one) => one.id);
    await press('lab.own.start');
    // The laboratory takes one run after the other: somebody else's may still be in front of it.
    const run = await until(
      async () => (await ask('/lab')).runs.find((one) => !known.includes(one.id)),
      'our own run',
    );
    assert.notEqual(run.state, 'failed');
    return `four rules side by side, and a run of our own (${run.state})`;
  },

  async truth({ page, ask, go, text, words }) {
    const told = await ask('/truth');
    await go('/truth');
    const hundred = words['truth.ofHundred'].replace('{covered}', String(Math.round(told.covered_percent)));
    assert.ok((await text()).includes(hundred), hundred);
    await page.locator(`::-p-aria([name="${words['truth.viewGuess']}"][role="radio"])`).click();
    await page.locator(`::-p-aria([name="${words['truth.viewTruth']}"][role="radio"])`).click();
    return `${told.points.length} guesses beside the truth, ${Math.round(told.covered_percent)} of 100 hold`;
  },

  async calendar({ page, ask, go }) {
    const { events } = await ask('/calendar');
    const next = events.find((event) => !event.past && event.code !== 'pay_day');
    await go('/calendar');
    const seen = await page.evaluate(() => document.querySelector('main')?.innerText ?? '');
    assert.ok(seen.includes(next.name.en) || seen.includes(next.name.ar), next.code);
    const bars = await page.$$('main li [role=img]');
    assert.equal(bars.length, next.effects.length);
    return `the next feast with what it does to ${next.effects.length} categories`;
  },

  async rules({ page, ask, until, go, press }) {
    const { rules } = await ask('/rules');
    await go('/rules');
    await page.focus('main [role=slider]');
    await page.keyboard.press('ArrowUp');
    await press('common.save');
    const changed = async () => {
      const now = (await ask('/rules')).rules;
      return Object.keys(rules).filter((name) => now[name] !== rules[name]);
    };
    const [name] = await until(async () => {
      const names = await changed();
      return names.length > 0 && names;
    }, 'the rule is saved');

    await go('/log');
    const { items } = await ask('/log');
    assert.equal(items[0].action, 'rules_changed');
    assert.equal(items[0].rules[0].rule, name);
    const lines = await page.$$eval('main li', (all) => all.length);
    assert.ok(lines >= items.length, `${lines} lines for ${items.length} entries`);
    return 'one limit moved with the keyboard and saved; the log says who and what';
  },
};

/** The parts for drive.mjs, each at both views. */
export const goods = (base, ok) =>
  Object.fromEntries(
    Object.entries(uses).map(([name, part]) => [
      name,
      async () => {
        for (const view of VIEWS) {
          const browser = await launch();
          try {
            const page = await browser.newPage();
            const problems = watch(page);
            const said = await part(await sitDown(page, base, view));
            assert.deepEqual(problems, [], `${name}, ${view.name}`);
            ok(`${name}, ${view.name}: ${said}`);
          } finally {
            await browser.close();
          }
        }
      },
    ]),
  );
