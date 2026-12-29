import { LEGS, POSTS_AT, START, TREASURE_AT } from "./route.js";
import { distance, onMap } from "./geo.js";

export const POST_COUNT = POSTS_AT.length;
const KEY = "nytaarsjagt-2026";

// Typed on another phone to jump to the same place in the hunt. Index = solved posts.
export const CATCH_UP = [null, "2412", "7038", "5519", "8264", "3907", "6183"];

export const DEFAULT_PLAYERS = ["Martino", "Bjørn", "Freya", "Karla"];

export const fresh = () => ({
  v: 2,
  lang: (globalThis.navigator?.language ?? "da").toLowerCase().startsWith("da") ? "da" : "en",
  sound: true,
  players: [...DEFAULT_PLAYERS],
  phase: "setup", // setup | walk | post | solved | finale | done
  post: 0, // 0-5 = current post, 6 = the treasure
  stage: 0,
  stars: [], // one entry per scored task
  startedAt: null,
  endedAt: null,
  trail: [],
  demo: false,
  setup: freshSetup(),
});

export const DEFAULT_RADIUS = 15; // metres
export const freshSetup = () => ({ radius: DEFAULT_RADIUS, places: Array(POST_COUNT + 1).fill(null), clue: "" });

const PHASES = ["setup", "walk", "post", "solved", "finale", "done"];
const isPoint = (p) => Array.isArray(p) && p.length === 2 && p.every(Number.isFinite) && onMap(p);

export function cleanSetup(raw) {
  const base = freshSetup();
  if (!raw || typeof raw !== "object") return base;
  const radius = Number(raw.radius);
  return {
    radius: radius >= 10 && radius <= 80 ? radius : base.radius,
    places: base.places.map((_, i) => (isPoint(raw.places?.[i]) ? [...raw.places[i]] : null)),
    clue: typeof raw.clue === "string" ? raw.clue.slice(0, 300) : "",
  };
}

/** Never let damaged saved data stop the hunt. */
export function clean(raw) {
  const s = fresh();
  if (!raw || typeof raw !== "object") return s;
  if (raw.lang === "da" || raw.lang === "en") s.lang = raw.lang;
  s.sound = raw.sound !== false;
  s.demo = raw.demo === true;
  if (Array.isArray(raw.players) && raw.players.some(Boolean)) s.players = s.players.map((_, i) => String(raw.players[i] ?? "").slice(0, 14));
  s.setup = cleanSetup(raw.setup);
  if (raw.v !== 2 && s.setup.radius === 25) s.setup.radius = DEFAULT_RADIUS; // 25 was the default in version 1
  if (PHASES.includes(raw.phase) && Number.isInteger(raw.post) && raw.post >= 0 && raw.post <= POST_COUNT) {
    const atTreasure = raw.post === POST_COUNT;
    const fits = { setup: true, walk: true, post: !atTreasure, solved: !atTreasure, finale: atTreasure, done: atTreasure };
    if (fits[raw.phase]) {
      s.phase = raw.phase;
      s.post = raw.post;
      s.stage = Number.isInteger(raw.stage) && raw.stage >= 0 ? raw.stage : 0;
    }
  }
  if (Array.isArray(raw.stars)) s.stars = raw.stars.filter((n) => n >= 1 && n <= 3);
  for (const key of ["startedAt", "endedAt"]) if (Number.isFinite(raw[key])) s[key] = raw[key];
  if (Array.isArray(raw.trail)) s.trail = raw.trail.filter((p) => isPoint(p?.at) && Number.isFinite(p.time)).slice(-3000);
  return s;
}

export function load() {
  try {
    return clean(JSON.parse(localStorage.getItem(KEY)));
  } catch {
    return fresh();
  }
}

export function save(state) {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
    return true;
  } catch {
    return false;
  }
}

export const defaultPlace = (i) => (i === POST_COUNT ? TREASURE_AT : POSTS_AT[i]);
export const place = (setup, i) => setup.places[i] ?? defaultPlace(i);

/** The walking line to stop i. Falls back to a straight line if an adult moved a stop far away. */
export function leg(setup, i) {
  const from = i === 0 ? START : place(setup, i - 1);
  const to = place(setup, i);
  const moved = Math.max(i === 0 ? 0 : distance(from, defaultPlace(i - 1)), distance(to, defaultPlace(i)));
  return moved > 60 ? [from, to] : [from, ...LEGS[i].slice(1, -1), to];
}

export function begin(s, now) {
  Object.assign(s, { phase: "walk", post: 0, stage: 0, stars: [], startedAt: now, endedAt: null, trail: [] });
}
export function arrive(s) {
  if (s.phase !== "walk") return;
  s.phase = s.post === POST_COUNT ? "finale" : "post";
  s.stage = 0;
}
export function finishStage(s, stageCount, stars) {
  if (s.phase !== "post") return;
  if (stars) s.stars.push(stars);
  s.stage += 1;
  if (s.stage >= stageCount) s.phase = "solved";
}
export function walkOn(s) {
  if (s.phase !== "solved") return;
  Object.assign(s, { phase: "walk", post: s.post + 1, stage: 0 });
}
export function finish(s, now) {
  Object.assign(s, { phase: "done", endedAt: now });
}
/** Adult tool and catch-up code: continue as if `solved` posts are done. */
export function jumpTo(s, solved, now, scored = Infinity) {
  s.stars = s.stars.slice(0, scored); // replayed tasks must not count twice
  Object.assign(s, { phase: "walk", post: solved, stage: 0, startedAt: s.startedAt ?? now, endedAt: null });
}

// Setup shared with other phones as a link. It sits after #, so it never reaches the web server.
export const encodeSetup = (setup) => btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(setup))))
  .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
export function decodeSetup(text) {
  try {
    const bytes = Uint8Array.from(atob(text.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
    return cleanSetup(JSON.parse(new TextDecoder().decode(bytes)));
  } catch {
    return null;
  }
}
