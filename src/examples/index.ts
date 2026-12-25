import type { Api } from '~/lib/api/client';
import type { operations } from '~/lib/api/schema';
import type { StreamEvent } from '~/lib/stream';
import { addDays } from '~/lib/dates';
import { Desk, FIRST_VISIT_DAY } from './desk';
import { markdownPage, shelfOf } from './goods';
import { catalogueOf, productPage, productRow, todayPage } from './pages';
import { proposalPage, repriced, USUAL_RULES } from './proposals';
import { at, CHAIN, groups, productOf, products, RIVALS, stores } from './shop';
import {
  ALL_STRATEGIES,
  calendarOn,
  labResult,
  newTrial,
  planOf,
  readTrial,
  trialPage,
  truthPage,
} from './trials';

/** The example mode: answers every operation of the contract without a server, for building pages and for tests. It
 *  remembers what a visitor decides, so a decided proposal is decided; it lives in memory and starts anew with the site. */

type Operation = keyof operations;
type Json<Content> = Content extends { content: { 'application/json': infer Body } } ? Body : undefined;
type Answers<Responses> = {
  [Status in keyof Responses & (200 | 201 | 202 | 204)]: Json<Responses[Status]>;
}[keyof Responses & (200 | 201 | 202 | 204)];
type Body<Op extends Operation> = operations[Op] extends { requestBody: infer Content }
  ? Json<Content>
  : undefined;
type Ask<Op extends Operation> = { desk: Desk; id: number; query: URLSearchParams; body: Body<Op> };

/** An answer that is a no: a problem document, as the API sends it. */
class No extends Error {
  readonly status: number;
  readonly code: string;
  readonly errors: Api['FieldError'][] | undefined;
  constructor(status: number, code: string, detail: string, errors?: Api['FieldError'][]) {
    super(detail);
    this.status = status;
    this.code = code;
    this.errors = errors;
  }
}

const found = <One>(one: One | undefined): One => {
  if (one === undefined) throw new No(404, 'not_found', 'There is no such thing on this desk.');
  return one;
};
const need = (desk: Desk, permission: Api['Me']['may'][number]) => {
  if (!desk.person.may.includes(permission)) throw new No(403, 'not_allowed', 'This role may not do that.');
  if (desk.closing) throw new No(409, 'too_late', 'The night of this day has begun.');
};
const outcomes = (results: Api['Outcome'][]): Api['Outcomes'] => {
  const done = results.filter((one) => one.done).length;
  return { results, done, refused: results.length - done };
};

const DONE = { approve: 'approved', reject: 'rejected', reopen: 'reopened' } as const;
const STATE = { approve: 'approved', reject: 'rejected', reopen: 'open' } as const;

