# Thaman, the pricing desk

**Eggs could cost two dirhams less, and here is why, what it would bring, how sure that is, and which rule almost stopped it. Somebody says yes, the
night passes, and the electronic label on the shelf turns black, turns white, and shows the new price.** Thaman (ثمن, _price_) is the desk on which a
supermarket chain in the UAE decides about its prices, its markdowns and its lorries.

This repository is the web site: TanStack Start, React 19, TypeScript, in English and Arabic.
Server and science (Python, Django, NumPy, PostgreSQL):
**[Dynamic-Pricing-Inventory-Balancing-Engine-be-](https://github.com/vaseem148/Dynamic-Pricing-Inventory-Balancing-Engine-be-)**

![The proposed prices of a morning, and beside them the reason for one: what moved it, what each other price would bring, the rules it keeps](docs/screenshots/prices.webp)

_A morning at the desk. On the right one price, with everything that somebody needs who has to sign for it._

> The chain "Tamra Markets", its stores, brands, staff and numbers are made up, and its six thousand households are simulated. The calendar, the rules for
> basic goods and the mathematics are real.

[See it in two minutes](#see-it-in-two-minutes) · [The label is the design](#the-label-is-the-design) · [Why this price](#why-this-price) ·
[A day in two minutes](#a-day-takes-two-minutes) · [Charts that can be read aloud](#charts-that-can-be-read-aloud) · [Honest pages](#honest-pages) ·
[Two languages](#two-languages-two-directions) · [Quick start](#quick-start) · [Tests](#tests) · [Deploy](#deploy) · [Limits](#limits)

## See it in two minutes

1. On the first page come in as **Pricing manager**. No password: you get a desk of your own, one week before Ramadan, and nobody else sees what you decide.
2. Open **Prices** and click the first one. Move along the prices below the curve: each of them says at once what it would bring, whom it would take buyers
   from, and which rule forbids it. Then approve it.
3. Press **Next day** at the top. The shops close, six thousand households have been shopping, and the server works out tomorrow. Under **Price changes** your
   price is on the shelf now, and under **Shelf labels** you can walk to it.
4. Look at **Fresh goods** (what goes off soon, and by how much it gets cheaper on which day), at **Stock** (the lorries of tonight on a map) and at **Truth**: there every
   guess of the engine stands beside the answer.

|                                                                                                                          |                                                                                                                          |
| ------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------ |
| ![The shelf of one store: every product with its electronic label, some with a red sticker](docs/screenshots/shelf.webp) | ![The map of the stores and the lorries for tonight, with what lies on one of them](docs/screenshots/stock.webp)         |
| ![Fresh goods that go off soon, and the staircase of one plan: price above, packs below](docs/screenshots/fresh.webp)    | ![Belief beside truth: each dot one product in one quarter, most of them close to the line](docs/screenshots/truth.webp) |

## The label is the design

Everything in Thaman ends on a small screen at the edge of a shelf, so the whole site is made of that screen: white, black, red, and the yellow of a price
tag, on the light grey of a shelf.

- **Every colour has one meaning.** Yellow is what Thaman proposes, and the one thing to do on a page. Red is marked down. Green and plum are better and worse. No
  colour stands alone: there is always a word, a sign or a shape beside it. ([`app.css`](src/styles/app.css))
- **A label behaves like e-paper.** A new price does not simply replace the old one: the screen turns black, then white, then it is drawn. One that does not answer
  keeps the old price and says so. ([`shelf-label.tsx`](src/components/shelf-label.tsx))
- **The details are right.** The [dirham sign](src/components/dirham-sign.tsx) of 2025 is drawn, because fonts do not have it yet. The digits are cut to equal width.
  The [bar codes](src/lib/code128.ts) are real Code 128, and a test reads them back.

## Why this price

A number that nobody understands is approved blindly or not at all. So beside every price stands, in this order: the reason, the money with its range ("between 90 and 340 a week, 93%
sure"), the curve of all prices that could stand on that label, the neighbours that win or lose buyers, the rules, and what happens if the guess is wrong.

- **Another price answers at once**, because the night has worked out the whole ladder. An analyst can put a different one in place, with a note for the manager.
- **The desk works without a mouse.** Arrow keys walk through the list, `Enter` opens, `A` approves, `R` refuses, `Space` ticks. The next one opens by itself.
- **Everything can be undone** until the doors close, from the message that says it is done.
- **The filters live in the address**, so "dairy in Sharjah, the surest first" is a link.

## A day takes two minutes

The clock at the top is the clock of the market. While it runs a day passes in two minutes; it can be stopped, and **Next day** does not wait. When the night is
over, prices, labels, plans and lorries change on every open page, without a reload.

```mermaid
flowchart LR
  D["Somebody decides<br/>lib/api/actions"] --> P["This site<br/>/api, first-party cookies"]
  P --> A["Server"]
  A -- "what has changed,<br/>never the data itself" --> S["One stream per tab<br/>lib/stream"]
  S -- "marks it as old" --> Q["TanStack Query"]
  Q -- "asks again, only for<br/>what is on the page" --> P
```

- The browser only talks to this site, which passes `/api` on ([`proxy.ts`](src/lib/proxy.ts)); the session is an httpOnly cookie and never seen by a script.
- The stream says _what_ is new, not the new values, so there is one way in for data and nothing to merge. After a gap everything on the page is asked for once more.
- **A page that is left hangs up.** Browsers keep pages for the way back, and with them their connections: after six of them nothing loads any more. ([`stream.ts`](src/lib/stream.ts))

## Charts that can be read aloud

The curve of a price, the staircase of a markdown, the funnel of an experiment and the cloud of guesses are drawn with [visx](src/components/charts), and each of them says the same in
three ways: as a picture, as a sentence, and as a table for a screen reader. Arrow keys walk along the points. The map ([`map-view.ts`](src/components/stock/map-view.ts))
is loaded only where it is seen, asks first on a slow connection, and everything on it is also in the list beside it.

The staircase is what a markdown is: each day a step, as high as the price, and below it the packs that are sold and the packs that are left.

| The first page of the day                                                                                                                              | A morning's prices, in the dark                                                                               | The shelf in Arabic                                                                                                        |
| ------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| <img src="docs/screenshots/phone-today.webp" width="260" alt="The day on a phone: what waits for a decision, and what the prices have brought so far"> | <img src="docs/screenshots/phone-prices.webp" width="260" alt="The list of proposed prices on a phone, dark"> | <img src="docs/screenshots/phone-shelf-ar.webp" width="260" alt="The shelf of a store on a phone, in Arabic and mirrored"> |

_All of it works on a phone, because nobody walks through a store with a laptop._

## Honest pages

![An experiment day by day: the difference so far in its range, which gets narrower like a funnel](docs/screenshots/experiment.webp)

_The range is wide because it has to hold on every day somebody looks. The narrow one can be laid over it, with the days on which it would have cried out too early._

- **Truth** shows how far off the engine was, product by product, and what the usual regression would have believed.
- **Laboratory** lets four ways of making prices walk through the same months with the same shoppers. Analysts and managers can start a run of their own.
- **Shelf labels** says which labels do not answer, and what the till does about it.
- Simulated things say that they are simulated.

## Two languages, two directions

![The first page of the desk in Arabic](docs/screenshots/today-ar.webp)

The site opens in English, whatever the browser asks for, and in Arabic only under `/ar`. Then everything is mirrored, except what reads from left to right in Arabic too: prices, charts
over time, bar codes.

- **A missing sentence does not compile.** Every part of the [messages](src/i18n/messages) exists twice, and the Arabic one must have the same keys and all six plural forms.
- **Numbers inside of a sentence stay in one piece** (Unicode isolates), also with a sign in front of them, also inside of a chart.
- The [drive through the site](scripts/everywhere.mjs) fails when it finds an Arabic letter on an English page or an English sentence on an Arabic one.

## Quick start

Needs Node 24 and pnpm 11.

```bash
pnpm install
EXAMPLES=1 pnpm dev      # http://localhost:3020 without a server: examples answer the whole contract
```

With the real one, start the [server](https://github.com/vaseem148/Dynamic-Pricing-Inventory-Balancing-Engine-be-) on port 4020 first (three commands in its README), then:

```bash
pnpm dev                 # everything under /api goes to the server
```

| Concern     | Choice                                                                                                                            |
| ----------- | --------------------------------------------------------------------------------------------------------------------------------- |
| Pages       | TanStack Start and Router: rendered on the server, typed addresses, `/ar` as a rewrite and not as a second tree of routes         |
| Contract    | [Types](src/lib/api/schema.d.ts) are generated from the server's OpenAPI document (`pnpm gen:api`), the client is `openapi-fetch` |
| Data        | TanStack Query, filled on the server; Table and Virtual for the long lists                                                        |
| Parts       | Radix for what is hard to get right (dialogs, menus, lists), everything visible is our own; Tailwind CSS 4                        |
| Charts, map | visx on SVG; MapLibre with the open tiles of OpenFreeMap                                                                          |
| Money       | whole fils, never a floating number                                                                                               |
| Type        | Mona Sans in three widths, Noto Sans Arabic, both served from here                                                                |

```
src/
  routes/       the addresses; everything behind the first page needs a desk
  components/   by page (prices, fresh, stock, labels, experiments, lab, truth ...), and what several share:
    ui/         buttons, sheets, tables, fields, messages
    charts/     frame, axes, marks, the line that follows the pointer and the arrow keys
    frame/      the clock, the navigation, the command search (Ctrl K)
  lib/          client, session, stream, rights, money, dates, bar codes
  i18n/         every word in both languages
  examples/     a desk in memory that answers every operation of the contract
scripts/        the drive through the browser, pictures, types of the contract
```

## Tests

```bash
pnpm format:check && pnpm lint && pnpm typecheck
pnpm test                          # pages, parts, money, dates, bar codes
pnpm build && pnpm start           # http://localhost:3020
pnpm drive                         # the finished site in Chrome or Edge, against the server
EXAMPLES=1 pnpm build && pnpm start    # ... or against the examples, as on GitHub
pnpm screenshots                   # the pictures of this page
```

- **The examples answer like the server** and remember what somebody decides, so a test clicks through a page instead of checking a drawing of it, and breaks when the contract changes.
- **The drive** ([`scripts/drive.mjs`](scripts/drive.mjs)) follows one price from the proposal to the shelf, with a second tab that has to learn of it by itself, looks at the desk as each of the four roles, and lets a
  [manager](scripts/manager.mjs) and a [store manager](scripts/labels.mjs) do their morning with the keyboard only. Then it [uses the other pages](scripts/goods.mjs) in English on a wide screen and in Arabic on a phone: approves markdowns and takes them back, sends a lorry, runs an experiment for two nights, starts the
  laboratory, moves a rule. At the end it opens [every page](scripts/everywhere.mjs) in both languages, wide and light, narrow and dark: no error in the console, no word of the other language, nothing unfilled, nothing wider than the screen, nothing serious or critical that axe finds.
- **One whole drive an hour:** it opens 13 desks, and the server gives one address no more than 20 in that time. Parts alone need fewer: `pnpm drive --only fresh,rules`.

## Deploy

[`vercel.json`](vercel.json) is ready for Vercel, near the server in Frankfurt.

| Variable       |                                                                                                                                                         |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `API_ORIGIN`   | where the server is, for example `https://thaman-api.onrender.com`                                                                                      |
| `PROXY_SECRET` | the same random string as on the server. With it the server believes this site which visitor is asking, so that limits count visitors and not this site |

On the server, `WEB_ORIGINS` has to name the address of this site: the live stream goes there directly.

## Limits

- It is a demo of a desk, not a shop system: there is one chain, and its market ends after sixty days.
- The four doors are open on purpose. A real chain would sign in with its own accounts; rights are checked by the server either way.
- The map needs WebGL and the net. Without them the list takes over.
- The Arabic was written with care but not by a native speaker.

## License

[MIT](LICENSE). Fonts: Mona Sans and Noto Sans Arabic, SIL Open Font License.
