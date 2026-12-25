import type { Api } from '~/lib/api/client';
import type { Topic } from '~/lib/api/queries';
import type { StreamEvent } from '~/lib/stream';
import { addDays, weekdayOf } from '~/lib/dates';
import { dice, round } from './dice';
import { balanceOf, labelsOf, markdownsOf } from './goods';
import { evening, gainSoFar, placeOf, proposalsOf, USUAL_RULES } from './proposals';
import { ourDay, oldRuleProfit } from './pages';
import { at, categoryOf, cells, FIRST_DAY, LAST_DAY_NUMBER, stores, unitsAt, type Cell } from './shop';
import { firstTrials, labResult, readTrial, type Trial } from './trials';

/** Monday 1 February, one week before Ramadan. Until then the staff of the shop has decided, as on the server. */
export const FIRST_VISIT_DAY = 14;
const SECONDS_PER_DAY = 120;
/** How long the night of an example takes. The one of the API works for some seconds too. */
const NIGHT_MS = 1_200;
const LAB_RUN_MS = 9_000;

type Role = Api['Me']['role'];
const PEOPLE: Record<Role, { name: string; may: Api['Me']['may'] }> = {
  analyst: { name: 'Layla Haddad', may: ['suggest_prices', 'run_experiments', 'run_lab'] },
  manager: {
    name: 'Omar Siddiqui',
    may: [
      'suggest_prices',
      'decide_prices',
      'decide_markdowns',
      'decide_lorries',
      'mend_labels',
      'run_experiments',
      'edit_rules',
      'run_lab',
    ],
  },
  store: { name: 'Priya Nair', may: ['decide_markdowns', 'decide_lorries', 'mend_labels'] },
  viewer: { name: 'Sara Lind', may: [] },
};

export type Proposal = { row: Api['ProposalRow']; note: string | null };
type LabRun = { run: Api['LabRun']; startedAt: number };

/** The desk of one visitor: what the examples remember. Everything else is worked out when it is asked for. */
export class Desk {
  role: Role;
  storeId: number | null;
  dayNumber = 0;
  playing = false;
  closing = false;
  rules: Api['Rules'] = { ...USUAL_RULES };
  cells: Cell[] = [...cells];
  proposals = new Map<number, Proposal>();
  changes: Api['PriceChange'][] = [];
  markdowns: Api['MarkdownRow'][] = [];
  balance: Api['BalancePage'];
  trials: Trial[] = firstTrials();
  runs: LabRun[] = [];
  mended = new Set<string>();
  days: { ours: Api['DayFigures']; old: number }[] = [];
  news: Api['NewsItem'][] = [];
  log: Api['LogEntry'][] = [];
  listeners = new Set<(event: StreamEvent) => void>();
  private startedAt = Date.now();
  private secondsBefore = 0;
  private lastId = 0;

  constructor(role: Role, storeId: number | null, dayNumber = FIRST_VISIT_DAY) {
    this.role = role;
    this.storeId = role === 'store' ? (storeId ?? 1) : null;
    this.balance = balanceOf(0, this.cells);
    this.prepareEvening();
    this.tell({ code: 'cost_moved', category_id: 3, percent: 4.1 });
    this.tell({ code: 'rival_moved', product_id: 27, rival_id: 2, percent: -4.5 });
    this.tell({ code: 'event_ends', event: 'shopping_festival' });
    for (let day = 0; day < dayNumber; day += 1) this.staffDecides();
    this.write('signed_in');
  }

  /** A day before the visit: the manager of the shop says yes to what came up, and now and then no. */
  private staffDecides() {
    const { name } = PEOPLE.manager;
    const open = this.list('open').slice(0, this.rules.labels_per_night);
    const yes = open.filter((row) => row.id % 11 !== 0);
    for (const row of open) {
      if (row.id % 11 === 0) this.mark(row.id, { state: 'rejected', decided_by: name });
      else this.approve(row, name);
    }
    if (yes.length) {
      const fils = yes.reduce((sum, row) => sum + row.gain.value, 0);
      this.write('prices_approved', { role: 'manager', name, count: yes.length, fils });
    }
    this.closeDay();
  }

  get today() {
    return addDays(FIRST_DAY, this.dayNumber);
  }

  get tomorrow() {
    return addDays(this.today, 1);
  }

  get person() {
    return PEOPLE[this.role];
  }

  id() {
    this.lastId += 1;
    return this.lastId;
  }

  me(): Api['Me'] {
    return {
      role: this.role,
      name: this.person.name,
      store_id: this.storeId,
      may: this.person.may,
      clock: this.clock(),
    };
  }

  clock(): Api['Clock'] {
    return {
      day: this.today,
      day_number: this.dayNumber,
      last_day_number: LAST_DAY_NUMBER,
      playing: this.playing,
      seconds_per_day: SECONDS_PER_DAY,
      seconds_passed: Math.min(SECONDS_PER_DAY, Math.floor(this.secondsPassed())),
      closing: this.closing,
    };
  }

