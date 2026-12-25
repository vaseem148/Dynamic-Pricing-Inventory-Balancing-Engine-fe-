import { scaleLinear } from '@visx/scale';
import { AreaClosed, LinePath } from '@visx/shape';
import { createFileRoute, notFound } from '@tanstack/react-router';
import { Check, LayoutList, Map as MapIcon, Tag, Truck, X } from 'lucide-react';
import { useEffect, useState, type ReactNode } from 'react';
import {
  BottomAxis,
  Catcher,
  ChartFrame,
  ChartTip,
  Dot,
  Flag,
  LeftAxis,
  Legend,
  LimitLine,
  OursLine,
  QuietLine,
  RangeArea,
  useCrosshair,
} from '~/components/charts';
import { Shell } from '~/components/frame/shell';
import type { Me, Role } from '~/lib/rights';
import { PriceTag } from '~/components/price-tag';
import { RangeBar } from '~/components/range-bar';
import { ShelfLabel } from '~/components/shelf-label';
import { Sparkline } from '~/components/sparkline';
import { Button } from '~/components/ui/button';
import { Chip } from '~/components/ui/chip';
import { Checkbox, Segmented, Slider, Switch } from '~/components/ui/choice';
import { Dialog, Sheet } from '~/components/ui/dialog';
import { Field, Input, SearchInput, UnitInput } from '~/components/ui/field';
import { Menu, MenuItem } from '~/components/ui/menu';
import { Money, Signed } from '~/components/ui/number';
import { Fact, Facts, Page, PageHead, Panel } from '~/components/ui/page';
import { Select } from '~/components/ui/select';
import { Empty, Failed, SkeletonRows } from '~/components/ui/state';
import { SortTh, Table, Td, Th, Tr } from '~/components/ui/table';
import { TabPanel, Tabs } from '~/components/ui/tabs';
import { toast } from '~/components/ui/toast';
import { Tip } from '~/components/ui/tooltip';

/** Every component in every state, for whoever builds pages. Only in development. */
export const Route = createFileRoute('/gallery')({
  beforeLoad: () => {
    // The router throws it; that is its way to say "no such page".
    if (!import.meta.env.DEV) throw notFound();
  },
  component: Gallery,
});

const NAMES: Record<Role, string> = {
  analyst: 'Reem Al Falasi',
  manager: 'Omar Haddad',
  store: 'Priya Nair',
  viewer: 'Guest',
};

function Gallery() {
  const [role, setRole] = useState<Role>('manager');
  const [clock, setClock] = useState<Me['clock']>({
    day: '2027-01-18',
    day_number: 0,
    last_day_number: 59,
    playing: true,
    seconds_per_day: 120,
    seconds_passed: 41,
    closing: false,
  });
  useEffect(() => {
    if (!clock.closing) return;
    const night = setTimeout(() => {
      setClock((now) => ({
        ...now,
        closing: false,
        seconds_passed: 0,
        day_number: now.day_number + 1,
        day: new Date(Date.parse(now.day) + 86_400_000).toISOString().slice(0, 10),
      }));
    }, 1600);
    return () => {
      clearTimeout(night);
    };
  }, [clock.closing]);
  return (
    <Shell
      me={{ role, name: NAMES[role], store_id: role === 'store' ? 1 : null, may: [], clock }}
      stores={[
        {
          id: 1,
          name: { en: 'Al Barsha', ar: 'البرشاء' },
          emirate: 'dubai',
          cluster_id: 1,
          latitude: 25.1,
          longitude: 55.2,
          households: 300,
        },
      ]}
      event={{
        code: 'ramadan',
        name: { en: 'Ramadan', ar: 'رمضان' },
        starts: '2027-02-08',
        ends: '2027-03-09',
        days_until: 21 - clock.day_number,
        depends_on_the_moon: true,
        strongest_category_id: 1,
        strongest_percent: 40,
      }}
      waiting={{ prices: 38, fresh: 64, stock: 7, labels: 12 }}
      products={[{ id: 1, name: 'Basmati rice', detail: 'Sahra · 5 kg' }]}
      onPlay={(playing) => {
        setClock((now) => ({ ...now, playing }));
      }}
      onNextDay={() => {
        setClock((now) => ({ ...now, closing: true }));
      }}
      onRole={setRole}
      onStartAgain={() => {
        setClock((now) => ({ ...now, day: '2027-01-18', day_number: 0, seconds_passed: 0 }));
      }}
      onSignOut={() => toast.info('The visit would end here.')}
    >
      <Page>
        <PageHead title="Gallery" actions={<Button look="tag">Approve 38 prices</Button>}>
          Every component in every state. What is missing here does not exist yet.
        </PageHead>
        <Labels />
        <div className="grid gap-6 lg:grid-cols-2">
          <Buttons />
          <Inputs />
          <Numbers />
          <Chart />
        </div>
        <Lists />
        <States />
      </Page>
    </Shell>
  );
}