/** One function for every operation: the type checker sees to it that none is missing and each keeps the contract. */
const answers: { [Op in Operation]: (ask: Ask<Op>) => Answers<operations[Op]['responses']> } = {
  health: () => ({ status: 'ok', version: 'examples', today: '2026-12-24' }),

  me: ({ desk }) => desk.me(),
  signIn: ({ desk }) => desk.me(),
  changeRole: ({ desk, body }) => {
    desk.role = body.role;
    desk.storeId = body.role === 'store' ? (body.store_id ?? 1) : null;
    desk.write('role_changed');
    return desk.me();
  },
  signOut: () => undefined,
  startAgain: ({ desk }) => {
    const fresh = new Desk(desk.role, desk.storeId, firstDay());
    fresh.listeners = desk.listeners;
    Object.assign(desk, fresh);
    desk.changed(
      'today',
      'products',
      'proposals',
      'changes',
      'labels',
      'markdowns',
      'balance',
      'experiments',
    );
    return desk.me();
  },
  setClock: ({ desk, body }) => {
    desk.play(body.playing);
    return desk.clock();
  },
  nextDay: ({ desk }) => {
    desk.nextDay();
    return desk.clock();
  },
  streamTicket: () => ({
    url: `/api/v1/stream?ticket=${Math.random().toString(36).slice(2)}`,
    expires_in_seconds: 30,
  }),

  today: ({ desk }) => todayPage(desk.dayNumber, desk.days, desk.toDo(), desk.news),

  proposals: ({ desk, query }) => {
    const open = desk.list('open');
    return {
      items: desk.list((query.get('state') ?? 'open') as Api['ProposalRow']['state']),
      open: open.length,
      worth_fils: open.reduce((sum, row) => sum + row.gain.value, 0),
      decide_until: desk.today,
    };
  },
  proposal: ({ desk, id }) => {
    const { row, note } = found(desk.proposals.get(id));
    return proposalPage(row, desk.cellOf(id), desk.rules, note);
  },
  suggestPrice: ({ desk, id, body }) => {
    need(desk, 'suggest_prices');
    const { row } = found(desk.proposals.get(id));
    if (row.state !== 'open') throw new No(409, 'already_decided', 'This proposal is decided.');
    const fresh = repriced(row, desk.cellOf(id), body.price_fils, desk.rules);
    if (typeof fresh === 'string') {
      const errors = [{ field: 'price_fils', code: fresh, message: 'This price is not possible.' }];
      throw fresh === 'not_on_the_ladder'
        ? new No(422, 'invalid', 'Take one of the prices of the ladder.', errors)
        : new No(409, 'against_a_rule', 'A rule does not allow this price.', errors);
    }
    const suggested = { ...fresh, suggested_by: desk.person.name };
    desk.proposals.set(id, { row: suggested, note: body.note ?? null });
    desk.write('price_suggested', {
      product_id: row.product_id,
      cluster_id: row.cluster_id,
      old_fils: row.new_fils,
      new_fils: body.price_fils,
      note: body.note ?? null,
    });
    return suggested;
  },
  decideProposals: ({ desk, body }) => {
    need(desk, 'decide_prices');
    const results = body.ids.map((id): Api['Outcome'] => {
      const row = desk.proposals.get(id)?.row;
      if (!row) return { id, done: false, problem: 'not_found' };
      if (row.state === 'expired' || row.starts <= desk.today)
        return { id, done: false, problem: 'too_late' };
      if (body.decision === 'reopen') {
        desk.reopen(id);
        return { id, done: true };
      }
      if (row.state !== 'open') return { id, done: false, problem: 'already_decided' };
      if (body.decision === 'approve') desk.approve(row);
      else desk.mark(id, { state: 'rejected' });
      return { id, done: true };
    });
    const done = results.filter((one) => one.done).map((one) => desk.proposals.get(one.id)?.row);
    const one = done.length === 1 ? done[0] : undefined;
    if (done.length)
      desk.write(`prices_${DONE[body.decision]}`, {
        count: done.length,
        fils: done.reduce((sum, row) => sum + (row?.gain.value ?? 0), 0),
        reason: body.reason ?? null,
        note: body.note ?? null,
        product_id: one?.product_id ?? null,
        cluster_id: one?.cluster_id ?? null,
        old_fils: one?.now_fils ?? null,
        new_fils: one?.new_fils ?? null,
      });
    desk.changed('proposals', 'changes', 'today', 'log');
    return outcomes(results);
  },
  changes: ({ desk }) => ({ items: desk.changes }),
  takeBack: ({ desk, id, body }) => {
    need(desk, 'decide_prices');
    const change = found(desk.changes.find((one) => one.id === id));
    if (change.state === 'taken_back') throw new No(409, 'already_decided', 'It was taken back before.');
    const wasPlanned = change.state === 'planned';
    Object.assign(change, { state: 'taken_back', reason: body.reason ?? 'other', note: body.note ?? null });
    // Before the night it is as if nobody had decided; after it the old price has to travel to the shelf again.
    const back: Api['PriceChange'] = {
      ...change,
      id: 1_000_000 + desk.id(),
      old_fils: change.new_fils,
      new_fils: change.old_fils,
      starts: desk.tomorrow,
      state: 'planned',
      source: 'take_back',
      labels_right: 0,
      labels_silent: 0,
      by: desk.person.name,
      gain_so_far: null,
    };
    if (wasPlanned) desk.reopen(id);
    else desk.changes.unshift(back);
    desk.write('price_taken_back', {
      product_id: change.product_id,
      cluster_id: change.cluster_id,
      old_fils: change.new_fils,
      new_fils: change.old_fils,
      reason: change.reason,
      note: change.note,
    });
    desk.changed('proposals', 'changes', 'today', 'log');
    return wasPlanned ? change : back;
  },

  catalogue: () => catalogueOf(CHAIN, RIVALS, groups),
  products: ({ desk }) => ({
    items: products.map((product) => productRow(product, desk.cells, desk.openProposalsOf(product.id))),
  }),
  product: ({ desk, id }) => {
    const product = found(products[id - 1]);
    return productPage(product, desk.cells, desk.openProposalsOf(id), (store) => {
      const { labels } = shelfOf(at(stores, store), desk.dayNumber, desk.cells, desk.mended, []);
      return labels[id - 1]?.state ?? 'right';
    });
  },
  calendar: ({ desk }) => calendarOn(desk.today),

  labels: ({ desk }) => ({
    stores: desk
      .storeIds()
      .map((id) => shelfOf(at(stores, id), desk.dayNumber, desk.cells, desk.mended, []).store),
    last_night: desk.changes
      .filter((one) => one.starts === desk.today)
      .reduce((sum, one) => sum + one.labels, 0),
    first_try_percent: 97.1,
  }),
  storeLabels: ({ desk, id }) => {
    if (!desk.sees(id)) throw new No(403, 'not_allowed', 'This is the shelf of another store.');
    return shelfOf(found(stores[id - 1]), desk.dayNumber, desk.cells, desk.mended, desk.markdowns);
  },
  mendLabels: ({ desk, id, body }) => {
    need(desk, 'mend_labels');
    const store = found(stores[id - 1]);
    const silent = shelfOf(store, desk.dayNumber, desk.cells, desk.mended, [])
      .labels.filter((label) => label.state === 'silent')
      .map((label) => label.product_id)
      .filter((product) => body.product_ids?.includes(product) ?? true);
    for (const product of silent) desk.mended.add(`${String(id)}/${String(product)}`);
    if (silent.length) desk.write('labels_mended', { count: silent.length, store_id: id });
    desk.changed('labels', 'today', 'log');
    return shelfOf(store, desk.dayNumber, desk.cells, desk.mended, desk.markdowns);
  },
  tillsFile: () => undefined,
  shopFeed: () => undefined,

  markdowns: ({ desk, query }) => {
    const store = desk.storeId ?? Number(query.get('store_id') ?? 0);
    const items = desk.markdowns.filter((row) => !store || row.store_id === store);
    const open = items.filter((row) => row.state === 'open');
    const share = store ? 1 / stores.length : 1;
    return {
      items,
      open: open.length,
      worth_fils: open.reduce((sum, row) => sum + row.gain_over_nothing_fils, 0),
      wasted_last_week_fils: Math.round(2_480_000 * share),
      wasted_old_rule_fils: Math.round(3_390_000 * share),
    };
  },
  markdown: ({ desk, id }) => {
    const row = found(desk.markdowns.find((one) => one.id === id));
    if (!desk.sees(row.store_id)) throw new No(403, 'not_allowed', 'These packs lie in another store.');
    return markdownPage(row, desk.cells);
  },
  decideMarkdowns: ({ desk, body }) => {
    need(desk, 'decide_markdowns');
    const results = body.ids.map((id): Api['Outcome'] => {
      const row = desk.markdowns.find((one) => one.id === id);
      if (!row) return { id, done: false, problem: 'not_found' };
      if (!desk.sees(row.store_id)) return { id, done: false, problem: 'not_yours' };
      if (body.decision !== 'reopen' && row.state !== 'open')
        return { id, done: false, problem: 'already_decided' };
      row.state = STATE[body.decision];
      row.decided_by = body.decision === 'reopen' ? null : desk.person.name;
      return { id, done: true };
    });
    const count = results.filter((one) => one.done).length;
    if (count) desk.write(`markdowns_${DONE[body.decision]}`, { count });
    desk.changed('markdowns', 'labels', 'today', 'log');
    return outcomes(results);
  },

  balance: ({ desk }) => ({
    ...desk.balance,
    lorries: desk.balance.lorries.filter(
      (lorry) => desk.sees(lorry.from_store_id) || desk.sees(lorry.to_store_id),
    ),
  }),
  decideLorries: ({ desk, body }) => {
    need(desk, 'decide_lorries');
    const results = body.ids.map((id): Api['Outcome'] => {
      const lorry = desk.balance.lorries.find((one) => one.id === id);
      if (!lorry) return { id, done: false, problem: 'not_found' };
      if (!desk.sees(lorry.from_store_id) && !desk.sees(lorry.to_store_id))
        return { id, done: false, problem: 'not_yours' };
      if (body.decision !== 'reopen' && lorry.state !== 'open')
        return { id, done: false, problem: 'already_decided' };
      lorry.state = STATE[body.decision];
      lorry.decided_by = body.decision === 'reopen' ? null : desk.person.name;
      return { id, done: true };
    });
    const count = results.filter((one) => one.done).length;
    if (count) desk.write(`lorries_${DONE[body.decision]}`, { count });
    desk.changed('balance', 'today', 'log');
    return outcomes(results);
  },

  experiments: ({ desk }) => ({ items: desk.trials.map((trial) => trial.row) }),
  experiment: ({ desk, id }) => trialPage(found(desk.trials.find((trial) => trial.row.id === id))),
  planExperiment: ({ body }) => {
    found(products[body.product_id - 1]);
    return planOf(body);
  },
  startExperiment: ({ desk, body }) => {
    need(desk, 'run_experiments');
    found(products[body.product_id - 1]);
    const running = desk.trials.filter((one) => one.row.state === 'planned' || one.row.state === 'running');
    if (running.some((one) => one.row.product_id === body.product_id))
      throw new No(409, 'already_running', 'There is an experiment with this product.');
    const trial = newTrial(100 + desk.id(), body.product_id, body.b_fils, desk.tomorrow, body.days ?? 28);
    desk.trials.unshift(trial);
    desk.write('experiment_started', { product_id: body.product_id, new_fils: body.b_fils });
    return trial.row;
  },
  stopExperiment: ({ desk, id, body }) => {
    need(desk, 'run_experiments');
    const trial = found(desk.trials.find((one) => one.row.id === id));
    if (trial.row.adopted !== null) throw new No(409, 'already_decided', 'This experiment is over.');
    const over = trial.row.state === 'finished';
    const read = readTrial(trial, trial.row.day);
    Object.assign(trial.row, read.row, {
      state: over ? 'finished' : 'stopped',
      stopped_by: over ? null : 'person',
      adopted: body.adopt_b,
    });
    desk.write('experiment_stopped', { product_id: trial.row.product_id });
    return trial.row;
  },

  lab: ({ desk }) => ({
    prepared: labResult(ALL_STRATEGIES, 26, 8, 1),
    runs: desk.runs.map((run) => desk.runOf(run)),
  }),
  startLabRun: ({ desk, body }) => {
    need(desk, 'run_lab');
    desk.write('lab_started', { count: body.markets ?? 3 });
    return desk.startRun(body);
  },
  labRun: ({ desk, id }) => desk.runOf(found(desk.runs.find((one) => one.run.id === id))),

  truth: () => truthPage(),

  rules: ({ desk }) => ({
    rules: desk.rules,
    usual: USUAL_RULES,
    may_edit: desk.person.may.includes('edit_rules'),
  }),
  changeRules: ({ desk, body }) => {
    need(desk, 'edit_rules');
    const names = Object.keys(body) as Api['RuleChanged']['rule'][];
    const changed = names
      .map((rule) => ({ rule, old: Number(desk.rules[rule]), new: Number(body[rule]) }))
      .filter((one) => one.old !== one.new);
    desk.rules = body;
    desk.write('rules_changed', { rules: changed });
    return { rules: desk.rules, usual: USUAL_RULES, may_edit: true };
  },
  log: ({ desk, query }) => {
    const from = Number(query.get('after') ?? 0);
    const items = desk.log.slice(from, from + 30);
    return { items, next: from + 30 < desk.log.length ? String(from + 30) : null };
  },
};

