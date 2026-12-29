// Paints assets/map.webp and the app icons. Only needed when the artwork has to change;
// the app itself has no build step.
//
//   node tools/build-map.mjs                 map + icons
//   node tools/build-map.mjs map|icons       only one of them
//   node tools/build-map.mjs extract a.json  rebuild tools/osm-area.json from an Overpass export
//
// Needs `sharp` and `playwright-core` plus an installed Chrome. If they are not installed in this
// project, point MAP_TOOLS at a folder that has them in node_modules. CHROME overrides the browser
// path, MAP_OUT the output folder.
//
// Map data (c) OpenStreetMap contributors, ODbL. The forest clearing and a few tree groups are not
// in OpenStreetMap; their approximate positions are listed by hand in EXTRA below.
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { BOUNDS } from "../js/route.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.dirname(here);
const out = process.env.MAP_OUT || path.join(root, "assets");
const need = createRequire(process.env.MAP_TOOLS ? path.join(process.env.MAP_TOOLS, "x.js") : import.meta.url);
const CHROME = process.env.CHROME || "C:/Program Files/Google/Chrome/Application/chrome.exe";

// ---------- geometry ----------
const W = 1800;
const mPerLon = 111320 * Math.cos((56.1716 * Math.PI) / 180);
const H = Math.round((W * (BOUNDS.north - BOUNDS.south) * 111320) / ((BOUNDS.east - BOUNDS.west) * mPerLon));
const px = ([lat, lon]) => [
  ((lon - BOUNDS.west) / (BOUNDS.east - BOUNDS.west)) * W,
  ((BOUNDS.north - lat) / (BOUNDS.north - BOUNDS.south)) * H,
];

// Hand-placed additions that are not in OpenStreetMap, all as [latitude, longitude].
const EXTRA = {
  // the open strip through the forest that posts 3-5 lie in
  glade: [
    [56.172179, 9.363972], [56.171907, 9.364111], [56.171598, 9.364222], [56.171320, 9.364344], [56.170964, 9.364556],
    [56.170716, 9.364678], [56.170454, 9.364444], [56.170188, 9.364144], [56.169881, 9.363722], [56.169520, 9.363389],
    [56.169155, 9.363122], [56.168876, 9.362856], [56.168746, 9.362822], [56.168722, 9.363267], [56.168830, 9.363528],
    [56.168969, 9.363806], [56.169186, 9.363822], [56.169294, 9.364000], [56.169572, 9.364256], [56.169860, 9.364528],
    [56.170113, 9.364861], [56.170469, 9.365250], [56.170686, 9.365422], [56.170871, 9.365411], [56.171242, 9.365244],
    [56.171582, 9.365033], [56.171845, 9.364822], [56.171985, 9.364500],
  ],
  // felled corner in the south-east
  felled: [
    [56.169860, 9.368300], [56.170021, 9.368722], [56.169186, 9.368722], [56.168644, 9.368444], [56.168629, 9.367833],
    [56.168861, 9.367789], [56.169223, 9.368067],
  ],
  // walkable wheel tracks: along the east edge, across at the bend, along the west edge
  tracks: [
    // post 3 to post 4
    [
      [56.171882, 9.364670], [56.171703, 9.364778], [56.171431, 9.364930], [56.171221, 9.365061], [56.171041, 9.365160],
      [56.170887, 9.365239], [56.170751, 9.365300],
    ],
    // post 4 across the glade, to post 5 and on to the forest track
    [
      [56.170751, 9.365300], [56.170732, 9.365056], [56.170721, 9.364810], [56.170472, 9.364556], [56.170211, 9.364290],
      [56.170030, 9.364072], [56.169851, 9.363850], [56.169634, 9.363678], [56.169432, 9.363530], [56.169392, 9.363530],
    ],
  ],
  // fainter tracks, really there but not part of the walk
  faint: [
    [
      [56.172173, 9.364033], [56.171907, 9.364178], [56.171598, 9.364289], [56.171320, 9.364422], [56.170964, 9.364633],
      [56.170721, 9.364810],
    ],
    [
      [56.169392, 9.363530], [56.169155, 9.363256], [56.168845, 9.362944],
    ],
    [
      [56.170751, 9.365300], [56.170639, 9.365311], [56.170466, 9.365144], [56.170113, 9.364767], [56.169851, 9.364433],
    ],
  ],
  // small tree groups: r = scatter in pixels, n = number of trees
  groves: [
    { r: 13, n: 20, line: [[56.172124, 9.365056], [56.172247, 9.365144], [56.172303, 9.365344], [56.172247, 9.365667], [56.172124, 9.365967]] },
    { r: 9, n: 5, line: [[56.172025, 9.364889], [56.171988, 9.365078]] },
    { r: 5, n: 2, line: [[56.171870, 9.365656], [56.171882, 9.365700]] },
    { r: 9, n: 8, line: [[56.173222, 9.360694], [56.173515, 9.360567], [56.173763, 9.360733]] },
    { r: 10, n: 9, line: [[56.171536, 9.360694], [56.171443, 9.361111]] },
    { r: 16, n: 12, line: [[56.170887, 9.360083], [56.171010, 9.360333]] },
    { r: 14, n: 10, line: [[56.171839, 9.360806], [56.171753, 9.361306]] },
  ],
  // the jetty: from the shore out over the ice; the cross-piece is drawn at its end
  jetty: [[56.17478, 9.36478], [56.17492, 9.3649]],
  // gravel turning area where the road ends
  turning: [[56.174511, 9.364561], [56.174480, 9.364711], [56.174412, 9.364744], [56.174363, 9.364644], [56.174381, 9.364522], [56.174385, 9.364450]],
  streetName: [56.170642, 9.360917],
  lakeName: [56.174549, 9.366778],
};
// ---------- data extract ----------
const DATA = path.join(here, "osm-area.json");

function extract(file) {
  const m = 0.0009;
  const box = { s: BOUNDS.south - m, n: BOUNDS.north + m, w: BOUNDS.west - m * 1.8, e: BOUNDS.east + m * 1.8 };
  const src = JSON.parse(fs.readFileSync(file, "utf8"));
  const ll = (g) => g.map((p) => [p.lat, p.lon]);
  const r6 = (g) => g.map((p) => [+p[0].toFixed(6), +p[1].toFixed(6)]);
  const inside = ([a, o]) => a > box.s && a < box.n && o > box.w && o < box.e;
  const clip = (ring) => {
    const sides = [
      [0, box.s, 1], [0, box.n, -1], [1, box.w, 1], [1, box.e, -1],
    ];
    for (const [i, v, sign] of sides) {
      const res = [];
      ring.forEach((b, k) => {
        const a = ring[(k + ring.length - 1) % ring.length];
        const ia = (a[i] - v) * sign >= 0, ib = (b[i] - v) * sign >= 0;
        if (ia !== ib) {
          const t = (v - a[i]) / (b[i] - a[i]);
          res.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]);
        }
        if (ib) res.push(b);
      });
      ring = res;
      if (!ring.length) return null;
    }
    return r6(ring);
  };
  const rings = (e) => {
    if (e.geometry) return [ll(e.geometry)];
    const same = (a, b) => Math.abs(a[0] - b[0]) < 1e-7 && Math.abs(a[1] - b[1]) < 1e-7;
    const parts = e.members.filter((x) => x.geometry).map((x) => ll(x.geometry));
    const done = [];
    while (parts.length) {
      let cur = parts.pop();
      for (let hit = true; hit && !same(cur[0], cur.at(-1)); ) {
        hit = false;
        for (let i = 0; i < parts.length; i++) {
          let p = parts[i];
          if (same(p.at(-1), cur.at(-1))) p = [...p].reverse();
          if (!same(p[0], cur.at(-1))) continue;
          cur = cur.concat(p.slice(1));
          parts.splice(i, 1);
          hit = true;
          break;
        }
      }
      done.push(cur);
    }
    return done;
  };
  const areas = [], lines = [];
  for (const e of src.elements) {
    if (!e.geometry && !e.members) continue;
    const t = e.tags || {};
    const area = t.building ? "building"
      : t.natural === "water" ? "water"
      : { forest: "forest", residential: "residential", farmland: "farmland", meadow: "meadow" }[t.landuse]
      || (t.natural === "scrub" ? "scrub" : null);
    if (area) {
      const rs = rings(e).map(clip).filter((r) => r && r.length > 3);
      if (rs.length) areas.push({ kind: area, ...(t.leaf_type && { leaf: t.leaf_type }), rings: rs });
      continue;
    }
    const line = t.highway || (t.railway === "rail" ? "rail" : t.barrier === "hedge" ? "hedge" : t.natural === "tree_row" ? "tree_row" : t.man_made === "pier" ? "pier" : null);
    if (!line || !e.geometry) continue;
    // keep the stretch from one point before entering the box to one point after leaving it
    const g = ll(e.geometry);
    const keep = g.map((p, i) => inside(p) || (g[i - 1] && inside(g[i - 1])) || (g[i + 1] && inside(g[i + 1])));
    const a = keep.indexOf(true), b = keep.lastIndexOf(true);
    if (a < 0) continue;
    lines.push({ kind: line, ...(t.surface && { surface: t.surface }), pts: r6(g.slice(a, b + 1)) });
  }
  const res = {
    source: "OpenStreetMap contributors, ODbL 1.0, https://www.openstreetmap.org/copyright",
    timestamp: src.osm3s?.timestamp_osm_base, areas, lines,
  };
  const j = (o) => JSON.stringify(o);
  fs.writeFileSync(DATA, `{"source":${j(res.source)},"timestamp":${j(res.timestamp)},\n"areas":[\n${areas.map(j).join(",\n")}\n],\n"lines":[\n${lines.map(j).join(",\n")}\n]}\n`);
  console.log(`osm-area.json: ${areas.length} areas, ${lines.length} lines`);
}

