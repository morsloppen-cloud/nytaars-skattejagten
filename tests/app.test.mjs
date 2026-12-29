import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { BOUNDS, LEGS, POSTS_AT, TREASURE_AT } from "../js/route.js";
import { distance, hasArrived, onMap, project, shouldRecord, unproject } from "../js/geo.js";
import * as S from "../js/state.js";
import { FINALE, POSTS, RESERVE } from "../js/content.js";
import { UI } from "../js/i18n.js";

const root = new URL("../", import.meta.url);
const both = (v, where) => { for (const l of ["da", "en"]) assert.ok(typeof v?.[l] === "string" && v[l].trim(), `${where}.${l}`); };

test("map projection round-trips, and all stops are on the map", () => {
  const p = [56.1717, 9.3629], q = unproject(project(p));
  assert.ok(distance(p, q) < 0.01);
  for (const at of [...POSTS_AT, TREASURE_AT, ...LEGS.flat()]) assert.ok(onMap(at));
  assert.ok(BOUNDS.north > BOUNDS.south && BOUNDS.east > BOUNDS.west);
});
test("each leg starts at one stop and ends at the next", () => {
  LEGS.forEach((l, i) => {
    assert.deepEqual(l.at(-1), [...POSTS_AT, TREASURE_AT][i]);
    if (i) assert.deepEqual(l[0], POSTS_AT[i - 1]);
  });
});
test("arrival works with imprecise GPS but not from the neighbouring stop", () => {
  const all = [...POSTS_AT, TREASURE_AT];
  all.forEach((target, i) => {
    assert.ok(hasArrived({ at: target, accuracy: 60 }, target, 25));
    assert.ok(!hasArrived({ at: target, accuracy: 200 }, target, 25));
    assert.ok(hasArrived({ at: [target[0] + 14 / 111195, target[1]], accuracy: 30 }, target, S.DEFAULT_RADIUS));
    assert.ok(!hasArrived({ at: [target[0] + 17 / 111195, target[1]], accuracy: 30 }, target, S.DEFAULT_RADIUS));
    if (i) assert.ok(!hasArrived({ at: all[i - 1], accuracy: 60 }, target, 25), `stop ${i} opens too early`);
  });
});
test("trail ignores jitter and jumps", () => {
  const last = { at: POSTS_AT[0], time: 1000 };
  assert.ok(!shouldRecord(last, { at: POSTS_AT[0], time: 9000, accuracy: 5 }));
  assert.ok(!shouldRecord(last, { at: POSTS_AT[3], time: 3000, accuracy: 5 }));
  assert.ok(shouldRecord(last, { at: [56.17468, 9.36474], time: 9000, accuracy: 5 }));
});
test("the whole hunt can be played through the state functions", () => {
  const s = S.fresh();
  S.begin(s, 1);
  for (let p = 0; p < S.POST_COUNT; p++) {
    assert.equal(s.phase, "walk");
    S.arrive(s);
    for (const _ of POSTS[p].stages) S.finishStage(s, POSTS[p].stages.length, 3);
    assert.equal(s.phase, "solved");
    assert.deepEqual(S.clean(JSON.parse(JSON.stringify(s))), s);
    S.walkOn(s);
  }
  S.arrive(s);
  assert.equal(s.phase, "finale");
  S.finish(s, 2);
  assert.equal(S.clean(JSON.parse(JSON.stringify(s))).phase, "done");
});
test("damaged saved data falls back safely", () => {
  for (const bad of [null, 3, "x", { phase: "post", post: 6 }, { phase: "nope", post: -1 }, { setup: { places: [[1, 1]], radius: "a" }, trail: [null] }]) {
    const s = S.clean(bad);
    assert.equal(s.phase, "setup");
    assert.deepEqual(s.setup.places, Array(7).fill(null));
  }
});
test("setup link round-trips, including Danish letters", () => {
  const setup = { ...S.freshSetup(), clue: "Kig ved æblet på bålet 🎆" };
  setup.places[2] = [56.172, 9.364];
  assert.deepEqual(S.decodeSetup(S.encodeSetup(setup)), setup);
  assert.equal(S.decodeSetup("%%%"), null);
});
test("the four children are filled in, also on phones that saved empty names", () => {
  const names = ["Martino", "Bjørn", "Freya", "Karla"];
  assert.deepEqual(S.fresh().players, names);
  assert.deepEqual(S.clean({ players: ["", "", "", ""] }).players, names);
  assert.deepEqual(S.clean({ players: ["Bo", "", "", ""] }).players, ["Bo", "", "", ""]);
});
test("catch-up codes are unique", () => assert.equal(new Set(S.CATCH_UP.slice(1)).size, S.POST_COUNT));

test("content is complete in both languages", () => {
  assert.equal(POSTS.map((p) => p.letter).join(""), "TIVOLI");
  const quiz = (q, w) => {
    both(q.question, w); both(q.fact, w);
    assert.equal(q.options.length, 4, w); q.options.forEach((o) => both(o, w));
    assert.ok(q.correct >= 0 && q.correct < 4, w);
    for (const l of ["da", "en"]) assert.equal(new Set(q.options.map((o) => o[l])).size, 4, w);
  };
  for (const p of POSTS) {
    for (const k of ["name", "place", "intro"]) both(p[k], `${p.id}.${k}`);
    assert.equal(p.stages.at(-1).type, "game");
    p.stages.forEach((st, i) => {
      const w = `${p.id}/${i}`;
      if (st.type === "quiz") quiz(st, w); else { both(st.title, w); both(st.text, w); }
    });
  }
  [...RESERVE.kids, ...RESERVE.adults].forEach((q, i) => quiz(q, `reserve ${i}`));
  for (const k of ["intro", "found", "toast"]) both(FINALE[k], k);
  for (const [k, v] of Object.entries(UI)) (Array.isArray(v) ? v : [v]).forEach((x) => both(x, k));
});
test("the secret word is not revealed before the finale", () => {
  assert.ok(!/tivoli/i.test(JSON.stringify([POSTS, RESERVE, FINALE.intro])));
});
test("every app file is stored for offline use, and exists", () => {
  const listed = [...readFileSync(new URL("sw.js", root), "utf8").matchAll(/"\.\/([^"]+)"/g)].map((m) => m[1]);
  for (const f of listed) assert.ok(existsSync(new URL(f, root)), f);
  for (const dir of ["js/", "js/games/"]) for (const f of readdirSync(new URL(dir, root))) {
    if (/\.(js|css)$/.test(f)) assert.ok(listed.includes(dir + f), `${dir}${f} missing in sw.js`);
  }
});
