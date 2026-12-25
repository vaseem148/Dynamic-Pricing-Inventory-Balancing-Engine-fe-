// Writes src/components/welcome/samples.json: the prices, reasons and curves that the welcome page shows. They are
// proposals of the week before a visit begins and of its first morning, as the API gives them to everybody, so nothing
// there is made up. To be run again whenever the science changes, against a server with an empty database:
//
//   node scripts/welcome-samples.mjs http://127.0.0.1:4020 172,61:cost_up,91
//
// The second word names products in the order in which they are shown, each with the reason it shall show if it has several.
import { writeFileSync } from 'node:fs';

const [origin = 'http://127.0.0.1:4020', wanted = ''] = process.argv.slice(2);
const base = `${origin.replace(/\/+$/, '')}/api/v1`;
const site = process.env.WEB_ORIGIN ?? 'http://localhost:3020';

const signIn = await fetch(`${base}/session`, {
  method: 'POST',
  headers: { 'content-type': 'application/json', origin: site },
  body: JSON.stringify({ role: 'manager' }),
});
if (signIn.status !== 201) throw new Error(`Signing in answered ${signIn.status}: ${await signIn.text()}`);
const cookie = signIn.headers
  .getSetCookie()
  .map((one) => one.split(';')[0])
  .join('; ');
const get = async (path) => {
  const answer = await fetch(base + path, { headers: { cookie } });
  if (!answer.ok) throw new Error(`${path} answered ${answer.status}`);
  return answer.json();
};

const [{ items: open }, { items: approved }, { items: products }, truth] = await Promise.all([
  get('/proposals?state=open'),
  get('/proposals?state=approved'),
  get('/products'),
  get('/truth'),
]);
const productOf = new Map(products.map((product) => [product.id, product]));

/** Reasons for a dearer and for a cheaper price. An example whose strongest reason speaks against it would only puzzle. */
const UP = ['cost_up', 'loyal_buyers', 'rivals_higher', 'stock_low', 'margin_thin', 'event_near'];
const DOWN = ['brings_customers', 'cost_down', 'careful_buyers', 'rivals_lower', 'stock_high', 'event_near'];
const plain = (row) => (row.new_fils > row.now_fils ? UP : DOWN).includes(row.driver.code);

const ids = wanted
  .split(',')
  .filter(Boolean)
  .map((one) => one.split(':'));
const bestFirst = [...open, ...approved].filter(plain).sort((a, b) => b.gain.value - a.gain.value);
const candidates = ids.length
  ? ids
      .map(([id, why]) =>
        bestFirst.find((row) => row.product_id === Number(id) && (!why || row.driver.code === why)),
      )
      .filter(Boolean)
  : bestFirst;

const face = ({ id, name, brand, size, unit_price, units_per_pack }) => ({
  id,
  name,
  brand,
  size,
  unit: unit_price,
  unitsPerPack: units_per_pack,
});

// Without a wish: the most valuable one for each reason, so that the page shows different reasons.
const samples = [];
const seen = new Set();
for (const row of candidates) {
  if (samples.length === 5) break;
  const reason = `${row.driver.code}${row.new_fils > row.now_fils}`;
  if (!ids.length && seen.has(reason)) continue;
  const { options } = await get(`/proposals/${row.id}`);
  // Some cuts are worth most because they leave room for other prices: true, but too much for a first page.
  const { gain, room_fils } = options.find((option) => option.price_fils === row.new_fils);
  if (!ids.length && room_fils > gain.value / 3) continue;
  seen.add(reason);
  samples.push({
    product: face(productOf.get(row.product_id)),
    now: row.now_fils,
    next: row.new_fils,
    gain: row.gain.value,
    sure: row.sure_percent,
    reason: { code: row.driver.code, value: row.driver.value, event: row.driver.event ?? null },
    curve: options.map((option) => [option.price_fils, option.gain.value]),
  });
}
if (samples.length < 4) throw new Error(`Only ${samples.length} examples were found, the page needs 4 or 5`);

// How much of the ups and downs of a product's weeks the learned line explains: 1 is all of it.
const explained = ({ product, weeks }) => {
  const [x, y] = [weeks.map((week) => Math.log(week.price_fils)), weeks.map((week) => Math.log(week.units))];
  const mean = (all) => all.reduce((sum, one) => sum + one, 0) / all.length;
  const [mx, my, slope] = [mean(x), mean(y), -Math.abs(product.reaction.value)];
  const left = mean(y.map((one, at) => (one - my - slope * (x[at] - mx)) ** 2));
  return 1 - left / mean(y.map((one) => (one - my) ** 2));
};
// The picture of the night takes the sample in which the eye sees best what is learned.
const pages = await Promise.all(samples.map((one) => get(`/products/${one.product.id}`)));
const learned = pages.sort((a, b) => explained(b) - explained(a))[0];
const result = {
  samples,
  learning: {
    product: face(learned.product),
    reaction: learned.product.reaction,
    weeks: learned.weeks.map((week) => [week.price_fils, week.units]),
  },
  truth: {
    guesses: truth.points.length,
    covered: truth.covered_percent,
    // Every fourth point is enough for a picture.
    points: truth.points.filter((_, at) => at % 4 === 1).map((one) => [one.truth, one.guess.value]),
  },
};
writeFileSync(
  new URL('../src/components/welcome/samples.json', import.meta.url),
  `${JSON.stringify(result)}\n`,
);
for (const one of samples) {
  console.log(
    `${one.product.id} ${one.product.name.en}: ${one.now} -> ${one.next}, ${one.reason.code}, ${one.gain}`,
  );
}
console.log(`The night shows ${learned.product.name.en}, ${explained(learned).toFixed(2)} explained`);
console.log(`${result.truth.guesses} guesses, ${result.truth.covered}% of them hold the truth`);
