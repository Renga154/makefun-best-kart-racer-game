import { clamp } from './config.js';

// Coral Cove runs counterclockwise. Resample the Catmull-Rom spline at even
// distances so an unwrapped waypoint index also measures distance raced.
const knots = [
  [1530, 2260], [2300, 2260], [2860, 2090], [3130, 1570],
  [3020, 1120], [2540, 910], [2280, 340], [1740, 195],
  [1390, 430], [1220, 970], [880, 1080], [405, 870],
  [50, 1050], [0, 1570], [320, 2100], [840, 2260],
];
const fine = [];
let arc = 0;
for (let i = 0; i <= knots.length * 80; i++) {
  const u = i / 80, k = Math.floor(u), t = u - k;
  const [x, y] = [0, 1].map(j => {
    const [a, b, c, d] = [-1, 0, 1, 2].map(o => knots[(k + o + knots.length) % knots.length][j]);
    return b + .5 * t * ((c - a) + t * ((2*a - 5*b + 4*c - d) + t * (3*b - 3*c + d - a)));
  });
  const prev = fine.at(-1);
  if (prev) arc += Math.hypot(x - prev.x, y - prev.y);
  fine.push({x, y, arc});
}
export const COUNT = Math.round(arc / 18);
export const UNIT = arc / COUNT;
export const points = [];
for (let i = 0, j = 1; i < COUNT; i++) {
  const s = i * UNIT;
  while (fine[j].arc < s) j++;
  const a = fine[j - 1], b = fine[j], t = (s - a.arc) / (b.arc - a.arc);
  points.push({x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t});
}
export const wrap = p => (p % COUNT + COUNT) % COUNT;
for (let i = 0; i < COUNT; i++) {
  const a = points[wrap(i - 1)], b = points[wrap(i + 1)];
  points[i].angle = Math.atan2(b.y - a.y, b.x - a.x);
}
export function at(p, lane = 0) {
  const k = Math.floor(p), t = p - k;
  const a = points[wrap(k)], b = points[wrap(k + 1)];
  const angle = Math.atan2(Math.sin(a.angle) * (1-t) + Math.sin(b.angle) * t,
    Math.cos(a.angle) * (1-t) + Math.cos(b.angle) * t);
  return {x: a.x + (b.x-a.x)*t - lane*Math.sin(angle),
    y: a.y + (b.y-a.y)*t + lane*Math.cos(angle), angle};
}

// Searching only adjacent segments prevents shortcuts between nearby bends.
export function project(kart) {
  let min = Infinity, p = kart.progress;
  const base = Math.floor(p);
  for (let i = base - 5; i <= base + 5; i++) {
    const a = points[wrap(i)], b = points[wrap(i+1)];
    const dx = b.x-a.x, dy = b.y-a.y;
    const t = clamp(((kart.x-a.x)*dx + (kart.y-a.y)*dy) / (dx*dx + dy*dy), 0, 1);
    const d = (kart.x-a.x-dx*t)**2 + (kart.y-a.y-dy*t)**2;
    if (d < min) { min = d; p = i+t; }
  }
  const a = at(p);
  kart.progress = p;
  kart.lane = (kart.y-a.y)*Math.cos(a.angle) - (kart.x-a.x)*Math.sin(a.angle);
  kart.tangent = a.angle;
}
