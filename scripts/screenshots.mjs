// Takes the pictures of the README from the running site, as a pricing manager on the first morning.
//   API and web started, then:  pnpm screenshots [--only prices,stock] [--base http://localhost:3020]
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { baseUrl, launch, option } from './browser.mjs';
import { signIn } from './everywhere.mjs';

const WIDE = { width: 1440, height: 940, deviceScaleFactor: 1 };
const PHONE = { width: 390, height: 844, deviceScaleFactor: 2, isMobile: true, hasTouch: true };

const pause = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));
const open = (selector) => async (page) => {
  await page.locator(selector).click();
  await page.waitForNetworkIdle({ idleTime: 600 }).catch(() => undefined);
};

/** `then` is what a visitor does before the picture is taken. */
const SHOTS = [
  { name: 'welcome', path: '/' },
  { name: 'today', path: '/today' },
  { name: 'prices', path: '/prices', then: open('[role=grid] [role=row]:nth-child(2) a[href*="/prices/"]') },
  { name: 'shelf', path: '/labels/1' },
  { name: 'fresh', path: '/fresh', then: open('main li button:not([role=checkbox])') },
  { name: 'stock', path: '/stock?lorry={lorry}', then: () => pause(6_000) }, // the map has no other end
  { name: 'truth', path: '/truth', then: open('::-p-xpath(//button[normalize-space(.)="True"])') },
  { name: 'experiment', path: '/experiments/{experiment}', dark: true },
  { name: 'today-ar', path: '/ar/today' },
  { name: 'phone-today', path: '/today', screen: PHONE },
  { name: 'phone-prices', path: '/prices', screen: PHONE, dark: true },
  { name: 'phone-shelf-ar', path: '/ar/labels/1', screen: PHONE },
];

const base = baseUrl();
const only = option('only')?.split(',');
const folder = fileURLToPath(new URL('../docs/screenshots/', import.meta.url));
await mkdir(folder, { recursive: true });
const browser = await launch();
try {
  const door = await browser.newPage();
  await signIn(door, base, 'manager');
  const { experiment, lorry } = await door.evaluate(async () => {
    const ask = async (path) => (await fetch(`/api/v1${path}`)).json();
    const [{ items }, { lorries }] = await Promise.all([ask('/experiments'), ask('/balance')]);
    return { experiment: items[0]?.id, lorry: lorries[0]?.id };
  });
  await door.close();
  for (const { name, path, screen = WIDE, dark, then } of SHOTS) {
    if (only && !only.includes(name)) continue;
    const page = await browser.newPage();
    await page.setViewport(screen);
    await page.emulateMediaFeatures([
      { name: 'prefers-color-scheme', value: dark ? 'dark' : 'light' },
      { name: 'prefers-reduced-motion', value: 'reduce' },
    ]);
    const address = path.replace('{experiment}', String(experiment)).replace('{lorry}', String(lorry));
    await page.goto(base + address, { waitUntil: 'networkidle2' });
    await page.evaluate(() => document.fonts.ready.then(() => undefined));
    if (then) await then(page);
    await page.screenshot({ path: `${folder}${name}.webp`, type: 'webp', quality: 88 });
    console.log(`docs/screenshots/${name}.webp`);
    await page.close();
  }
} finally {
  await browser.close();
}