/** Method, path and status of each operation; `:id` is a number. */
const ROUTES: Record<Operation, [method: string, path: string, status?: number]> = {
  health: ['GET', '/health'],
  me: ['GET', '/session'],
  signIn: ['POST', '/session', 201],
  changeRole: ['PUT', '/session'],
  signOut: ['DELETE', '/session', 204],
  startAgain: ['POST', '/session/fresh'],
  setClock: ['PUT', '/clock'],
  nextDay: ['POST', '/clock/next', 202],
  streamTicket: ['POST', '/stream/ticket'],
  today: ['GET', '/today'],
  proposals: ['GET', '/proposals'],
  proposal: ['GET', '/proposals/:id'],
  suggestPrice: ['PUT', '/proposals/:id/price'],
  decideProposals: ['POST', '/proposals/decide'],
  changes: ['GET', '/changes'],
  takeBack: ['POST', '/changes/:id/take-back'],
  catalogue: ['GET', '/catalogue'],
  products: ['GET', '/products'],
  product: ['GET', '/products/:id'],
  calendar: ['GET', '/calendar'],
  labels: ['GET', '/labels'],
  storeLabels: ['GET', '/labels/:id'],
  mendLabels: ['POST', '/labels/:id/mend'],
  tillsFile: ['GET', '/exports/tills.csv'],
  shopFeed: ['GET', '/exports/shop.json'],
  markdowns: ['GET', '/markdowns'],
  markdown: ['GET', '/markdowns/:id'],
  decideMarkdowns: ['POST', '/markdowns/decide'],
  balance: ['GET', '/balance'],
  decideLorries: ['POST', '/balance/decide'],
  experiments: ['GET', '/experiments'],
  experiment: ['GET', '/experiments/:id'],
  planExperiment: ['POST', '/experiments/plan'],
  startExperiment: ['POST', '/experiments', 201],
  stopExperiment: ['POST', '/experiments/:id/stop'],
  lab: ['GET', '/lab'],
  startLabRun: ['POST', '/lab/runs', 202],
  labRun: ['GET', '/lab/runs/:id'],
  truth: ['GET', '/truth'],
  rules: ['GET', '/rules'],
  changeRules: ['PUT', '/rules'],
  log: ['GET', '/log'],
};