function Row({ children }: { children: ReactNode }) {
  return <div className="flex flex-wrap items-center gap-3 py-2">{children}</div>;
}

function Labels() {
  const [cheap, setCheap] = useState(false);
  return (
    <Panel
      title="Shelf labels"
      hint="They take the width that they are given. A new price goes through the refresh of the e-paper."
      actions={
        <Button
          size="sm"
          onClick={() => {
            setCheap((now) => !now);
          }}
        >
          Change the price
        </Button>
      }
      flush
    >
      <div className="grid grid-cols-1 gap-4 p-5 rail sm:grid-cols-2 xl:grid-cols-4">
        <ShelfLabel
          productId={17}
          name="Basmati rice, long grain"
          detail="Sahra · 5 kg"
          perUnit="6.99 / kg"
          {...(cheap ? { fils: 3350, wasFils: 3495, look: 'tag' as const } : { fils: 3495 })}
        />
        <ShelfLabel
          productId={118}
          name="Greek yoghurt"
          detail="Noorfield · 500 g"
          perUnit="1.35 / 100 g"
          look="mark"
          percentOff={cheap ? 40 : 30}
          wasFils={965}
          fils={cheap ? 580 : 675}
        />
        <ShelfLabel
          productId={204}
          name="Olive oil, extra virgin"
          detail="Zahra Grove · 750 ml"
          perUnit="52.67 / L"
          fils={3950}
          state="silent"
        />
        <ShelfLabel
          productId={299}
          name="Medjool dates, gift box"
          detail="Tamra · 2 kg"
          perUnit="64.75 / kg"
          fils={12950}
          state="waiting"
        />
      </div>
      <div className="flex flex-wrap items-end gap-4 p-5">
        <PriceTag fils={1295} size="sm" tone="plain" />
        <PriceTag fils={1295} size="sm" tone="plain" struck />
        <PriceTag fils={1295} size="sm" />
        <PriceTag fils={1350} tone="tag" />
        <PriceTag fils={675} tone="mark" />
        <PriceTag fils={3495} size="lg" tone="tag" />
        <PriceTag fils={3495} size="xl" tone="plain" />
      </div>
    </Panel>
  );
}

