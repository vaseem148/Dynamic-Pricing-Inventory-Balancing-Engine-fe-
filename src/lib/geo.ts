/** Lines between places on a map. Pure functions, no map library: tested without a browser. */

export type Place = { latitude: number; longitude: number };
/** Longitude first, as GeoJSON wants it. */
export type LngLat = [number, number];

const RADIANS = Math.PI / 180;

/** A curved line from one place to the other. It bends to the right of the way there, so that two lorries that go back
 *  and forth between the same two stores never lie on each other. */
export function arc(from: Place, to: Place, bend = 0.2, steps = 40): LngLat[] {
  // A degree of longitude is shorter than one of latitude: without this the curve would lean.
  const squeeze = Math.cos(((from.latitude + to.latitude) / 2) * RADIANS);
  const east = (to.longitude - from.longitude) * squeeze;
  const north = to.latitude - from.latitude;
  const middle = {
    longitude: (from.longitude + to.longitude) / 2 + (north * bend) / squeeze,
    latitude: (from.latitude + to.latitude) / 2 - east * bend,
  };
  return Array.from({ length: steps + 1 }, (_, at) => {
    const t = at / steps;
    const a = (1 - t) * (1 - t);
    const b = 2 * t * (1 - t);
    const c = t * t;
    return [
      a * from.longitude + b * middle.longitude + c * to.longitude,
      a * from.latitude + b * middle.latitude + c * to.latitude,
    ] satisfies LngLat;
  });
}

/** The point at a share of the way (0 to 1) along a line. The points of `arc` lie close enough together to go straight
 *  from one to the next. */
export function along(line: readonly LngLat[], share: number): LngLat {
  const last = line.length - 1;
  const at = Math.min(Math.max(share, 0), 1) * last;
  const before = line[Math.min(Math.floor(at), last)] ?? [0, 0];
  const after = line[Math.min(Math.floor(at) + 1, last)] ?? before;
  const rest = at - Math.floor(at);
  return [before[0] + (after[0] - before[0]) * rest, before[1] + (after[1] - before[1]) * rest];
}

/** South-west and north-east corner of everything. */
export function boundsOf(points: readonly LngLat[]): [LngLat, LngLat] {
  const lng = points.map(([value]) => value);
  const lat = points.map(([, value]) => value);
  return [
    [Math.min(...lng), Math.min(...lat)],
    [Math.max(...lng), Math.max(...lat)],
  ];
}
