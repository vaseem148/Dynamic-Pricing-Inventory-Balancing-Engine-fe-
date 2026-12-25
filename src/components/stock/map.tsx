import { MapPinned } from 'lucide-react';
import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useLocale, useT } from '~/i18n';
import { cn } from '~/lib/cn';
import { useIsDark } from '../frame/theme';
import { Button } from '../ui/button';
import { Skeleton } from '../ui/state';
import type { MapContent, StockMapView } from './map-view';
import { StoreMarkIcon } from './store-mark';

type Props = MapContent & {
  onLorry: (id: number) => void;
  onStore: (id: number) => void;
  /** There will be no map: the page shows its list instead. */
  onBroken: () => void;
  /** What stands beside a store while the pointer is on it. */
  note: (store: number) => string;
  className?: string;
};

type Connection = { saveData?: boolean; effectiveType?: string };

/** A visitor who saves data, or stands somewhere with a bad connection, is asked before a map is loaded. */
const inAHurry = () => {
  const { connection } = navigator as Navigator & { connection?: Connection };
  return Boolean(connection?.saveData) || /2g/.test(connection?.effectiveType ?? '');
};
const never = () => () => undefined;

/** The map of the stores and lorries. MapLibre comes in a chunk of its own, after the page. */
export function StockMap({ onLorry, onStore, onBroken, note, className, ...content }: Props) {
  const t = useT();
  const locale = useLocale();
  const dark = useIsDark();
  const hurry = useSyncExternalStore(never, inAHurry, () => false);
  const [wanted, setWanted] = useState(false);
  const [ready, setReady] = useState(false);
  const [point, setPoint] = useState<{ id: number; x: number; y: number } | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const view = useRef<StockMapView | null>(null);
  const painted = useRef(dark);
  const load = !hurry || wanted;

  // The map outlives many renders, so it is told what is new instead of being made again.
  const latest = useRef({ content, onLorry, onStore, onBroken });
  useEffect(() => {
    latest.current = { content, onLorry, onStore, onBroken };
  });
  const { stores, lorries, chosenLorry, chosenStore } = content;
  useEffect(() => {
    view.current?.show({ stores, lorries, chosenLorry, chosenStore });
  }, [stores, lorries, chosenLorry, chosenStore]);

  useEffect(() => {
    if (!load || !box.current) return;
    const room = box.current;
    let over = false;
    const start = async () => {
      const { StockMapView: View } = await import('./map-view');
      if (over as boolean) return;
      painted.current = document.documentElement.classList.contains('dark');
      const opened = await View.open(
        room,
        latest.current.content,
        {
          dark: painted.current,
          locale,
          words: {
            title: t('stock.map.title'),
            zoomIn: t('stock.map.zoomIn'),
            zoomOut: t('stock.map.zoomOut'),
            twoFingers: t('stock.map.twoFingers'),
            controlScroll: t('stock.map.controlScroll'),
          },
        },
        {
          onReady: () => {
            setReady(true);
          },
          onBroken: () => {
            latest.current.onBroken();
          },
          onLorry: (id) => {
            latest.current.onLorry(id);
          },
          onStore: (id) => {
            latest.current.onStore(id);
          },
          onPoint: setPoint,
        },
      );
      if (over as boolean) opened.close();
      else {
        view.current = opened;
        opened.show(latest.current.content);
      }
    };
    start().catch(() => {
      if (!over) latest.current.onBroken();
    });
    return () => {
      over = true;
      view.current?.close();
      view.current = null;
      setReady(false);
    };
  }, [load, locale, t]);

  useEffect(() => {
    if (painted.current === dark) return;
    painted.current = dark;
    // Without the new style the old one stays: a light map on a dark page still works.
    view.current?.paint(dark).catch(() => undefined);
  }, [dark]);

  const store = point && stores.find((one) => one.id === point.id);
  return (
    <div
      className={cn('relative isolate overflow-hidden bg-sunken', className)}
      data-map={ready ? 'ready' : 'waiting'}
    >
      {/* MapLibre's own styles make this box `relative`, so it takes its size from the room and not from its edges. */}
      <div ref={box} className="size-full" />
      {!ready && load && <Skeleton className="absolute inset-0 size-full rounded-none" />}
      {!load && (
        <div className="absolute inset-0 grid place-content-center justify-items-center gap-3 p-6 text-center">
          <p className="max-w-xs text-soft">{t('stock.map.hurry')}</p>
          <Button
            onClick={() => {
              setWanted(true);
            }}
          >
            <MapPinned aria-hidden className="size-4" />
            {t('stock.map.show')}
          </Button>
        </div>
      )}
      {store && point && (
        <p
          dir={locale === 'ar' ? 'rtl' : 'ltr'}
          className="pointer-events-none absolute z-10 w-max max-w-60 -translate-x-1/2 -translate-y-full rounded-md bg-card px-3 py-2 text-[0.8125rem] shadow-float ring-1 ring-rule"
          style={{ left: point.x, top: point.y - 16 }}
        >
          <span className="flex items-center gap-1.5 font-semibold">
            <StoreMarkIcon mark={store.mark} />
            {store.name}
          </span>
          <span className="text-soft">{note(store.id)}</span>
        </p>
      )}
    </div>
  );
}
