import { BOUNDS } from "./route.js";

const R = 6371000;
const rad = (d) => (d * Math.PI) / 180;

/** Distance in metres between two [lat, lon] points. */
export function distance([la1, lo1], [la2, lo2]) {
  const x = rad(lo2 - lo1) * Math.cos(rad((la1 + la2) / 2));
  return Math.hypot(x, rad(la2 - la1)) * R;
}

/** [lat, lon] -> position on the map picture, 0-1 in both directions. */
export const project = ([lat, lon], b = BOUNDS) => ({
  x: (lon - b.west) / (b.east - b.west),
  y: (b.north - lat) / (b.north - b.south),
});

export const unproject = ({ x, y }, b = BOUNDS) => [
  b.north - y * (b.north - b.south),
  b.west + x * (b.east - b.west),
];

export const onMap = (point) => {
  const { x, y } = project(point);
  return x >= 0 && x <= 1 && y >= 0 && y <= 1;
};

/** Within `radius` metres of the stop, with a GPS fix good enough to trust. */
export function hasArrived(fix, target, radius) {
  if (!fix || !(fix.accuracy <= 60)) return false;
  return distance(fix.at, target) <= radius;
}

/** Add a fix to the trail unless it is jitter, a jump, or too imprecise. */
export function shouldRecord(last, fix) {
  if (!(fix.accuracy <= 40)) return false;
  if (!last) return true;
  const seconds = (fix.time - last.time) / 1000;
  const metres = distance(last.at, fix.at);
  return seconds > 0 && metres >= Math.max(4, fix.accuracy / 3) && (metres / seconds <= 6 || seconds > 60);
}
