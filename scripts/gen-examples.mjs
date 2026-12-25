// Writes the catalogue of the example mode from the CSV files of the API, so that both show the same 300 products.
//   node scripts/gen-examples.mjs path/to/thaman-api/science/catalogue
// The result is committed, so nobody needs the API to work on a page.
import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import prettier from 'prettier';

const folder = process.argv[2];
if (!folder) throw new Error('Where is the folder science/catalogue of the API?');

/** Lines of a CSV file as objects. A cell in quotes may contain commas and doubled quotes. */
async function rows(name) {
  const text = await readFile(join(folder, `${name}.csv`), 'utf8');
  const [head, ...lines] = text.trim().split(/\r?\n/).map(cells);
  return lines.map((line) => Object.fromEntries(head.map((key, at) => [key, line[at]])));
}

const cells = (line) =>
  [...line.matchAll(/(?:^|,)(?:"((?:[^"]|"")*)"|([^,]*))/g)].map(
    (match) => match[1]?.replaceAll('""', '"') ?? match[2],
  );

const words = (row) => ({ en: row.name_en, ar: row.name_ar });

const clusters = await rows('clusters');
const categories = await rows('categories');
const groups = await rows('groups');
const catalogue = {
  clusters: clusters.map((row, at) => ({ id: at + 1, name: words(row) })),
  stores: (await rows('stores')).map((row, at) => ({
    id: at + 1,
    name: words(row),
    emirate: row.emirate,
    cluster_id: clusters.findIndex((cluster) => cluster.name_en === row.cluster) + 1,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    households: Number(row.households),
  })),
  // Two categories are looked at on each day from Monday to Saturday.
  categories: categories.map((row, at) => ({
    id: at + 1,
    key: row.key,
    name: words(row),
    fresh: row.fresh === '1',
    review_weekday: Math.floor(at / 2) + 1,
  })),
  groups: groups.map((row, at) => ({
    id: at + 1,
    category_id: categories.findIndex((category) => category.key === row.category) + 1,
    name: words(row),
    season: row.season || null,
  })),
  products: (await rows('products')).map((row, at) => ({
    id: at + 1,
    group_id: groups.findIndex((group) => group.name_en === row.group) + 1,
    name: words(row),
    brand: row.brand,
    size: row.size,
    unit_price: row.unit_price,
    units_per_pack: Number(row.units_per_pack),
    cost_fils: Number(row.cost_fils),
    life_days: Number(row.life_days),
    per_crate: Number(row.per_crate),
    tier: Number(row.tier),
    known_value: row.known_value === '1',
    needs_permission: row.permission !== '',
  })),
};

const target = new URL('../src/examples/catalogue.json', import.meta.url);
const text = Object.entries(catalogue)
  .map(([key, list]) => `${JSON.stringify(key)}: [\n${list.map((row) => JSON.stringify(row)).join(',\n')}\n]`)
  .join(',\n');
await writeFile(target, await prettier.format(`{${text}}`, { parser: 'json', printWidth: 400 }));
console.log(`Wrote src/examples/catalogue.json with ${catalogue.products.length} products`);