function Buttons() {
  const [open, setOpen] = useState<'dialog' | 'sheet' | null>(null);
  const close = () => {
    setOpen(null);
  };
  return (
    <Panel title="Buttons, dialogs, chips">
      <Row>
        <Button look="tag">Approve</Button>
        <Button look="ink">Save the rules</Button>
        <Button>Another price</Button>
        <Button look="quiet">Cancel</Button>
        <Button look="loss">Stop</Button>
      </Row>
      <Row>
        <Button size="sm">
          <X aria-hidden className="size-4" /> No
        </Button>
        <Button size="sm" look="tag">
          <Check aria-hidden className="size-4" /> Yes
        </Button>
        <Button busy>Sending</Button>
        <Button disabled>Too late</Button>
        <Tip text="All lorries of tomorrow">
          <Button size="icon" aria-label="Lorries">
            <Truck aria-hidden className="size-4" />
          </Button>
        </Tip>
        <Menu trigger={<Button>Menu</Button>}>
          <MenuItem>As CSV for the tills</MenuItem>
          <MenuItem>As JSON for the shop</MenuItem>
        </Menu>
      </Row>
      <Row>
        <Button
          onClick={() => {
            setOpen('dialog');
          }}
        >
          Dialog
        </Button>
        <Button
          onClick={() => {
            setOpen('sheet');
          }}
        >
          Sheet
        </Button>
        <Button
          onClick={() =>
            toast.done('38 prices approved', {
              description: 'They are on the shelf tomorrow morning.',
              action: { label: 'Undo', onClick: () => undefined },
            })
          }
        >
          Toast
        </Button>
        <Button onClick={() => toast.failed('The night has begun: this day is decided.')}>Failed</Button>
      </Row>
      <Row>
        <Chip>Planned</Chip>
        <Chip tone="line">Known price</Chip>
        <Chip tone="tag" icon={<Tag aria-hidden />}>
          New price
        </Chip>
        <Chip tone="mark">30% off</Chip>
        <Chip tone="gain">On the shelf</Chip>
        <Chip tone="loss">Silent</Chip>
        <Chip tone="rival">Others are cheaper</Chip>
      </Row>
      <Dialog
        open={open === 'dialog'}
        onOpenChange={close}
        title="Take this price back?"
        description="The old price of AED 34.95 is on the shelf again tomorrow."
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button look="ink" onClick={close}>
              Take it back
            </Button>
          </>
        }
      />
      <Sheet
        open={open === 'sheet'}
        onOpenChange={close}
        title="Basmati rice, long grain"
        description="Dubai Marina and 5 more stores"
        footer={
          <>
            <Button>No</Button>
            <Button look="tag">Approve</Button>
          </>
        }
      >
        <p>What stands beside the list, or on a phone comes from below.</p>
      </Sheet>
    </Panel>
  );
}

function Inputs() {
  const [view, setView] = useState<'list' | 'map'>('list');
  const [category, setCategory] = useState('all');
  const [step, setStep] = useState([8]);
  return (
    <Panel title="Inputs">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Your price" hint="From the ladder: .50, .75, .95, .99 or whole dirhams.">
          <UnitInput before="AED" defaultValue="12.95" inputMode="decimal" />
        </Field>
        <Field label="Largest step" error="Between 1 and 30 percent.">
          <UnitInput after="%" defaultValue="45" inputMode="numeric" />
        </Field>
        <Field label="Note">
          <Input placeholder="For the log" />
        </Field>
        <Field label="Category">
          <Select
            value={category}
            onValueChange={setCategory}
            options={[
              { value: 'all', label: 'All categories' },
              { value: 'dairy', label: 'Milk and yoghurt' },
            ]}
          />
        </Field>
      </div>
      <Row>
        <SearchInput label="Search products" className="w-56" />
        <Segmented
          label="View"
          value={view}
          onValueChange={setView}
          options={[
            { value: 'list', label: 'List', icon: <LayoutList aria-hidden className="size-4" /> },
            { value: 'map', label: 'Map', icon: <MapIcon aria-hidden className="size-4" /> },
          ]}
        />
      </Row>
      <Row>
        <Checkbox aria-label="All" checked="indeterminate" />
        <Checkbox aria-label="One" defaultChecked />
        <Checkbox aria-label="None" />
        <Switch aria-label="Rises with permission" defaultChecked />
        <Switch aria-label="Off" />
        <div className="min-w-40 flex-1">
          <Slider aria-label="Largest step" value={step} onValueChange={setStep} min={1} max={30} />
        </div>
        <span className="w-10 num font-semibold">{step[0] ?? 0}%</span>
      </Row>
    </Panel>
  );
}

