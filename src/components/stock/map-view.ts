/** The stock map without React: MapLibre, a quiet style, the stores as marks and the lorries as curved lines.
 *  Only ever loaded in the browser, and only when somebody looks at the map (about 250 KB). */
import 'maplibre-gl/dist/maplibre-gl.css';
import {
  type GeoJSONSource,
  type LayerSpecification,
  type MapGeoJSONFeature,
  Map as MapLibre,
  NavigationControl,
  setWorkerUrl,
  type StyleSpecification,
} from 'maplibre-gl';
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url';
import type { Locale } from '~/i18n/locale';
import { along, arc, boundsOf, type LngLat, type Place } from '~/lib/geo';
import type { StoreMark } from './store-mark';

export type MapStore = Place & { id: number; name: string; mark: StoreMark };
export type MapLorry = {
  id: number;
  fromStoreId: number;
  toStoreId: number;
  /** How full it is, 0 to 1: the thickness of its line. */
  load: number;
  state: 'open' | 'yes' | 'no';
};

export type MapContent = {
  stores: readonly MapStore[];
  lorries: readonly MapLorry[];
  chosenLorry: number | null;
  chosenStore: number | null;
};

export type MapEvents = {
  onReady: () => void;
  /** No WebGL, no net, or the tiles do not come. The page goes on with its list. */
  onBroken: () => void;
  onLorry: (id: number) => void;
  onStore: (id: number) => void;
  /** The store under the pointer and where it is on the map, or null. */
  onPoint: (at: { id: number; x: number; y: number } | null) => void;
};

/** Words that MapLibre itself puts on the screen. */
export type MapWords = {
  title: string;
  zoomIn: string;
  zoomOut: string;
  twoFingers: string;
  controlScroll: string;
};

const STYLES = {
  light: 'https://tiles.openfreemap.org/styles/positron',
  dark: 'https://tiles.openfreemap.org/styles/dark',
} as const;
const PATIENCE_MS = 12_000;
/** One trip of the dot along a chosen lorry's way. */
const TRIP_MS = 3_200;

const NAMES: Record<Locale, unknown> = {
  en: ['coalesce', ['get', 'name:en'], ['get', 'name:latin'], ''],
  ar: ['coalesce', ['get', 'name:ar'], ['get', 'name:nonlatin'], ['get', 'name:latin'], ''],
};

/** Cities, towns and villages; every island and quarter would be louder than the stores. */
const TOWNS = /city|town|village/;

/** The public style with fewer words, in the language of the page. The sea stays without a name: it has more
 *  than one, and a stock map needs none. */
async function quietStyle(dark: boolean, locale: Locale): Promise<StyleSpecification> {
  const answer = await fetch(dark ? STYLES.dark : STYLES.light, { signal: AbortSignal.timeout(PATIENCE_MS) });
  if (!answer.ok) throw new Error(`The map style answered ${String(answer.status)}`);
  const style = (await answer.json()) as StyleSpecification;
  const layers = style.layers
    .filter((layer) => layer.type !== 'symbol' || (layer['source-layer'] === 'place' && TOWNS.test(layer.id)))
    // The dark style paints its woods with a picture that it does not bring along.
    .filter((layer) => layer.type !== 'fill' || layer.paint?.['fill-pattern'] === undefined)
    .map((layer) =>
      layer.type === 'symbol'
        ? // The dots of the towns come from pictures that not every style brings along; the names are enough.
          ({
            ...layer,
            layout: { ...layer.layout, 'text-field': NAMES[locale], 'icon-image': '' },
          } as LayerSpecification)
        : layer,
    );
  return { ...style, layers };
}

const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

/** The marks are drawn here and not loaded: a triangle up for too much, down for too little, a dot when all is well.
 *  Shape and colour say the same thing. */