  private secondsPassed() {
    return this.secondsBefore + (this.playing && !this.closing ? (Date.now() - this.startedAt) / 1000 : 0);
  }

  play(playing: boolean) {
    this.secondsBefore = this.secondsPassed();
    this.startedAt = Date.now();
    this.playing = playing;
    this.send({ event: 'clock', clock: this.clock() });
  }

  /** Called while somebody looks: a day that is over ends by itself. */
  tick() {
    if (this.playing && !this.closing && this.secondsPassed() >= SECONDS_PER_DAY) this.nextDay();
  }

  nextDay() {
    if (this.closing || this.dayNumber >= LAST_DAY_NUMBER) return;
    this.closing = true;
    this.send({ event: 'clock', clock: this.clock() });
    setTimeout(() => {
      this.closeDay();
      this.closing = false;
      this.secondsBefore = 0;
      this.startedAt = Date.now();
      this.changed(
        ...(['today', 'products', 'proposals', 'changes', 'labels', 'markdowns'] as const),
        ...(['balance', 'experiments', 'log'] as const),
      );
      this.send({ event: 'clock', clock: this.clock() });
    }, NIGHT_MS);
  }

  send(event: StreamEvent) {
    for (const listener of this.listeners) listener(event);
  }

  changed(...topics: Topic[]) {
    this.send({ event: 'changed', topics });
  }

  tell(item: Pick<Api['NewsItem'], 'code'> & Partial<Api['NewsItem']>) {
    this.news.unshift({ id: this.id(), day: this.today, ...item });
    this.news.length = Math.min(this.news.length, 40);
  }

  write(action: Api['LogEntry']['action'], what: Partial<Api['LogEntry']> = {}, bySystem = false) {
    this.log.unshift({
      id: this.id(),
      at: new Date().toISOString(),
      market_day: this.today,
      role: bySystem ? null : this.role,
      name: bySystem ? 'Thaman' : this.person.name,
      action,
      count: null,
      fils: null,
      product_id: null,
      cluster_id: null,
      store_id: null,
      old_fils: null,
      new_fils: null,
      reason: null,
      note: null,
      rules: null,
      ...what,
    });
  }

  /** A yes: the new price is planned for the next morning. */
  approve(row: Api['ProposalRow'], by = this.person.name) {
    const cell = this.cellOf(row.id);
    this.mark(row.id, { state: 'approved', decided_by: by });
    this.changes.unshift({
      id: row.id,
      product_id: row.product_id,
      cluster_id: row.cluster_id,
      old_fils: cell.price,
      new_fils: row.new_fils,
      starts: row.starts,
      state: 'planned',
      source: row.suggested_by ? 'suggestion' : 'proposal',
      labels: labelsOf(row.cluster_id),
      labels_right: 0,
      labels_silent: 0,
      by,
      reason: null,
      note: null,
      gain_so_far: null,
    });
  }

  /** As if nobody had decided: the proposal is open again, and the change that a yes had planned is gone. */
  reopen(id: number) {
    this.changes = this.changes.filter((change) => change.id !== id || change.state !== 'planned');
    this.mark(id, { state: 'open', decided_by: null, decided_at: null });
  }

  mark(id: number, change: Partial<Api['ProposalRow']>) {
    const proposal = this.proposals.get(id);
    if (!proposal) return;
    const decided =
      change.state === 'approved' || change.state === 'rejected'
        ? { decided_by: this.person.name, decided_at: this.today }
        : {};
    this.proposals.set(id, { ...proposal, row: { ...proposal.row, ...decided, ...change } });
  }

  cellOf(proposalId: number): Cell {
    return at(this.cells, placeOf(proposalId) + 1);
  }

  list(state: Api['ProposalRow']['state']) {
    return [...this.proposals.values()].map((one) => one.row).filter((row) => row.state === state);
  }

  openProposalsOf(product: number) {
    return this.list('open')
      .filter((row) => row.product_id === product)
      .map((row) => row.id);
  }

  toDo(): Api['ToDoItem'][] {
    const proposals = this.list('open');
    const markdowns = this.markdowns.filter((row) => row.state === 'open');
    const lorries = this.balance.lorries.filter((lorry) => lorry.state === 'open');
    const worth = (list: number[]) => list.reduce((sum, one) => sum + one, 0);
    const all: Api['ToDoItem'][] = [
      {
        kind: 'proposals',
        count: proposals.length,
        worth_fils: worth(proposals.map((row) => row.gain.value)),
      },
      {
        kind: 'markdowns',
        count: markdowns.length,
        worth_fils: worth(markdowns.map((row) => row.gain_over_nothing_fils)),
      },
      { kind: 'lorries', count: lorries.length, worth_fils: worth(lorries.map((lorry) => lorry.gain_fils)) },
      { kind: 'silent_labels', count: Math.max(0, 31 - this.mended.size), worth_fils: null },
      {
        kind: 'experiments',
        count: this.trials.filter((one) => one.row.state === 'finished' && one.row.adopted === null).length,
        worth_fils: null,
      },
    ];
    return all.filter((item) => item.count > 0);
  }