// ---------- the painting; this function runs inside Chrome ----------
async function paint({ W, H, SS, areas, lines, extra }) {
  let seed = 20261231;
  const rnd = () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const R = (a, b) => a + (b - a) * rnd();
  const pick = (a) => a[(rnd() * a.length) | 0];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  const mixA = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const mix = (a, b, t) => `rgb(${mixA(hex(a), hex(b), t).map(Math.round)})`;
  const sheet = (w, h, s = 1) => {
    const c = document.createElement("canvas");
    c.width = Math.ceil(w * s);
    c.height = Math.ceil(h * s);
    const x = c.getContext("2d", { willReadFrequently: s === 1 });
    x.scale(s, s);
    x.lineCap = x.lineJoin = "round";
    return [c, x];
  };
  // smooth value noise
  const lat = new Float32Array(65536).map(() => rnd());
  const vn = (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y), f = x - xi, g = y - yi;
    const u = f * f * (3 - 2 * f), v = g * g * (3 - 2 * g);
    const at = (a, b) => lat[((a & 255) + (b & 255) * 256) & 65535];
    return (at(xi, yi) * (1 - u) + at(xi + 1, yi) * u) * (1 - v) + (at(xi, yi + 1) * (1 - u) + at(xi + 1, yi + 1) * u) * v;
  };
  const fbm = (x, y) => vn(x, y) * 0.55 + vn(x * 2.1 + 9, y * 2.1) * 0.3 + vn(x * 4.3, y * 4.3 + 5) * 0.15;

  const [canvas, c] = sheet(W, H, SS);
  const trace = (x, pts, close) => {
    pts.forEach((p, i) => (i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])));
    if (close) x.closePath();
  };
  const smooth = (x, pts) => {
    x.moveTo(...pts[0]);
    for (let i = 1; i < pts.length - 1; i++) {
      const [a, b, d] = [pts[i - 1], pts[i], pts[i + 1]];
      const la = Math.hypot(b[0] - a[0], b[1] - a[1]), ld = Math.hypot(d[0] - b[0], d[1] - b[1]);
      const r = Math.min(9, la * 0.45, ld * 0.45); // rounds the corner, never leaves the line by more than ~2 px
      x.lineTo(b[0] + ((a[0] - b[0]) * r) / la, b[1] + ((a[1] - b[1]) * r) / la);
      x.quadraticCurveTo(b[0], b[1], b[0] + ((d[0] - b[0]) * r) / ld, b[1] + ((d[1] - b[1]) * r) / ld);
    }
    x.lineTo(...pts.at(-1));
  };
  // walk along a line, one stop per `step` px
  const walk = (pts, step, fn, start = step / 2) => {
    let next = start, run = 0, n = 0;
    for (let i = 1; i < pts.length; i++) {
      const [a, b] = [pts[i - 1], pts[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (!l) continue;
      while (next <= run + l) {
        const t = (next - run) / l;
        fn(a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / l, (b[1] - a[1]) / l, n++);
        next += step;
      }
      run += l;
    }
  };
  const of = (k) => areas.filter((a) => a.kind === k);
  const shape = (x, a) => {
    x.beginPath();
    a.rings.forEach((r) => trace(x, r, true));
  };
  // the shoreline is mapped with long straight strokes: round it and let it waver by a metre or so
  for (const l of of("water")) l.rings = l.rings.map((ring) => {
    for (let k = 0; k < 3; k++) ring = ring.flatMap((p, i) => {
      const q = ring[(i + 1) % ring.length];
      return [[p[0] * 0.8 + q[0] * 0.2, p[1] * 0.8 + q[1] * 0.2], [p[0] * 0.2 + q[0] * 0.8, p[1] * 0.2 + q[1] * 0.8]];
    });
    const res = [];
    walk([...ring, ring[0]], 7, (x, y, dx, dy) => {
      const d = (fbm(x / 38, y / 38) - 0.5) * 22;
      // the mapped shore cuts across the middle of the jetty; it really starts at the water's edge
      const [jx, jy] = extra.jetty[0], pull = 15 * Math.exp(-(((x - jx) / 75) ** 2) - ((y - jy) / 60) ** 2);
      res.push([x - dy * d, y + dx * d + pull]);
    });
    return res;
  });
  const mask = (draw) => {
    const [k, x] = sheet(W, H);
    draw(x);
    const d = x.getImageData(0, 0, W, H).data;
    return (px, py) => {
      px |= 0; py |= 0;
      return px >= 0 && py >= 0 && px < W && py < H && d[(py * W + px) * 4 + 3] > 100;
    };
  };

  // ---- roads, sorted into looks ----
  const wide = { residential: 26, service: 11, track: 14, path: 9, footway: 9 };
  const roads = lines.filter((l) => wide[l.kind] && !(l.kind === "footway" && l.surface === "wood")).map((l) => ({ ...l, w: wide[l.kind], town: l.kind === "residential" || l.kind === "service" }));
  extra.tracks.forEach((pts) => roads.push({ kind: "track", pts, w: 13, town: false, twin: true }));
  roads.filter((r) => r.kind === "track").forEach((r) => (r.twin = true));
  const faint = extra.faint.map((pts) => ({ pts, w: 6 }));

  // ---- houses, each with a short cleared driveway to the nearest road ----
  const near = (p, a, b) => {
    const dx = b[0] - a[0], dy = b[1] - a[1], t = clamp(((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / (dx * dx + dy * dy || 1));
    const q = [a[0] + dx * t, a[1] + dy * t];
    return [Math.hypot(p[0] - q[0], p[1] - q[1]), q];
  };
  const houses = of("building").map((b) => {
    const r = b.rings[0];
    let ar = 0;
    r.forEach((p, i) => { const q = r[(i + 1) % r.length]; ar += p[0] * q[1] - q[0] * p[1]; });
    ar = Math.abs(ar / 2);
    const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]);
    return { r, ar, x0: Math.min(...xs), x1: Math.max(...xs), y0: Math.min(...ys), y1: Math.max(...ys), wall: ar > 480 ? 11 : ar > 150 ? 8 : 6 };
  }).filter((h) => h.x1 > -20 && h.x0 < W + 20 && h.y1 > -20 && h.y0 < H + 30);
  const drives = [];
  for (const h of houses) {
    if (h.ar < 150) continue;
    let best = [1e9];
    for (const rd of roads) if (rd.town) for (let i = 1; i < rd.pts.length; i++) for (const p of h.r) {
      const [d, q] = near(p, rd.pts[i - 1], rd.pts[i]);
      if (d < best[0]) best = [d, q, p];
    }
    if (best[0] < 75) {
      const cx = (h.x0 + h.x1) / 2, cy = (h.y0 + h.y1) / 2, [, q, p] = best;
      drives.push([q, [p[0] + (cx - p[0]) * 0.25, p[1] + (cy - p[1]) * 0.25]]);
    }
  }

  // ---- masks ----
  const inForest = mask((x) => of("forest").forEach((a) => { shape(x, a); x.fill("evenodd"); }));
  const inBroad = mask((x) => of("forest").filter((a) => a.leaf).forEach((a) => { shape(x, a); x.fill("evenodd"); }));
  const inScrub = mask((x) => of("scrub").forEach((a) => { shape(x, a); x.fill("evenodd"); }));
  const inTown = mask((x) => of("residential").forEach((a) => { shape(x, a); x.fill("evenodd"); }));
  const inLake = mask((x) => of("water").forEach((a) => { shape(x, a); x.fill("evenodd"); }));
  const inGlade = mask((x) => [extra.glade, extra.felled].forEach((g) => { x.beginPath(); trace(x, g, true); x.fill(); }));
  const keepOut = mask((x) => {
    for (const r of roads) { x.lineWidth = r.w + 9; x.beginPath(); trace(x, r.pts); x.stroke(); }
    for (const r of faint) { x.lineWidth = r.w + 4; x.beginPath(); trace(x, r.pts); x.stroke(); }
    x.lineWidth = 13;
    drives.forEach((d) => { x.beginPath(); trace(x, d); x.stroke(); });
    x.lineWidth = 34;
    lines.filter((l) => l.kind === "rail").forEach((l) => { x.beginPath(); trace(x, l.pts); x.stroke(); });
    x.beginPath(); trace(x, extra.jetty); x.stroke();
    x.beginPath(); trace(x, extra.turning, true); x.fill();
    x.lineWidth = 3;
    for (const h of houses) for (const up of [0, 8, 16]) {
      x.beginPath(); trace(x, h.r.map((p) => [p[0], p[1] - up]), true); x.fill(); x.stroke();
    }
  });
  const keepOpen = mask((x) => { x.beginPath(); trace(x, extra.glade, true); x.fill(); });

  // ---- 1. snow ----
  {
    const q = 4, [k, x] = sheet(W / q, H / q), im = x.createImageData(k.width, k.height);
    const lo = hex("#2f4187"), md = hex("#465ca8"), hi = hex("#7489d0");
    for (let j = 0; j < k.height; j++) for (let i = 0; i < k.width; i++) {
      const X = i * q, Y = j * q;
      // stretched along the wind so it reads as drifts
      const n = fbm((X * 0.86 + Y * 0.5) / 330, (Y * 0.86 - X * 0.5) / 120 + 20);
      const col = n < 0.5 ? mixA(lo, md, clamp((n - 0.24) / 0.26)) : mixA(md, hi, clamp((n - 0.5) / 0.3));
      const o = (j * k.width + i) * 4;
      im.data.set([col[0], col[1], col[2], 255], o);
    }
    x.putImageData(im, 0, 0);
    c.imageSmoothingQuality = "high";
    c.drawImage(k, 0, 0, W, H);
  }
  const drift = (n, test, col, len, alpha) => {
    for (let i = 0; i < n; i++) {
      const x = R(0, W), y = R(0, H), l = R(len * 0.4, len), a = R(0.35, 0.6);
      if (!test(x, y)) continue;
      const dx = Math.cos(a) * l, dy = Math.sin(a) * l;
      c.globalAlpha = alpha * R(0.4, 1);
      c.fillStyle = col;
      c.beginPath();
      c.moveTo(x - dx / 2, y - dy / 2);
      c.quadraticCurveTo(x + dy * 0.16, y - dx * 0.16, x + dx / 2, y + dy / 2);
      c.quadraticCurveTo(x + dy * 0.05, y - dx * 0.05, x - dx / 2, y - dy / 2);
      c.fill();
    }
    c.globalAlpha = 1;
  };

  // ---- 2. fields, town ground, forest floor ----
  for (const f of of("farmland")) {
    c.save();
    shape(c, f);
    c.clip();
    c.fillStyle = "rgba(142,164,232,.17)";
    c.fillRect(0, 0, W, H);
    // furrows follow the longest side of the field
    const r = f.rings[0];
    let best = [0, 0];
    r.forEach((p, i) => {
      const q = r[(i + 1) % r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const m = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
      if (Math.abs(q[1] - p[1]) > Math.abs(q[0] - p[0]) && l > best[0] && m[0] > -60 && m[0] < W + 60 && m[1] < H + 40) best = [l, Math.atan2(q[1] - p[1], q[0] - p[0])];
    });
    const [cx, cy] = [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
    c.translate(cx, cy);
    c.rotate(best[1]);
    for (let y = -1100; y < 1100; y += 14) {
      const wob = R(0, 9);
      for (const [dy, col, w] of [[0, "rgba(28,40,98,.34)", 2.4], [2.8, "rgba(198,214,255,.24)", 1.9]]) {
        c.strokeStyle = col;
        c.lineWidth = w;
        c.beginPath();
        for (let x = -1100; x <= 1100; x += 44) c.lineTo(x, y + dy + Math.sin(x / 130 + wob) * 1.1 + Math.sin(x / 41 + wob * 3) * 0.6);
        c.stroke();
      }
    }
    c.restore();
    shape(c, f);
    c.strokeStyle = "rgba(210,222,255,.28)";
    c.lineWidth = 3;
    c.stroke();
  }
  for (const t of of("residential")) { shape(c, t); c.fillStyle = "rgba(120,110,190,.20)"; c.fill("evenodd"); }
  for (const f of of("forest")) {
    shape(c, f);
    c.save();
    c.filter = `blur(${5 * SS}px)`;
    c.fillStyle = "rgba(15,24,70,.82)";
    c.fill("evenodd");
    c.restore();
  }
  // glades: open, moonlit snow
  for (const [g, a] of [[extra.glade, 1], [extra.felled, 0.8]]) {
    c.save();
    c.globalAlpha = a;
    c.filter = `blur(${6 * SS}px)`;
    c.beginPath();
    trace(c, g, true);
    c.fillStyle = "#6379c4";
    c.fill();
    c.restore();
    c.save();
    c.beginPath();
    trace(c, g, true);
    c.clip();
    // soft moonlit hollows and humps
    {
      const q = 5, [k, x] = sheet(W / q, H / q), im = x.createImageData(k.width, k.height);
      for (let j = 0; j < k.height; j++) for (let i = 0; i < k.width; i++) {
        const X = i * q, Y = j * q, n = fbm((X * 0.8 + Y * 0.6) / 95, (Y * 0.8 - X * 0.6) / 40) - 0.5;
        im.data.set([...(n > 0 ? [190, 207, 253] : [44, 62, 136]), clamp(Math.abs(n) * 4.2) * 190], (j * k.width + i) * 4);
      }
      x.putImageData(im, 0, 0);
      c.drawImage(k, 0, 0, W, H);
    }
    for (let i = 0; i < 700; i++) {
      const [gx, gy] = pick(g), x = gx + R(-110, 110), y = gy + R(-90, 90);
      if (!inGlade(x, y)) continue;
      c.globalAlpha = R(0.1, 0.32);
      c.fillStyle = rnd() < 0.6 ? "#a9bcf2" : "#42569f";
      c.beginPath();
      c.ellipse(x, y, R(8, 24), R(1, 2.6), R(0.3, 0.6), 0, 7);
      c.fill();
    }
    c.restore();
  }
  drift(2300, (x, y) => !inForest(x, y) && !inTown(x, y), "#b9c9fa", 80, 0.2);
  drift(900, (x, y) => !inForest(x, y) && !inTown(x, y), "#26357a", 70, 0.2);
  // dry grass poking up through the snow on the meadows
  for (let i = 0; i < 1500; i++) {
    const x = R(0, W), y = R(0, H);
    if (inForest(x, y) || inTown(x, y) || inLake(x, y) || keepOut(x, y) || fbm(x / 90, y / 90) < 0.52) continue;
    c.strokeStyle = pick(["rgba(30,42,100,.6)", "rgba(222,206,190,.4)", "rgba(200,214,255,.55)"]);
    c.lineWidth = 0.9;
    c.beginPath();
    for (let b = -1; b <= 1; b++) { c.moveTo(x + b, y); c.quadraticCurveTo(x + b * 1.6, y - 4, x + b * 3.2, y - R(5, 8)); }
    c.stroke();
  }

  // ---- 3. the frozen lake ----
  for (const l of of("water")) {
    shape(c, l);
    c.save();
    c.shadowColor = "rgba(8,14,52,.9)";
    c.shadowBlur = 16 * SS;
    const g = c.createLinearGradient(W, 0, 1100, 520);
    g.addColorStop(0, "#12205f");
    g.addColorStop(0.55, "#1b3a86");
    g.addColorStop(1, "#2c5aa8");
    c.fillStyle = g;
    c.fill("evenodd");
    c.restore();
    c.save();
    shape(c, l);
    c.clip("evenodd");
    // pale ice along the shore
    for (const [w, a] of [[70, 0.1], [40, 0.14], [17, 0.3]]) {
      c.strokeStyle = `rgba(178,216,255,${a})`;
      c.lineWidth = w;
      shape(c, l);
      c.stroke();
    }
    // wind-swept snow on the ice
    for (let i = 0; i < 420; i++) {
      const x = R(600, W), y = R(0, H / 2), w = R(20, 110);
      c.fillStyle = `rgba(188,214,255,${R(0.04, 0.14)})`;
      c.beginPath();
      c.ellipse(x, y, w, w * R(0.05, 0.12), R(0.25, 0.5), 0, 7);
      c.fill();
    }
    // cracks
    const crack = (x, y, a, n) => {
      c.beginPath();
      c.moveTo(x, y);
      for (let i = 0; i < n; i++) {
        a += R(-0.28, 0.28);
        const l2 = R(16, 46);
        x += Math.cos(a) * l2;
        y += Math.sin(a) * l2;
        c.lineTo(x, y);
        if (rnd() < 0.2 && n > 4) { c.stroke(); crack(x, y, a + pick([-0.9, 0.9]), 3); c.beginPath(); c.moveTo(x, y); }
      }
      c.stroke();
    };
    c.lineWidth = 1.2;
    c.strokeStyle = "rgba(200,226,255,.30)";
    for (const [x, y, a] of [[640, 60, 0.35], [900, 190, -0.5], [1010, 30, 1.1], [1230, 210, -0.35], [1290, 40, 0.9], [1500, 480, -0.7], [1690, 560, 0.4], [1660, 300, 0.2], [1390, 330, 2.6]]) crack(x, y, a, 6);
    c.restore();
    // snowy rim
    shape(c, l);
    c.strokeStyle = "rgba(225,235,255,.85)";
    c.lineWidth = 3.4;
    c.stroke();
    // reeds
    for (const r of l.rings) walk(r, 5, (x, y, dx, dy) => {
      if (x < -20 || x > W + 20 || y < -20 || y > H || fbm(x / 60, y / 60) < 0.45) return;
      const px2 = x + R(-9, 9), py = y + R(-5, 12);
      c.strokeStyle = pick(["#d8c3a4", "#9a93b8", "#e9e4f2", "#5d5a8e"]);
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(px2, py);
      c.quadraticCurveTo(px2 + 1, py - 7, px2 + R(-3, 4), py - R(9, 17));
      c.stroke();
    });
  }

  // ---- 4. railway ----
  for (const r of lines.filter((l) => l.kind === "rail")) {
    const st = (w, col, dy = 0) => {
      c.beginPath();
      trace(c, r.pts.map((p) => [p[0], p[1] + dy]));
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
    };
    st(38, "rgba(190,206,255,.35)");
    st(31, "#1c2766", 2);
    st(27, "#5a608f");
    walk(r.pts, 9.5, (x, y, dx, dy) => {
      c.save();
      c.translate(x, y);
      c.rotate(Math.atan2(dy, dx));
      c.fillStyle = "#2a2348";
      c.fillRect(-2.3, -11, 4.6, 22);
      c.fillStyle = "rgba(225,234,255,.75)";
      c.fillRect(-2.3, -11, 1.5, 22);
      c.restore();
    });
    const off = (d, w, col) => {
      c.beginPath();
      walk(r.pts, 8, (x, y, dx, dy, n) => c[n ? "lineTo" : "moveTo"](x - dy * d, y + dx * d));
      c.lineCap = "butt";
      c.lineWidth = w;
      c.strokeStyle = col;
      c.stroke();
      c.lineCap = "round";
    };
    for (const d of [-6.2, 6.2]) { off(d + 1, 3.8, "#141b4c"); off(d, 2.5, "#e8efff"); }
  }

  // ---- 5. roads and paths ----
  const strokeAll = (list, dw, col, dy = 0) => {
    c.strokeStyle = col;
    for (const r of list) {
      c.lineWidth = r.w + dw;
      c.beginPath();
      smooth(c, r.pts.map((p) => [p[0], p[1] + dy]));
      c.stroke();
    }
  };
  const drv = drives.map((pts) => ({ pts, w: 8 }));
  const town = roads.filter((r) => r.town), trails = roads.filter((r) => !r.town);
  c.save();
  c.filter = `blur(${11 * SS}px)`;
  strokeAll(town, 26, "rgba(255,170,80,.42)");
  strokeAll(trails, 16, "rgba(255,196,120,.30)");
  c.restore();
  // secondary tracks: a dotted line of footprints
  for (const f of faint) walk(f.pts, 8.5, (x, y, dx, dy, n) => {
    const d = n % 2 ? 2.4 : -2.4;
    for (const [o, col] of [[1, "rgba(20,28,80,.75)"], [0, "rgba(233,226,240,.9)"]]) {
      c.fillStyle = col;
      c.beginPath(); c.ellipse(x - dy * d, y + dx * d + o, 3.4, 1.9, Math.atan2(dy, dx), 0, 7); c.fill();
    }
  });
  strokeAll(drv, 4, "rgba(26,32,86,.75)");
  // ploughed-up snow along both edges
  for (const r of [...town, ...trails]) walk(r.pts, 7, (x, y, dx, dy) => {
    for (const side of [-1, 1]) {
      if (rnd() < 0.25) continue;
      const d = side * (r.w / 2 + R(2.5, 5));
      c.fillStyle = `rgba(226,234,255,${R(0.3, 0.75)})`;
      c.beginPath();
      c.ellipse(x - dy * d, y + dx * d, R(3, 7), R(1.6, 2.8), Math.atan2(dy, dx) + R(-0.2, 0.2), 0, 7);
      c.fill();
    }
  });
  strokeAll([...town, ...trails], 4, "#27306f", 0.6);
  c.beginPath(); trace(c, extra.turning, true);
  c.lineWidth = 16; c.strokeStyle = "#27306f"; c.stroke();
  strokeAll(drv, 0, "#b9a3a6");
  strokeAll(town, 0, "#dcb98f");
  strokeAll(town, -7, "#ecd0a5");
  strokeAll(trails, 0, "#ffe7b4");
  c.beginPath(); trace(c, extra.turning, true);
  c.fillStyle = c.strokeStyle = "#ffe7b4"; c.lineWidth = 12; c.fill(); c.stroke();
  // wheel ruts, only visible when zoomed in
  for (const r of trails.filter((t) => t.twin)) {
    for (const d of [-2.9, 2.9]) {
      c.beginPath();
      walk(r.pts, 6, (x, y, dx, dy, n) => c[n ? "lineTo" : "moveTo"](x - dy * d, y + dx * d), 1);
      c.strokeStyle = "rgba(186,134,90,.5)";
      c.lineWidth = 1.7;
      c.stroke();
    }
  }
  for (const r of roads.filter((t) => !t.twin)) walk(r.pts, 7, (x, y, dx, dy) => {
    const d = R(-0.36, 0.36) * r.w;
    c.fillStyle = pick(["rgba(255,250,232,.6)", "rgba(150,104,80,.38)"]);
    c.beginPath();
    c.ellipse(x - dy * d, y + dx * d, R(1, 2.6), R(0.6, 1.1), Math.atan2(dy, dx), 0, 7);
    c.fill();
  });
  // wooden boardwalk and jetty
  for (const r of roads.filter((t) => t.surface === "wood")) {
    walk(r.pts, 4.5, (x, y, dx, dy) => {
      c.strokeStyle = "rgba(110,72,60,.8)";
      c.lineWidth = 1.2;
      c.beginPath();
      c.moveTo(x - dy * 4.5, y + dx * 4.5);
      c.lineTo(x + dy * 4.5, y - dx * 4.5);
      c.stroke();
    });
  }

  {
    const [a, b] = extra.jetty, l = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / l, uy = (b[1] - a[1]) / l;
    const at = (t, s) => [a[0] + ux * t - uy * s, a[1] + uy * t + ux * s];
    const deck = [at(-4, -5.5), at(l - 6, -5.5), at(l - 6, -16), at(l + 5, -16), at(l + 5, 16), at(l - 6, 16), at(l - 6, 5.5), at(-4, 5.5)];
    const plate = (dx, dy, col, blur) => {
      c.save();
      if (blur) c.filter = `blur(${blur * SS}px)`;
      c.beginPath(); trace(c, deck.map((p) => [p[0] + dx, p[1] + dy]), true);
      c.fillStyle = col; c.fill();
      c.restore();
    };
    plate(0, 0, "rgba(255,190,110,.55)", 9);
    plate(8, 9, "rgba(5,10,44,.75)", 2.5);
    const posts = [[10, -5.5], [10, 5.5], [l * 0.52, -5.5], [l * 0.52, 5.5], [l + 4, -15], [l + 4, 15], [l - 5, -15], [l - 5, 15]].map(([t, s]) => at(t, s));
    c.strokeStyle = "#2b1838"; c.lineWidth = 3.2;
    for (const p of posts) { c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(p[0], p[1] + 10); c.stroke(); }
    for (let d = 5; d > 0; d--) plate(0, d, "#4a2740");
    plate(0, 0, "#c98650");
    c.save();
    c.beginPath(); trace(c, deck, true); c.clip();
    for (let t = -4; t < l + 8; t += 3.7) {
      const [p, q] = [at(t, -18), at(t, 18)];
      c.fillStyle = pick(["rgba(255,214,150,.5)", "rgba(255,226,176,.25)", "rgba(120,60,50,.25)"]);
      c.beginPath(); trace(c, [p, q, at(t + 3.7, 18), at(t + 3.7, -18)], true); c.fill();
      c.strokeStyle = "rgba(74,34,48,.85)"; c.lineWidth = 0.9;
      c.beginPath(); c.moveTo(...p); c.lineTo(...q); c.stroke();
    }
    c.restore();
    c.beginPath(); trace(c, deck, true);
    c.strokeStyle = "#f1f5ff"; c.lineWidth = 1.5; c.stroke();
    for (const p of posts) {
      c.strokeStyle = "#5c3344"; c.lineWidth = 2.8;
      c.beginPath(); c.moveTo(p[0], p[1] + 1); c.lineTo(p[0], p[1] - 3); c.stroke();
      c.fillStyle = "#f6f9ff"; c.beginPath(); c.ellipse(p[0], p[1] - 4, 2.3, 1.5, 0, 0, 7); c.fill();
    }
  }

  // ---- 6. sprites ----
  const Q = 3;
  const conifer = (tone) => {
    const w = R(27, 36), h = R(62, 82), [k, x] = sheet(w + 12, h + 10, Q);
    x.translate(w / 2 + 6, h + 5);
    x.fillStyle = "#1a1538";
    x.fillRect(-2, -8, 4, 9);
    const n = pick([4, 5, 5]), dark = mix("#0b1c40", tone, 0.35), lit = tone;
    for (let i = 0; i < n; i++) {
      const f = i / n, hw = (w / 2) * (1 - f * 0.78) * R(0.93, 1.05), by = -5 - f * (h - 12), ty = i === n - 1 ? -h : by - (h / n) * 1.75;
      const teeth = 5, edge = [];
      for (let t = 0; t <= teeth; t++) edge.push([hw - (2 * hw * t) / teeth, by + (t === 0 || t === teeth ? -1.5 : R(0, 3))]);
      const body = new Path2D();
      body.moveTo(0, ty);
      body.quadraticCurveTo(hw * 0.32, by - (by - ty) * 0.35, edge[0][0], edge[0][1]);
      for (let t = 1; t <= teeth; t++) {
        const a = edge[t - 1], b = edge[t];
        body.quadraticCurveTo((a[0] + b[0]) / 2, Math.min(a[1], b[1]) - 3.6, b[0], b[1]);
      }
      body.quadraticCurveTo(-hw * 0.32, by - (by - ty) * 0.35, 0, ty);
      const g = x.createLinearGradient(-hw, 0, hw, 0);
      g.addColorStop(0, lit);
      g.addColorStop(1, dark);
      x.fillStyle = g;
      x.fill(body);
      x.save();
      x.clip(body);
      x.fillStyle = "rgba(5,10,38,.42)"; // shadow of the tier above
      if (i < n - 1) { x.beginPath(); x.ellipse(2, by - (h / n) * 0.9, hw * 0.75, 5, 0, 0, 7); x.fill(); }
      // snow lying on the branches, thicker on the moon side
      const s = x.createLinearGradient(-hw, 0, hw, 0);
      s.addColorStop(0, "#f4f8ff");
      s.addColorStop(0.5, "#c5d4fb");
      s.addColorStop(1, "#6f86cc");
      x.fillStyle = s;
      x.beginPath();
      x.moveTo(0, ty - 1);
      x.quadraticCurveTo(-hw * 0.32, by - (by - ty) * 0.35, -hw - 1, by - 2.4);
      const m = 4;
      for (let t = 1; t <= m; t++) {
        const px2 = -hw + (hw * 1.85 * t) / m, rise = (by - ty) * (0.08 + 0.09 * t);
        x.quadraticCurveTo(px2 - (hw * 1.85) / m / 2, by - rise - R(3, 6), px2, by - rise + R(-1, 1.5));
      }
      x.lineTo(0, ty - 1);
      x.fill();
      x.restore();
    }
    return { k, w: w + 12, h: h + 10, hw: w / 2, hh: h };
  };
  const bare = () => {
    const r = R(17, 24), h = r * 2.5, [k, x] = sheet(r * 2 + 14, h + 12, Q);
    x.translate(r + 7, h + 5);
    const cy = -h + r;
    const g = x.createRadialGradient(-r * 0.4, cy - r * 0.4, 2, 0, cy, r);
    g.addColorStop(0, "rgba(214,226,255,.62)");
    g.addColorStop(0.7, "rgba(136,156,220,.45)");
    g.addColorStop(1, "rgba(110,130,205,.18)");
    x.fillStyle = g;
    x.beginPath();
    for (let a = 0; a < 6.3; a += 0.4) { const q = r * R(0.9, 1.04); x.lineTo(Math.cos(a) * q, cy + Math.sin(a) * q); }
    x.fill();
    const twig = (px2, py, a, l, w) => {
      const ex = px2 + Math.cos(a) * l, ey = py + Math.sin(a) * l;
      if (Math.hypot(ex, ey - cy) > r && ey < cy + r * 0.6) return;
      x.strokeStyle = "#231c48";
      x.lineWidth = w;
      x.beginPath(); x.moveTo(px2, py); x.lineTo(ex, ey); x.stroke();
      x.strokeStyle = "rgba(236,242,255,.85)";
      x.lineWidth = Math.max(0.5, w * 0.42);
      x.beginPath(); x.moveTo(px2 - w * 0.3, py - w * 0.2); x.lineTo(ex - w * 0.3, ey - w * 0.2); x.stroke();
      if (w > 0.6) for (const s of [-1, 0.1, 1]) twig(ex, ey, a + s * R(0.3, 0.7), l * R(0.6, 0.85), w * 0.62);
    };
    twig(0, 0, -Math.PI / 2 + R(-0.06, 0.06), h - r * 1.55, 3.6);
    for (let i = 0; i < 34; i++) {
      const a = R(0, 6.3), q = r * Math.sqrt(rnd()) * 0.95;
      x.fillStyle = `rgba(245,249,255,${R(0.35, 0.9)})`;
      x.beginPath(); x.arc(Math.cos(a) * q, cy + Math.sin(a) * q, R(0.6, 1.5), 0, 7); x.fill();
    }
    return { k, w: r * 2 + 14, h: h + 12, hw: r, hh: h, round: true };
  };
  const pines = ["#173f66", "#1a4c66", "#1f5b68", "#27706c", "#35807c"].flatMap((t) => Array.from({ length: 6 }, () => conifer(t)));
  const bares = Array.from({ length: 12 }, bare);

  // ---- 7. things that stand up, sorted by where they touch the ground ----
  const things = [];
  const addTree = (x, y, sp, s, min = 0.4, sapling = false) => {
    const taken = sapling ? keepOut : (px2, py) => keepOut(px2, py) || keepOpen(px2, py);
    if (taken(x, y)) return false;
    for (; s >= min; s *= 0.86) {
      const w = sp.hw * s, h = sp.hh * s;
      const spots = sp.round
        ? [[0, 1], [0, 0.75], [0, 0.5], [0, 0.25], [-0.9, 0.62], [0.9, 0.62], [-0.65, 0.88], [0.65, 0.88], [-0.6, 0.35], [0.6, 0.35]]
        : [[0, 1], [0, 0.82], [0, 0.6], [0, 0.35], [-0.35, 0.62], [0.35, 0.62], [-0.65, 0.34], [0.65, 0.34], [-1, 0.09], [1, 0.09]];
      if (spots.every(([a, b]) => !taken(x + a * w, y - b * h))) {
        things.push({ y, tree: sp, x, s });
        return true;
      }
    }
    return false;
  };
  for (let y = -10; y < H + 110; y += 17) for (let x = -20; x < W + 20; x += 23) {
    const px2 = x + R(-11, 11), py = y + R(-8, 8);
    const cx = clamp(px2, 0, W - 1), cy = clamp(py, 0, H - 1);
    if (inGlade(cx, cy)) {
      if (rnd() < 0.2) addTree(px2, py, rnd() < 0.75 ? pick(pines) : pick(bares), R(0.2, 0.36), 0.18, true);
      else if (rnd() < 0.22 && !keepOut(px2 - 5, py) && !keepOut(px2 + 5, py) && !keepOut(px2, py - 6)) things.push({ x: px2, y: py, stump: R(3, 4.6) });
      continue;
    }
    if (inForest(cx, cy)) {
      const edge = [[26, 0], [-26, 0], [0, 26], [0, -26]].some(([a, b]) => !inForest(clamp(cx + a, 0, W - 1), clamp(cy + b, 0, H - 1)));
      const leafy = inBroad(cx, cy) ? 0.6 : edge ? 0.3 : fbm(px2 / 170, py / 170) > 0.6 ? 0.22 : 0.03;
      const tall = 0.72 + 0.72 * fbm(px2 / 120 + 40, py / 120);
      // neighbouring trees share a hue, so the forest gets lighter and darker stands
      const stand = clamp((fbm(px2 / 210 + 7, py / 210) - 0.25) * 2 + R(-0.22, 0.22), 0, 0.999);
      if (rnd() < 0.96) addTree(px2, py, rnd() < leafy ? pick(bares) : pines[(stand * pines.length) | 0], tall * R(0.76, 1.16), 0.3);
    } else if (inScrub(cx, cy)) {
      if (rnd() < 0.6) addTree(px2, py, rnd() < 0.6 ? pick(bares) : pick(pines), R(0.45, 0.8), 0.3);
    } else if (inTown(cx, cy) && rnd() < 0.32) {
      addTree(px2, py, rnd() < 0.5 ? pick(bares) : pick(pines), R(0.36, 0.7), 0.28);
    }
  }
  for (const g of extra.groves) {
    let tot = 0;
    g.line.forEach((p, i) => { if (i) tot += Math.hypot(p[0] - g.line[i - 1][0], p[1] - g.line[i - 1][1]); });
    walk(g.line, tot / g.n, (x, y) => addTree(x + R(-g.r, g.r), y + R(-g.r, g.r), rnd() < 0.5 ? pick(bares) : pick(pines), R(0.6, 0.95)));
  }
  lines.filter((l) => l.kind === "tree_row").forEach((l) => walk(l.pts, 13, (x, y) => addTree(x + R(-4, 4), y + R(-3, 3), rnd() < 0.65 ? pick(bares) : pick(pines), R(0.55, 0.8))));
  lines.filter((l) => l.kind === "hedge").forEach((l) => walk(l.pts, 9, (x, y) => { if (!keepOut(x, y)) things.push({ y, x, bush: R(5, 7) }); }));
  const lamps = [];
  for (const r of roads.filter((t) => t.kind === "residential")) walk(r.pts, 96, (x, y, dx, dy, n) => {
    const d = n % 2 ? 15 : -15, lx = x - dy * d, ly = y + dx * d;
    if (houses.some((h) => lx > h.x0 - 3 && lx < h.x1 + 3 && ly > h.y0 - 3 && ly < h.y1 + 3)) return;
    lamps.push([lx, ly]);
    things.push({ y: ly, x: lx, lamp: true });
  }, 40);

  // houses: a little height field per footprint, so every roof is hipped along its real outline
  const windows = [];
  const walls = ["#8a4a4e", "#a5785a", "#b99a86", "#7a5570", "#9c8ba6", "#6d5a83"];
  const house = (h) => {
    const s = SS, pad = 24, w = Math.ceil(h.x1 - h.x0) + pad * 2, hh = Math.ceil(h.y1 - h.y0) + pad * 2;
    const [ox, oy] = [Math.floor(h.x0) - pad, Math.floor(h.y0) - pad];
    const [mk, mx] = sheet(w, hh, s);
    mx.translate(-ox, -oy);
    mx.beginPath();
    trace(mx, h.r, true);
    mx.fill();
    const iw = mk.width, ih = mk.height, m = mx.getImageData(0, 0, iw, ih).data;
    const [k, x] = sheet(w, hh, s), im = x.createImageData(iw, ih);
    const E = h.r.map((p, i) => {
      const q = h.r[(i + 1) % h.r.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1;
      return { p, q, n: [(q[1] - p[1]) / l, (p[0] - q[0]) / l] };
    }).filter((e) => e.p[0] !== e.q[0] || e.p[1] !== e.q[1]);
    const lit = hex("#f3f7ff"), mid = hex("#a8b9ec"), dim = hex("#6275bd"), wallC = mixA(hex(pick(walls)), hex("#2a2a68"), 0.3);
    const phase = R(0, 11), dark = Array.from({ length: 60 }, () => rnd() < 0.22);
    const put = (i, j, col) => { if (j >= 0 && j < ih) im.data.set([col[0], col[1], col[2], 255], (j * iw + i) * 4); };
    for (let i = 0; i < iw; i++) for (let j = 0; j < ih; j++) {
      if (m[(j * iw + i) * 4 + 3] < 128) continue;
      const X = i / s + ox, Y = j / s + oy;
      let d = 1e9, n = [0, 0];
      for (const e of E) {
        const [dd, q] = near([X, Y], e.p, e.q);
        if (dd < d - 0.01) {
          d = dd;
          const v = [q[0] - X, q[1] - Y], l = Math.hypot(...v) || 1; // outward direction
          n = dd > 0.3 ? [v[0] / l, v[1] / l] : n;
        }
      }
      const b = n[0] * -0.62 + n[1] * -0.78;
      let col = b > 0 ? mixA(mid, lit, clamp(b * 1.25)) : mixA(mid, dim, clamp(-b * 1.05));
      if (d < 1.1) col = mixA(col, lit, 0.55);
      const up = h.wall + Math.min(d, 16) * 0.5;
      const top = Math.round(j - up * s);
      for (let t = top; t <= j; t++) put(i, t, col);
      const open = j + 1 >= ih || m[((j + 1) * iw + i) * 4 + 3] < 128;
      if (open) {
        const wt = Math.round(j - h.wall * s);
        for (let t = wt; t <= j; t++) {
          const v = (t - wt) / (h.wall * s);
          let cc = mixA(wallC, [18, 20, 60], v < 0.2 ? 0.65 : 0.1);
          const u = X + phase, cell = Math.floor(u / 10.5), fr = u - cell * 10.5;
          if (h.ar > 330 && fr > 2.4 && fr < 7.6 && v > 0.3 && v < 0.82) {
            const off = dark[Math.abs(cell) % 60];
            cc = off ? [44, 50, 104] : v > 0.56 && fr > 4.6 && fr < 5.3 ? [226, 140, 60] : [255, 222, 128];
            if (!off && t === wt + Math.round(h.wall * s * 0.55) && fr > 4.7 && fr < 4.7 + 1 / s) windows.push([X, t / s + oy]);
          }
          if (v < 0.12) cc = lit; // snow edge hanging over the eaves
          put(i, t, cc);
        }
      }
    }
    x.putImageData(im, 0, 0);
    if (h.ar > 700) { // chimney with a snow cap, on every ordinary house
      const cx = (h.x0 + h.x1) / 2 + 4, cy = (h.y0 + h.y1) / 2, i = Math.round((cx - ox) * s), j = Math.round((cy - oy) * s);
      if (m[(j * iw + i) * 4 + 3] > 128) {
        x.save(); x.translate(cx - ox, cy - oy - h.wall - 5);
        x.fillStyle = "#54365c"; x.fillRect(-2.4, -8, 4.8, 9);
        x.fillStyle = "#2f2450"; x.fillRect(0.6, -8, 1.8, 9);
        x.fillStyle = "#f3f7ff"; x.beginPath(); x.ellipse(0, -8, 3.3, 1.7, 0, 0, 7); x.fill();
        x.restore();
      }
    }
    return { k, ox, oy, w: k.width / s, hh: k.height / s };
  };
  for (const h of houses) things.push({ y: h.y1 - Math.min(12, (h.y1 - h.y0) * 0.3), house: h });

  // soft moon shadows first
  c.save();
  c.fillStyle = "rgba(10,17,58,.42)";
  c.filter = `blur(${1.6 * SS}px)`;
  c.beginPath();
  for (const t of things) {
    if (t.tree && !inForest(clamp(t.x, 0, W - 1), clamp(t.y, 0, H - 1))) {
      const w = t.tree.hw * t.s;
      c.moveTo(t.x, t.y);
      c.ellipse(t.x + w * 0.7, t.y + w * 0.22, w * 1.15, w * 0.34, 0.3, 0, 7);
    }
  }
  c.fill();
  c.beginPath();
  for (const h of houses) trace(c, h.r.map((p) => [p[0] + 6, p[1] + 5]), true);
  c.fill();
  c.restore();

  things.sort((a, b) => a.y - b.y);
  c.imageSmoothingQuality = "high";
  for (const t of things) {
    if (t.tree) {
      const { k, w, h } = t.tree;
      c.drawImage(k, t.x - (w / 2) * t.s, t.y - (h - 5) * t.s, w * t.s, h * t.s);
    } else if (t.house) {
      const { k, ox, oy, w, hh } = house(t.house);
      c.drawImage(k, ox, oy, w, hh);
    } else if (t.stump) {
      const q = t.stump;
      c.fillStyle = "rgba(12,20,64,.4)";
      c.beginPath(); c.ellipse(t.x + q, t.y + 0.5, q * 1.6, q * 0.5, 0.2, 0, 7); c.fill();
      c.fillStyle = "#5b3d55"; c.fillRect(t.x - q, t.y - 5, q * 2, 5);
      c.beginPath(); c.ellipse(t.x, t.y, q, q * 0.4, 0, 0, 7); c.fill();
      c.fillStyle = "#eef3ff";
      c.beginPath(); c.ellipse(t.x, t.y - 5.6, q * 1.1, q * 0.62, 0, 0, 7); c.fill();
    } else if (t.bush) {
      c.fillStyle = "#1c4460";
      c.beginPath(); c.ellipse(t.x, t.y - 3, t.bush, t.bush * 0.75, 0, 0, 7); c.fill();
      c.fillStyle = "#d9e4ff";
      c.beginPath(); c.ellipse(t.x - 1, t.y - 5.5, t.bush * 0.8, t.bush * 0.42, 0, 0, 7); c.fill();
    } else if (t.lamp) {
      c.strokeStyle = "#17173f";
      c.lineWidth = 1.8;
      c.beginPath(); c.moveTo(t.x, t.y); c.lineTo(t.x, t.y - 17); c.stroke();
      c.fillStyle = "#fff1bd";
      c.beginPath(); c.arc(t.x, t.y - 18.5, 2.7, 0, 7); c.fill();
      c.fillStyle = "#f3f7ff";
      c.beginPath(); c.ellipse(t.x, t.y - 21.4, 3, 1.3, 0, 0, 7); c.fill();
    }
  }

  // ---- 8. light ----
  c.save();
  c.globalCompositeOperation = "lighter";
  const glow = (x, y, r, col, a, sy = 1) => {
    c.save();
    c.translate(x, y);
    c.scale(1, sy);
    const g = c.createRadialGradient(0, 0, 0, 0, 0, r);
    g.addColorStop(0, `rgba(${col},${a})`);
    g.addColorStop(0.4, `rgba(${col},${a * 0.38})`);
    g.addColorStop(1, `rgba(${col},0)`);
    c.fillStyle = g;
    c.fillRect(-r, -r, 2 * r, 2 * r);
    c.restore();
  };
  for (const [x, y] of lamps) { glow(x, y - 4, 52, "255,150,60", 0.3, 0.75); glow(x, y - 18.5, 13, "255,210,130", 0.65); }
  for (const [x, y] of windows) { glow(x, y + 8, 22, "255,150,60", 0.24, 0.8); glow(x, y, 7, "255,190,90", 0.35); }

  c.restore();

  // ---- 10. mood: darker towards the frame, never enough to hide a path ----
  {
    const g = c.createRadialGradient(W / 2, H / 2, W * 0.52, W / 2, H / 2, W * 0.84);
    g.addColorStop(0, "rgba(11,16,48,0)");
    g.addColorStop(1, "rgba(11,16,48,.5)");
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
  }

  // ---- 9. New Year: fireworks over the lake ----
  c.save();
  const burst = (x, y, r, cols, n) => {
    c.globalCompositeOperation = "lighter";
    glow(x, y, r * 1.7, cols[2], 0.4);
    c.globalCompositeOperation = "source-over";
    for (const [q, m, o] of [[1, n, 0], [0.66, Math.round(n * 0.7), 0.13], [0.34, Math.round(n * 0.45), 0.3]]) for (let i = 0; i < m; i++) {
      const a = o + (i / m) * Math.PI * 2 + R(-0.05, 0.05), l = r * q * R(0.88, 1.06);
      const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l + l * l * 0.0009;
      const g = c.createLinearGradient(x, y, ex, ey);
      g.addColorStop(0, "rgba(255,255,255,0)");
      g.addColorStop(0.35, cols[0] + "99");
      g.addColorStop(1, cols[q === 0.66 ? 1 : 0]);
      c.strokeStyle = g;
      c.lineWidth = q === 1 ? 3.4 : 2.6;
      c.beginPath();
      c.moveTo(x + Math.cos(a) * l * 0.16, y + Math.sin(a) * l * 0.16);
      c.quadraticCurveTo(x + Math.cos(a) * l * 0.6, y + Math.sin(a) * l * 0.6 - l * 0.03, ex, ey);
      c.stroke();
      c.fillStyle = "#fffaf0";
      c.beginPath(); c.arc(ex, ey, q === 1 ? 3.2 : 2.2, 0, 7); c.fill();
      if (q === 1 && i % 2) { c.fillStyle = cols[1]; c.beginPath(); c.arc(x + Math.cos(a) * l * 1.13, y + Math.sin(a) * l * 1.13 + 3, 1.7, 0, 7); c.fill(); }
    }
    glow(x, y, r * 0.3, "255,250,230", 1);
  };
  burst(1612, 168, 112, ["#ffc94d", "#ff9a4d", "255,180,70"], 24);
  burst(890, 92, 46, ["#ffc94d", "#ffe9b0", "255,180,70"], 14);
  burst(1400, 100, 60, ["#ff5d8f", "#ffb3cc", "255,80,140"], 18);
  burst(1728, 432, 52, ["#4fe0b5", "#c5fff0", "70,220,190"], 16);
  // glitter: tiny stars in the ice, sparkling crystals in the snow
  const sparkle = (x, y, r, a) => {
    c.fillStyle = `rgba(255,252,238,${a})`;
    c.beginPath();
    for (let i = 0; i < 8; i++) { const q = i % 2 ? r * 0.2 : r, t = (i * Math.PI) / 4; c.lineTo(x + Math.cos(t) * q, y + Math.sin(t) * q); }
    c.fill();
  };
  for (let i = 0; i < 420; i++) {
    const x = R(0, W), y = R(0, H), lake = inLake(x, y);
    if (keepOut(x, y) || inForest(x, y) || inTown(x, y)) continue;
    if (lake || rnd() < 0.55) sparkle(x, y, lake ? R(2.5, 6.5) : R(2, 4.6), R(0.45, 0.95));
  }
  c.restore();

  // ---- 11. the two names ----
  const text = (s, x, y, a, size, fill, halo, sp, hw = 5) => {
    c.save();
    c.translate(x, y);
    c.rotate(a);
    c.font = `italic 600 ${size}px Georgia, serif`;
    c.letterSpacing = sp + "px";
    c.textAlign = "center";
    c.textBaseline = "middle";
    if (halo) { c.strokeStyle = halo; c.lineWidth = hw; c.strokeText(s, 0, 0); }
    c.fillStyle = fill;
    c.fillText(s, 0, 0);
    c.restore();
  };
  text("Bølling Sø", ...extra.lakeName, 0.62, 45, "#dcebff", "rgba(16,30,92,.65)", 5, 7);
  text("Ellevej", ...extra.streetName, -1.086, 22, "#2b2258", "rgba(246,222,180,.9)", 2.5, 3);

  // ---- 12. compass ----
  {
    const r = 50;
    c.save();
    c.translate(82, H - 74);
    c.beginPath(); c.arc(0, 0, r, 0, 7);
    c.fillStyle = "rgba(11,16,48,.86)"; c.fill();
    c.strokeStyle = "#ffc94d"; c.lineWidth = 2.6; c.stroke();
    c.beginPath(); c.arc(0, 0, r - 6, 0, 7);
    c.strokeStyle = "rgba(255,201,77,.45)"; c.lineWidth = 1.1; c.stroke();
    for (let i = 0; i < 8; i++) {
      c.save();
      c.rotate((i * Math.PI) / 4);
      const l = i % 2 ? 20 : i ? 32 : 37, w = i % 2 ? 4 : 7.5;
      c.fillStyle = i === 0 ? "#ff5d8f" : i % 2 ? "#8f9ddc" : "#fdf6e3";
      c.beginPath(); c.moveTo(0, -l); c.lineTo(-w, -w); c.lineTo(0, 0); c.fill();
      c.fillStyle = i === 0 ? "#c43a6b" : i % 2 ? "#5d6cb4" : "#b9b6c9";
      c.beginPath(); c.moveTo(0, -l); c.lineTo(w, -w); c.lineTo(0, 0); c.fill();
      c.restore();
    }
    c.beginPath(); c.arc(0, -r - 2, 14.5, 0, 7);
    c.fillStyle = "#0b1030"; c.fill();
    c.strokeStyle = "#ffc94d"; c.lineWidth = 2.2; c.stroke();
    c.font = "700 19px Georgia, serif";
    c.textAlign = "center"; c.textBaseline = "middle";
    c.fillStyle = "#ffc94d"; c.fillText("N", 0, -r - 1);
    c.restore();
  }
  window.__png = canvas.toDataURL("image/png");
  return { trees: things.filter((t) => t.tree).length, houses: houses.length, bytes: window.__png.length };
}

async function buildMap() {
  const sharp = need("sharp");
  const { chromium } = need("playwright-core");
  const data = JSON.parse(fs.readFileSync(DATA, "utf8"));
  const toPx = (g) => g.map(px);
  const deep = (v) => (typeof v[0] === "number" ? px(v) : v.map(deep));
  const extra = Object.fromEntries(Object.entries(EXTRA).map(([k, v]) => [k, k === "groves" ? v.map((g) => ({ ...g, line: toPx(g.line) })) : deep(v)]));
  const arg = {
    W, H, SS: 2, extra,
    areas: data.areas.map((a) => ({ ...a, rings: a.rings.map(toPx) })),
    lines: data.lines.map((l) => ({ ...l, pts: toPx(l.pts) })),
  };
  const browser = await chromium.launch({ executablePath: CHROME, headless: true });
  try {
    const page = await browser.newPage();
    page.on("pageerror", (e) => console.error(e));
    await page.goto("about:blank");
    console.log(await page.evaluate(paint, arg));
    let b64 = "";
    for (let i = 0, part; (part = await page.evaluate((n) => window.__png.slice(n, n + 8e6), i)); i += 8e6) b64 += part;
    const big = Buffer.from(b64.slice(b64.indexOf(",") + 1), "base64");
    const webp = await sharp(big).resize(W, H, { kernel: "lanczos3" }).webp({ quality: +(process.env.MAP_Q || 74), effort: 6, smartSubsample: true }).toBuffer();
    fs.writeFileSync(path.join(out, "map.webp"), webp);
    console.log(`map.webp ${W}x${H}, ${Math.round(webp.length / 1024)} KB`);
  } finally {
    await browser.close();
  }
}

// ---------- icons: a map pin whose head is a bursting firework ----------
function iconSvg({ round = 0, scale = 1 }) {
  const [cx, cy] = [256, 212];
  const at = (deg, r) => { const a = (deg * Math.PI) / 180; return `${(cx + Math.sin(a) * r).toFixed(1)} ${(cy - Math.cos(a) * r).toFixed(1)}`; };
  let rays = "", sparks = "";
  for (let i = 0; i < 8; i++) rays += `<path d="M${at(i * 45, 40)}L${at(i * 45, i % 2 ? 80 : 88)}" stroke="${i % 2 ? "#ff5d8f" : "#ffc94d"}" stroke-width="20"/>`;
  for (const d of [-90, -60, -30, 0, 30, 60, 90]) sparks += `<path d="M${at(d, 172)}L${at(d, d % 60 ? 192 : 212)}" stroke="${d % 60 ? "#ff5d8f" : "#ffc94d"}" stroke-width="20"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
<rect width="512" height="512" rx="${round}" fill="#0b1030"/>
<g transform="translate(256 256) scale(${scale}) translate(-256 -242)" fill="none" stroke-linecap="round">
<path d="M256 484C236 430 118 330 118 212A138 138 0 0 1 394 212C394 330 276 430 256 484Z" fill="#ffc94d" stroke="#ffc94d" stroke-width="12" stroke-linejoin="round"/>
<circle cx="${cx}" cy="${cy}" r="110" fill="#0b1030"/>
${rays}
<circle cx="${cx}" cy="${cy}" r="21" fill="#fdf6e3"/>
${sparks}
</g>
</svg>
`;
}

async function buildIcons() {
  const sharp = need("sharp");
  const main = iconSvg({ round: 112, scale: 0.94 }), square = iconSvg({ scale: 0.86 }), masked = iconSvg({ scale: 0.72 });
  fs.writeFileSync(path.join(out, "icon.svg"), main);
  const png = (svg, size, name, flat) => {
    const s = sharp(Buffer.from(svg), { density: 144 }).resize(size, size);
    return (flat ? s.flatten({ background: "#0b1030" }) : s).png({ compressionLevel: 9 }).toFile(path.join(out, name));
  };
  await png(main, 192, "icon-192.png");
  await png(main, 512, "icon-512.png");
  await png(masked, 512, "icon-maskable-512.png", true);
  await png(square, 180, "apple-touch-icon.png", true);
  console.log("icons done");
}

const [cmd = "all", file] = process.argv.slice(2);
if (cmd === "extract") extract(file);
if (cmd === "map" || cmd === "all") await buildMap();
if (cmd === "icons" || cmd === "all") await buildIcons();