function drawMark(mark: StoreMark): ImageData | null {
  const size = 56; // twice the size on the screen, for sharp edges
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  const path = new Path2D();
  if (mark === 'fine') path.arc(size / 2, size / 2, 11, 0, Math.PI * 2);
  else if (mark === 'too_much') path.addPath(new Path2D('M28 9 L48 43 L8 43 Z'));
  else path.addPath(new Path2D('M28 47 L8 13 L48 13 Z'));
  pen.lineJoin = 'round';
  pen.lineWidth = 11;
  pen.strokeStyle = token('--card');
  pen.stroke(path);
  pen.lineWidth = 5;
  pen.strokeStyle = token(mark === 'fine' ? '--field' : '--ink');
  pen.stroke(path);
  pen.fillStyle = token(MARK_COLOUR[mark]);
  pen.fill(path);
  return pen.getImageData(0, 0, size, size);
}

const MARK_COLOUR: Record<StoreMark, string> = {
  too_much: '--tag',
  short: '--rival',
  fine: '--card',
};

function drawArrow(): ImageData | null {
  const size = 28;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const pen = canvas.getContext('2d');
  if (!pen) return null;
  pen.lineCap = pen.lineJoin = 'round';
  pen.lineWidth = 5;
  pen.strokeStyle = token('--card');
  pen.stroke(new Path2D('M10 6 L19 14 L10 22'));
  return pen.getImageData(0, 0, size, size);
}

/** The shapes of GeoJSON, as the map itself names them. */
type Shapes = Extract<Parameters<GeoJSONSource['setData']>[0], { type: 'FeatureCollection' }>;
type Shape = Shapes['features'][number];

const collection = (features: Shape[]): Shapes => ({
  type: 'FeatureCollection',
  features,
});

export class StockMapView {
  readonly #map: MapLibre;
  readonly #events: MapEvents;
  readonly #locale: Locale;
  #content: MapContent;
  #lines = new Map<number, LngLat[]>();
  #ready = false;
  #gone = false;
  #frame = 0;
  readonly #patience: number;

  static async open(
    box: HTMLElement,
    content: MapContent,
    settings: { dark: boolean; locale: Locale; words: MapWords },
    events: MapEvents,
  ): Promise<StockMapView> {
    setWorkerUrl(new URL(workerUrl, window.location.href).href);
    const style = await quietStyle(settings.dark, settings.locale);
    return new StockMapView(box, style, content, settings, events);
  }