  runOf({ run, startedAt }: LabRun): Api['LabRun'] {
    const percent = Math.min(100, Math.floor((100 * (Date.now() - startedAt)) / LAB_RUN_MS));
    if (percent < 100) return { ...run, state: percent ? 'running' : 'waiting', percent };
    return {
      ...run,
      state: 'done',
      percent: 100,
      result: labResult(run.strategies, run.weeks, run.markets, run.id),
    };
  }

  startRun(ask: Api['StartLabRun']): Api['LabRun'] {
    const run: Api['LabRun'] = {
      id: this.id(),
      state: 'waiting',
      percent: 0,
      weeks: ask.weeks ?? 12,
      markets: ask.markets ?? 3,
      strategies: ask.strategies,
      least_margin_percent: ask.least_margin_percent ?? 8,
      largest_step_percent: ask.largest_step_percent ?? 10,
      result: null,
    };
    const started = { run, startedAt: Date.now() };
    this.runs.unshift(started);
    const timer = setInterval(() => {
      const { percent } = this.runOf(started);
      this.send({ event: 'lab', lab_run_id: run.id, lab_percent: percent });
      if (percent === 100) clearInterval(timer);
    }, 700);
    return run;
  }

  /** The night: what was decided goes to the shelves, the day is counted, and there is something new to decide. */
  private closeDay() {
    const live = this.changes.filter(
      (change) => change.state === 'planned' && change.starts === this.tomorrow,
    );
    for (const change of live) {
      const place = (change.product_id - 1) * 4 + change.cluster_id - 1;
      const cell = at(this.cells, place + 1);
      this.cells[place] = {
        ...cell,
        price: change.new_fils,
        units: unitsAt(cell, change.new_fils, cell.truth),
      };
      change.state = 'on_shelf';
      change.labels_right = change.labels - (change.id % 9 === 0 ? 1 : 0);
      change.labels_silent = change.labels - change.labels_right;
    }
    this.days.push({ ours: ourDay(this.dayNumber, this.changes.length), old: oldRuleProfit(this.dayNumber) });
    for (const row of this.list('open')) this.mark(row.id, { state: 'expired' });
    this.dayNumber += 1;
    for (const change of this.changes) {
      const days = this.dayNumber - 1 - evening(change.id);
      if (change.state === 'on_shelf' && days >= 7) {
        const cell = { ...at(cells, placeOf(change.id) + 1), price: change.old_fils };
        change.gain_so_far = gainSoFar(cell, change.old_fils, change.new_fils, days);
      }
    }
    this.trials = this.trials.map((trial) => {
      if (trial.row.state === 'planned') trial.row.state = 'running';
      if (trial.row.state !== 'running') return trial;
      const next = readTrial(trial, trial.row.day + 1);
      if (next.row.day >= next.row.days) next.row.state = 'finished';
      return next;
    });
    const yesterday = this.days.at(-1);
    this.write('day_closed', { fils: yesterday?.ours.profit_fils ?? null }, true);
    this.tell({ code: 'day_closed', fils: yesterday?.ours.profit_fils ?? null });
    if (live.length) this.tell({ code: 'prices_live', count: live.length });
    if (live.some((change) => change.labels_silent > 0))
      this.tell({ code: 'labels_silent', count: live.filter((change) => change.labels_silent > 0).length });
    this.tell({ code: 'waste', fils: yesterday?.ours.wasted_fils ?? null });
    this.prepareEvening();
  }

  /** In a week many things cost more or less than before: without it a shop would be done with its prices one day. */
  private suppliersCall() {
    const weekday = weekdayOf(this.tomorrow);
    this.cells = this.cells.map((cell) => {
      if (categoryOf(cell.product).review_weekday !== weekday) return cell;
      const luck = dice(cell.product.id, this.dayNumber, 23);
      const costChange = luck.chance(0.9) ? round(luck.normal(1, 7)) : 0;
      return { ...cell, costChange, cost: Math.round(cell.cost * (1 + costChange / 100)) };
    });
  }

  private prepareEvening() {
    if (this.dayNumber > 0) this.suppliersCall();
    const rested = new Set(
      this.changes
        .filter((change) => this.dayNumber - evening(change.id) < this.rules.rest_days)
        .map((change) => placeOf(change.id)),
    );
    const fresh = proposalsOf(this.dayNumber, this.rules, this.cells).filter(
      (row) => !rested.has(placeOf(row.id)),
    );
    for (const row of fresh) this.proposals.set(row.id, { row, note: null });
    this.markdowns = markdownsOf(this.dayNumber, this.cells);
    this.balance = balanceOf(this.dayNumber, this.cells);
    if (fresh.length)
      this.tell({
        code: 'proposals_ready',
        count: fresh.length,
        fils: fresh.reduce((sum, row) => sum + row.gain.value, 0),
      });
  }

  sees = (store: number) => this.storeId === null || this.storeId === store;
  storeIds = () => stores.map((store) => store.id).filter(this.sees);
}