function Numbers() {
  return (
    <Panel
      title="Numbers"
      hint="Large ones narrow and heavy, like prices. In tables all digits have the same width."
    >
      <Facts>
        <Fact label="More profit than the old rule" hint={<Signed value={11.4} unit="percent" />}>
          <Money fils={4_812_300} />
        </Fact>
        <Fact label="Thrown away" hint={<Signed value={-18.2} unit="percent" goodWhen="down" />}>
          <Money fils={121_900} />
        </Fact>
        <Fact label="Empty shelves" hint={<Signed value={0.4} unit="percent" goodWhen="down" />}>
          1.7%
        </Fact>
      </Facts>
      <Row>
        <Signed value={124_000} unit="fils" />
        <Signed value={-9_900} unit="fils" />
        <Signed value={-4.1} unit="percent" goodWhen="none" />
        <Signed value={0} unit="percent" />
      </Row>
      <Row>
        <RangeBar
          low={2.4}
          value={2.9}
          high={3.3}
          min={0}
          max={6}
          label="2.9, most likely between 2.4 and 3.3"
        />
        <RangeBar
          low={-1}
          value={3}
          high={7}
          min={-10}
          max={10}
          reference={0}
          tone="gain"
          label="3, between -1 and 7"
        />
        <Sparkline
          values={[310, 322, 305, 340, 361, 352, 370, 402, 395, 410, 420, 433]}
          label="From 310 to 433 units"
        />
      </Row>
    </Panel>
  );
}

const LADDER = [11.5, 11.75, 11.95, 12.5, 12.75, 12.95, 13.5, 13.75, 13.95, 14.5, 14.75, 14.95].map(
  (price) => ({
    price,
    profit: 1840 - 190 * (price - 13.4) ** 2,
    spread: 60 + 85 * Math.abs(price - 12.5),
  }),
);

function Chart() {
  const crosshair = useCrosshair(LADDER.length);
  const point = crosshair.at === null ? undefined : LADDER[crosshair.at];
  const y = (height: number) => scaleLinear({ domain: [900, 2000], range: [height, 0], nice: true });
  const x = (width: number) => scaleLinear({ domain: [11.25, 15.25], range: [0, width] });
  return (
    <Panel
      title="Charts"
      hint="At 13.50 the shop earns most; below it, more people buy, but each pack brings less."
    >
      <ChartFrame
        label="Expected profit per week for twelve prices. The best is AED 13.50."
        height={260}
        legend={
          <Legend
            items={[
              { name: 'Profit per week', color: 'var(--ink)', mark: 'ours' },
              { name: 'Range', color: 'var(--ink)', mark: 'area' },
              { name: 'Last year', color: 'var(--series-1)' },
            ]}
          />
        }
        table={{
          columns: ['Price', 'Profit'],
          rows: LADDER.map((step) => [step.price.toFixed(2), String(Math.round(step.profit))]),
        }}
        over={(plot) =>
          point && (
            <ChartTip
              plot={plot}
              x={x(plot.inner.width)(point.price)}
              title={`AED ${point.price.toFixed(2)}`}
              rows={[
                {
                  name: 'Profit',
                  value: `AED ${String(Math.round(point.profit))}`,
                  color: 'var(--ink)',
                  mark: 'ours',
                },
              ]}
            />
          )
        }
      >
        {(plot) => {
          const px = x(plot.inner.width);
          const py = y(plot.inner.height);
          return (
            <g transform={`translate(${String(plot.margin.left)},${String(plot.margin.top)})`}>
              <LeftAxis scale={py} width={plot.inner.width} numTicks={4} />
              <BottomAxis scale={px} top={plot.inner.height} numTicks={plot.narrow ? 4 : 8} />
              <AreaClosed
                data={LADDER}
                x={(step) => px(step.price)}
                y0={(step) => py(step.profit - step.spread)}
                y1={(step) => py(step.profit + step.spread)}
                yScale={py}
              >
                {({ path }) => <RangeArea d={path(LADDER) ?? ''} />}
              </AreaClosed>
              <LimitLine x1={px(12.5)} x2={px(12.5)} y1={0} y2={plot.inner.height} />
              <LinePath data={LADDER} x={(step) => px(step.price)} y={(step) => py(step.profit - 320)}>
                {({ path }) => <QuietLine d={path(LADDER) ?? ''} color="var(--series-1)" />}
              </LinePath>
              <LinePath data={LADDER} x={(step) => px(step.price)} y={(step) => py(step.profit)}>
                {({ path }) => <OursLine d={path(LADDER) ?? ''} />}
              </LinePath>
              <Dot x={px(12.5)} y={py(1686)} />
              <Dot x={px(13.5)} y={py(1838)} ours />
              <Flag x={px(12.5)} y={plot.inner.height - 14} text="Today 12.50" />
              <Flag x={px(13.5)} y={py(1838) - 24} text="New 13.50" tone="ours" />
              <Catcher
                plot={plot}
                places={LADDER.map((step) => px(step.price))}
                crosshair={crosshair}
                label="Look at single prices with the arrow keys"
              />
            </g>
          );
        }}
      </ChartFrame>
    </Panel>
  );
}