  private constructor(
    box: HTMLElement,
    style: StyleSpecification,
    content: MapContent,
    { locale, words }: { locale: Locale; words: MapWords },
    events: MapEvents,
  ) {
    this.#content = content;
    this.#events = events;
    this.#locale = locale;
    const places = content.stores.map(({ longitude, latitude }): LngLat => [longitude, latitude]);
    this.#map = new MapLibre({
      container: box,
      style,
      bounds: boundsOf(places),
      fitBoundsOptions: { padding: 44 },
      minZoom: 7,
      maxZoom: 14,
      dragRotate: false,
      pitchWithRotate: false,
      // A finger that scrolls the page is not caught by the map.
      cooperativeGestures: true,
      attributionControl: { compact: box.clientWidth < 640 },
      locale: {
        'Map.Title': words.title,
        'NavigationControl.ZoomIn': words.zoomIn,
        'NavigationControl.ZoomOut': words.zoomOut,
        'CooperativeGesturesHandler.WindowsHelpText': words.controlScroll,
        'CooperativeGesturesHandler.MacHelpText': words.controlScroll.replace('Ctrl', '⌘'),
        'CooperativeGesturesHandler.MobileHelpText': words.twoFingers,
      },
    });
    this.#map.touchZoomRotate.disableRotation();
    this.#map.addControl(
      new NavigationControl({ showCompass: false }),
      locale === 'ar' ? 'top-left' : 'top-right',
    );
    this.#patience = window.setTimeout(() => {
      if (!this.#ready) this.#broken();
    }, PATIENCE_MS);
    this.#map.on('style.load', () => {
      this.#furnish();
    });
    this.#map.on('error', () => {
      // One tile that does not come is no reason to give up; a map that never began is.
      if (!this.#ready && !navigator.onLine) this.#broken();
    });
    this.#listen();
  }

  show(content: MapContent) {
    const chosenBefore = this.#content.chosenLorry;
    this.#content = content;
    if (!this.#ready) return;
    this.#draw();
    if (content.chosenLorry !== chosenBefore) this.#look();
  }

  async paint(dark: boolean) {
    const style = await quietStyle(dark, this.#locale);
    if (!this.#gone) this.#map.setStyle(style, { diff: false });
  }

  close() {
    this.#gone = true;
    window.clearTimeout(this.#patience);
    cancelAnimationFrame(this.#frame);
    this.#map.remove();
  }

  #broken() {
    if (!this.#gone) this.#events.onBroken();
  }

  /** Sources, pictures and layers: again after every change of the style, because a new style begins empty. */
  #furnish() {
    const map = this.#map;
    for (const mark of ['too_much', 'short', 'fine'] as const) {
      const picture = drawMark(mark);
      if (picture) map.addImage(`store-${mark}`, picture, { pixelRatio: 2 });
    }
    const arrow = drawArrow();
    if (arrow) map.addImage('way', arrow, { pixelRatio: 2 });
    for (const name of ['lorries', 'dot', 'stores']) {
      map.addSource(name, { type: 'geojson', data: collection([]) });
    }
    const chosen = ['==', ['get', 'chosen'], true];
    const quiet = ['==', ['get', 'quiet'], true];
    const round = { 'line-cap': 'round', 'line-join': 'round' } as const;
    const layers = [
      {
        id: 'lorry-edge',
        type: 'line',
        source: 'lorries',
        layout: { ...round, 'line-sort-key': ['case', chosen, 1, 0] },
        paint: {
          'line-color': ['case', chosen, token('--ours-edge'), token('--card')],
          'line-width': ['+', ['get', 'width'], 3],
          'line-opacity': ['case', quiet, 0.4, 0.95],
        },
      },
      {
        id: 'lorry-line',
        type: 'line',
        source: 'lorries',
        layout: { ...round, 'line-sort-key': ['case', chosen, 1, 0] },
        paint: {
          'line-color': ['case', chosen, token('--ours-core'), token('--ink')],
          'line-width': ['get', 'width'],
          'line-opacity': ['case', quiet, 0.28, 1],
        },
      },
      {
        id: 'lorry-way',
        type: 'symbol',
        source: 'lorries',
        filter: ['!', quiet],
        layout: {
          'symbol-placement': 'line',
          'symbol-spacing': 60,
          'icon-image': 'way',
          'icon-size': 0.62,
          'icon-allow-overlap': true,
          'icon-ignore-placement': true,
        },
      },
      {
        // Nobody hits a line of three pixels: this one is invisible and wide.
        id: 'lorry-touch',
        type: 'line',
        source: 'lorries',
        layout: round,
        paint: { 'line-color': '#000', 'line-width': 22, 'line-opacity': 0 },
      },
      {
        id: 'dot',
        type: 'circle',
        source: 'dot',
        paint: {
          'circle-radius': 7,
          'circle-color': token('--ink'),
          'circle-stroke-color': token('--card'),
          'circle-stroke-width': 2.5,
        },
      },
      {
        id: 'store-ring',
        type: 'circle',
        source: 'stores',
        filter: chosen,
        paint: {
          'circle-radius': 19,
          'circle-color': token('--ours-core'),
          'circle-opacity': 0.3,
          'circle-stroke-color': token('--ink'),
          'circle-stroke-width': 1.5,
        },
      },
      {
        id: 'stores',
        type: 'symbol',
        source: 'stores',
        layout: {
          'icon-image': ['concat', 'store-', ['get', 'mark']],
          'icon-allow-overlap': true,
          'text-field': ['get', 'name'],
          'text-font': ['Noto Sans Bold'],
          'text-size': 12,
          'text-optional': true,
          'text-variable-anchor': ['left', 'right', 'top', 'bottom'],
          'text-radial-offset': 1.25,
          'text-justify': 'auto',
          'symbol-sort-key': ['case', chosen, 0, 1],
        },
        paint: {
          'text-color': token('--ink'),
          'text-halo-color': token('--card'),
          'text-halo-width': 1.6,
        },
      },
    ];
    for (const layer of layers) map.addLayer(layer as LayerSpecification);
    this.#draw();
    if (!this.#ready) {
      this.#ready = true;
      window.clearTimeout(this.#patience);
      this.#events.onReady();
      if (this.#content.chosenLorry !== null) this.#look();
    }
  }

  #draw() {
    const { stores, lorries, chosenLorry, chosenStore } = this.#content;
    const places = new Map(stores.map((store) => [store.id, store]));
    this.#lines.clear();
    const ways: Shape[] = [];
    for (const lorry of lorries) {
      const from = places.get(lorry.fromStoreId);
      const to = places.get(lorry.toStoreId);
      if (!from || !to || lorry.state === 'no') continue;
      const line = arc(from, to);
      this.#lines.set(lorry.id, line);
      const chosen = lorry.id === chosenLorry;
      const elsewhere =
        chosenStore !== null && lorry.fromStoreId !== chosenStore && lorry.toStoreId !== chosenStore;
      ways.push({
        type: 'Feature',
        geometry: { type: 'LineString', coordinates: line },
        properties: {
          id: lorry.id,
          width: 2.5 + 4.5 * Math.min(Math.max(lorry.load, 0), 1),
          chosen,
          quiet: !chosen && (chosenLorry !== null || elsewhere),
        },
      });
    }
    void this.#source('lorries')?.setData(collection(ways));
    void this.#source('stores')?.setData(
      collection(
        stores.map((store) => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: [store.longitude, store.latitude] },
          properties: { id: store.id, name: store.name, mark: store.mark, chosen: store.id === chosenStore },
        })),
      ),
    );
    this.#travel();
  }

  /** The dot that drives along the chosen way. Stands still in the middle for people who want no motion. */
  #travel() {
    cancelAnimationFrame(this.#frame);
    const line = this.#lines.get(this.#content.chosenLorry ?? -1);
    const put = (at: LngLat | null) => {
      void this.#source('dot')?.setData(
        collection(
          at ? [{ type: 'Feature', geometry: { type: 'Point', coordinates: at }, properties: {} }] : [],
        ),
      );
    };
    if (!line) {
      put(null);
      return;
    }
    if (calm()) {
      put(along(line, 0.5));
      return;
    }
    const step = (now: number) => {
      put(along(line, (now % TRIP_MS) / TRIP_MS));
      this.#frame = requestAnimationFrame(step);
    };
    this.#frame = requestAnimationFrame(step);
  }

  /** Goes near the chosen lorry, or back to see everything. */
  #look() {
    const line = this.#lines.get(this.#content.chosenLorry ?? -1);
    const all = this.#content.stores.map(({ longitude, latitude }): LngLat => [longitude, latitude]);
    this.#map.fitBounds(boundsOf(line ?? all), {
      padding: line ? 90 : 44,
      maxZoom: 11.5,
      animate: !calm(),
      duration: 700,
    });
  }

  #source(name: string): GeoJSONSource | undefined {
    return this.#map.getSource<GeoJSONSource>(name);
  }

  #listen() {
    const map = this.#map;
    const idOf = (features: MapGeoJSONFeature[] | undefined) => {
      const id: unknown = features?.[0]?.properties.id;
      return typeof id === 'number' ? id : null;
    };
    map.on('click', (event) => {
      if (!this.#ready) return;
      const store = idOf(map.queryRenderedFeatures(event.point, { layers: ['stores'] }));
      if (store !== null) {
        this.#events.onStore(store);
        return;
      }
      const lorry = idOf(map.queryRenderedFeatures(event.point, { layers: ['lorry-touch'] }));
      if (lorry !== null) this.#events.onLorry(lorry);
    });
    map.on('mousemove', (event) => {
      if (!this.#ready) return;
      const [store] = map.queryRenderedFeatures(event.point, { layers: ['stores'] });
      const lorry = map.queryRenderedFeatures(event.point, { layers: ['lorry-touch'] });
      map.getCanvas().style.cursor = store || lorry.length > 0 ? 'pointer' : '';
      const id = idOf(store ? [store] : undefined);
      this.#events.onPoint(id === null ? null : { id, x: event.point.x, y: event.point.y });
    });
    map.on('mouseout', () => {
      this.#events.onPoint(null);
    });
  }
}