const COOKIE = 'thaman_session';
const desks = new Map<string, Desk>();
const PUBLIC: ReadonlySet<Operation> = new Set(['health', 'signIn']);

const deskNameOf = (request: Request) =>
  new RegExp(`(?:^|; )${COOKIE}=([\\w-]+)`).exec(request.headers.get('cookie') ?? '')?.[1];

const problem = ({ status, code, message, errors }: No) =>
  Response.json(
    { type: 'about:blank', title: 'Refused', status, code, detail: message, errors },
    { status, headers: { 'content-type': 'application/problem+json' } },
  );

function match(method: string, path: string): { operation: Operation; id: number } | undefined {
  for (const operation of Object.keys(ROUTES) as Operation[]) {
    const [wanted, pattern] = ROUTES[operation];
    const parts = new RegExp(`^${pattern.replace(':id', '(\\d+)')}$`).exec(path);
    if (wanted === method && parts) return { operation, id: Number(parts[1] ?? 0) };
  }
  return undefined;
}

/** The first day of new visits. Another one, to see the beginning or the end of the market: EXAMPLES_DAY=0. */
const firstDay = () => Number(process.env.EXAMPLES_DAY ?? FIRST_VISIT_DAY);

export async function answer(request: Request): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname.replace(/^\/api\/v1/, '');
  let name = deskNameOf(request);
  let desk = name === undefined ? undefined : desks.get(name);
  if (path === '/stream') return desk ? stream(desk, request.signal) : new Response(null, { status: 401 });
  const asked = match(request.method, path);
  if (!asked) return problem(new No(404, 'not_found', `There is no ${request.method} ${path}.`));
  const { operation, id } = asked;
  try {
    const body: unknown = request.method === 'GET' ? undefined : await request.json().catch(() => undefined);
    if (operation === 'signIn') {
      const { role, store_id: store } = body as Api['SignIn'];
      name = crypto.randomUUID();
      desk = new Desk(role, store ?? null, firstDay());
      desks.set(name, desk);
    }
    if (!desk && !PUBLIC.has(operation)) throw new No(401, 'not_signed_in', 'Nobody has signed in here.');
    desk?.tick();
    if (operation === 'tillsFile' && desk) return tills(desk, Number(url.searchParams.get('store_id')));
    if (operation === 'shopFeed' && desk) return feed(desk);
    // The table above has the right function for the operation; only the type checker cannot follow it into the loop.
    const result = (answers[operation] as (ask: unknown) => unknown)({
      desk,
      id,
      query: url.searchParams,
      body,
    });
    const headers = new Headers({ 'cache-control': 'no-store' });
    if (operation === 'signIn')
      headers.set('set-cookie', `${COOKIE}=${String(name)}; Path=/; HttpOnly; SameSite=Lax`);
    if (operation === 'signOut') {
      desks.delete(String(name));
      headers.set('set-cookie', `${COOKIE}=; Path=/; Max-Age=0`);
    }
    const status = ROUTES[operation][2] ?? 200;
    return status === 204
      ? new Response(null, { status, headers })
      : Response.json(result, { status, headers });
  } catch (error) {
    if (error instanceof No) return problem(error);
    throw error;
  }
}