const ROWS = [
  { id: 1, name: 'Basmati rice, long grain', detail: 'Sahra · 5 kg', now: 3495, next: 3350, gain: 41200 },
  { id: 2, name: 'Greek yoghurt', detail: 'Noorfield · 500 g', now: 965, next: 995, gain: 18300 },
  { id: 3, name: 'Sparkling water, 6 bottles', detail: 'Wadi · 6 x 1 L', now: 1450, next: 1550, gain: 9900 },
];

function Lists() {
  const [tab, setTab] = useState<'open' | 'done'>('open');
  const [chosen, setChosen] = useState<readonly number[]>([1]);
  const [sorted, setSorted] = useState<'asc' | 'desc'>('desc');
  const rows = [...ROWS].sort((a, b) => (sorted === 'desc' ? b.gain - a.gain : a.gain - b.gain));
  return (
    <Panel title="Lists" flush>
      <Tabs
        label="State"
        value={tab}
        onValueChange={setTab}
        tabs={[
          { value: 'open', label: 'Open', count: 38 },
          { value: 'done', label: 'Decided', count: 112 },
        ]}
        className="[&_[role=tablist]]:px-5"
      >
        <TabPanel value="open" className="pt-0">
          <Table caption="Open proposals">
            <thead>
              <tr>
                <Th className="w-10">
                  <span className="sr-only">Chosen</span>
                </Th>
                <Th>Product</Th>
                <Th numeric>Today</Th>
                <Th numeric>New</Th>
                <SortTh
                  numeric
                  sorted={sorted}
                  onSort={() => {
                    setSorted((now) => (now === 'desc' ? 'asc' : 'desc'));
                  }}
                >
                  Worth per week
                </SortTh>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <Tr key={row.id} chosen={chosen.includes(row.id)}>
                  <Td>
                    <Checkbox
                      aria-label={row.name}
                      checked={chosen.includes(row.id)}
                      onCheckedChange={() => {
                        setChosen((now) =>
                          now.includes(row.id) ? now.filter((id) => id !== row.id) : [...now, row.id],
                        );
                      }}
                    />
                  </Td>
                  <Td>
                    <span className="block font-semibold">{row.name}</span>
                    <span className="text-[0.8125rem] text-soft">{row.detail}</span>
                  </Td>
                  <Td numeric>
                    <PriceTag fils={row.now} size="sm" tone="plain" className="font-semibold text-soft" />
                  </Td>
                  <Td numeric>
                    <PriceTag fils={row.next} size="sm" tone="tag" />
                  </Td>
                  <Td numeric>
                    <Signed value={row.gain} unit="fils" quiet />
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TabPanel>
        <TabPanel value="done">
          <Empty title="Nothing decided yet">
            What you approve or refuse stands here until the next morning.
          </Empty>
        </TabPanel>
      </Tabs>
    </Panel>
  );
}

function States() {
  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Panel flush>
        <SkeletonRows rows={5} />
      </Panel>
      <Panel flush>
        <Empty title="Everything is decided" action={<Button>See the changes</Button>}>
          New proposals come in the night before the next review.
        </Empty>
      </Panel>
      <Panel flush>
        <Failed error={new TypeError('no answer')} onRetry={() => undefined} />
      </Panel>
    </div>
  );
}