function tills(desk: Desk, store: number): Response {
  const { labels } = shelfOf(
    found(stores[store - 1]),
    desk.dayNumber,
    desk.cells,
    desk.mended,
    desk.markdowns,
  );
  const lines = labels.map((label) => `${String(label.product_id)},${(label.till_fils / 100).toFixed(2)}`);
  return new Response(['product_id,price_aed', ...lines, ''].join('\r\n'), {
    headers: {
      'content-type': 'text/csv; charset=utf-8',
      'content-disposition': `attachment; filename="tills-${String(store)}-${desk.today}.csv"`,
    },
  });
}

const feed = (desk: Desk) =>
  Response.json({
    day: desk.today,
    valid_until: addDays(desk.today, 1),
    products: products.map((product) => ({
      id: product.id,
      name: productOf(product.id).name.en,
      prices: productRow(product, desk.cells, []).prices_fils.map((fils) => (fils / 100).toFixed(2)),
    })),
  });

/** Server-sent events, as the API sends them: a comment now and then, and an event when something is new. */
function stream(desk: Desk, signal: AbortSignal): Response {
  const text = new TextEncoder();
  let stop: () => void = () => undefined;
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      const send = (event: StreamEvent) => {
        controller.enqueue(text.encode(`event: ${event.event}\ndata: ${JSON.stringify(event)}\n\n`));
      };
      controller.enqueue(text.encode('retry: 3000\n\n'));
      send({ event: 'clock', clock: desk.clock() });
      desk.listeners.add(send);
      const timer = setInterval(() => {
        desk.tick();
        controller.enqueue(text.encode(': still here\n\n'));
      }, 5_000);
      stop = () => {
        clearInterval(timer);
        desk.listeners.delete(send);
      };
      signal.addEventListener('abort', () => {
        stop();
        controller.close();
      });
    },
    cancel: () => {
      stop();
    },
  });
  return new Response(body, {
    headers: { 'content-type': 'text/event-stream', 'cache-control': 'no-store', 'x-accel-buffering': 'no' },
  });
}
