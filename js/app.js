import { UI } from "./i18n.js";
import { POSTS, RESERVE, FINALE } from "./content.js";
import { mountGame } from "./games/index.js";
import { shape } from "./games/stage.js";
import { createMap } from "./mapview.js";
import { distance, hasArrived, onMap, shouldRecord } from "./geo.js";
import {
  POST_COUNT, CATCH_UP, load, save, fresh, place, leg, begin, arrive, finishStage, walkOn, finish, jumpTo,
  encodeSetup, decodeSetup,
} from "./state.js";
import { burst, startShow, stopShow, setSound, wakeSound, sound } from "./fx.js";

const $ = (q) => document.querySelector(q);
const main = $("#main"), dialog = $("#dialog"), live = $("#live");
let s = load();
let fix = null, watch = null, gpsError = "", wakeLock = null;
let map = null, game = null, following = true, lastDistance = null, trend = "", walkSince = 0, timers = [];
let watchStarted = 0, nearSince = 0;
let dare = null; // { key, left, running } keeps the clock through a language change
let announced = false; // arrival splash shown for this stop
let editing = null; // index of the stop an adult is moving
let quiz = null; // { key, item, out:Set, wrong, solved, swapped }
let usedReserve = { kids: 0, adults: 0 };
let finaleTry = { picked: [], wrong: 0, order: null };
let installPrompt = null, offline = false, screenKey = "";

const L = (v) => (typeof v === "string" ? v : v?.[s.lang] ?? v?.da ?? "");
const T = (key) => L(UI[key]);
const players = () => s.players.map((n, i) => n.trim() || L(UI.colours[i]));
const LETTERS = POSTS.map((p) => p.letter);

/** Small DOM builder. Text is always inserted as text, never as HTML. */
function h(tag, props = {}, ...children) {
  const [name, ...classes] = tag.split(".");
  const el = document.createElement(name || "div");
  if (classes.length) el.className = classes.join(" ");
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "class") el.className += ` ${v}`;
    else if (k in el && k !== "list" && typeof v !== "string") el[k] = v;
    else el.setAttribute(k, v === true ? "" : v);
  }
  el.append(...children.flat().filter((c) => c !== null && c !== undefined && c !== false));
  return el;
}
const button = (label, onclick, cls = "") => h("button", { type: "button", class: `btn ${cls}`, onclick }, label);
const say = (text) => { live.textContent = ""; setTimeout(() => { live.textContent = text; }, 60); };
function toast(text) {
  const el = h("div.toast", { role: "status" }, text);
  document.body.append(el);
  setTimeout(() => el.remove(), 4200);
}
let saveWarned = false;
function commit() {
  if (!save(s) && !saveWarned) { saveWarned = true; toast(T("saveFailed")); }
}

/* ---------- GPS ---------- */
function startGps() {
  if (watch !== null || s.demo) return;
  if (!window.isSecureContext || !navigator.geolocation) { gpsError = "gpsInsecure"; return; }
  watchStarted = Date.now();
  watch = navigator.geolocation.watchPosition((p) => {
    gpsError = "";
    onFix({ at: [p.coords.latitude, p.coords.longitude], accuracy: p.coords.accuracy, time: Date.now() });
  }, (e) => {
    gpsError = e.code === 1 ? "gpsDenied" : "gpsLost";
    if (e.code === 1) stopGps();
    updateWalk();
  }, { enableHighAccuracy: true, maximumAge: 2000, timeout: 20000 });
}
function stopGps() {
  if (watch !== null) navigator.geolocation.clearWatch(watch);
  watch = null;
}
function restartGps() {
  if (s.demo) return;
  stopGps(); startGps();
}
/** Without "precise location" a phone may be kilometres off, so such a position is not shown. */
const sharp = () => fix && fix.accuracy <= 60;
function onFix(next) {
  fix = next;
  if (editing !== null) { drawMap(); return; }
  if (s.phase !== "walk") return;
  if (shouldRecord(s.trail.at(-1), fix)) {
    s.trail.push({ at: fix.at.map((n) => Number(n.toFixed(6))), time: fix.time });
    if (s.trail.length > 3000) s.trail.shift();
    commit();
  }
  updateWalk();
  if (hasArrived(fix, place(s.setup, s.post), s.setup.radius)) reach();
}
function reach() {
  if (s.phase !== "walk") return;
  arrive(s);
  announced = false;
  commit();
  sound.fanfare();
  sound.buzz([200, 100, 200, 100, 400]);
  closeDialog();
  render();
  burst(4);
}
async function keepAwake() {
  if (document.visibilityState !== "visible" || ["setup", "done"].includes(s.phase)) return;
  try { wakeLock = wakeLock && !wakeLock.released ? wakeLock : await navigator.wakeLock?.request("screen"); } catch { /* low battery */ }
}

/* ---------- Screens ---------- */
function render() {
  timers.forEach(clearInterval); timers = [];
  game?.destroy(); game = null;
  map?.destroy(); map = null;
  if (s.phase !== "done") stopShow();
  document.documentElement.lang = s.lang;
  document.title = T("title");
  $("#brand").textContent = T("title");
  $("#lang").replaceChildren(h("span", { class: s.lang === "da" ? "on" : "" }, "DA"), h("span", { class: s.lang === "en" ? "on" : "" }, "EN"));
  $("#lang").setAttribute("aria-label", T("switchLang"));
  $("#menu").setAttribute("aria-label", T("menu"));
  main.className = "";
  main.replaceChildren();
  if (editing !== null) renderEditor();
  else ({ setup: renderSetup, walk: renderWalk, post: renderPost, solved: renderSolved, finale: renderFinale, done: renderDone })[s.phase]();
  const key = [s.phase, s.post, s.stage, editing !== null, announced].join();
  if (key !== screenKey) {
    screenKey = key;
    scrollTo(0, 0);
    main.querySelector("h1,h2")?.focus({ preventScroll: true });
  }
  keepAwake();
}
const credit = () => h("a.credit", { href: "https://www.openstreetmap.org/copyright", target: "_blank", rel: "noopener" }, "© OpenStreetMap contributors");
const heading = (text, tag = "h1") => h(tag, { tabindex: "-1" }, text);

function renderSetup() {
  main.className = "screen setup";
  const names = s.players.map((name, i) => h("label", { class: `player p${i}` },
    h("span.dot", {}, shape(i)),
    h("span.sr", {}, `${T("child")} ${i + 1}`),
    h("input", {
      type: "text", maxlength: "14", autocomplete: "off", autocapitalize: "words", enterkeyhint: "next",
      placeholder: `${T("child")} ${i + 1}`, value: name,
      oninput: (e) => { s.players[i] = e.target.value; commit(); },
    })));
  main.append(
    h("section.hero", {}, h("p.year", { "aria-hidden": "true" }, h("span", {}, "20"), h("span", {}, "26")), heading(T("title")), h("p.lead", {}, T("tagline"))),
    h("section", {}, h("h2", {}, T("teamTitle")), h("p.muted", {}, T("teamHelp")), h("div.players", {}, names)),
    h("section.card", {}, h("h2", {}, T("safetyTitle")), h("ul.safety", {}, UI.safety.map((line) => h("li", {}, L(line))))),
    h("section.cta", {},
      button(T("begin"), () => {
        wakeSound();
        begin(s, Date.now());
        following = true;
        commit(); startGps(); render();
      }, "big"),
      h("p.muted.small", {}, T("gpsNote"))),
    h("details.card", {}, h("summary", {}, T("install")),
      h("p", {}, T("installHelp")),
      installPrompt && button(T("install"), async () => { const p = installPrompt; installPrompt = null; await p.prompt(); render(); }, "ghost")),
    button(T("haveCode"), openCode, "ghost"),
    h("p.muted.small.offline", {}, T(offline ? "offlineReady" : "offlineWait")),
  );
}

function progress() {
  return h("ol.letters", { "aria-label": `${Math.min(s.post, POST_COUNT)} ${T("of")} ${POST_COUNT}` },
    LETTERS.map((letter, i) => h("li", { class: i < s.post || (i === s.post && s.phase === "solved") ? "won" : i === s.post ? "now" : "" },
      i < s.post || (i === s.post && s.phase === "solved") ? letter : String(i + 1))));
}

function renderWalk() {
  main.className = "walk";
  walkSince = Date.now(); nearSince = 0; lastDistance = null; trend = "";
  const box = h("div.mapbox");
  const last = s.post === POST_COUNT;
  const sheet = h("section.sheet", {},
    h("div.sheet-top", {},
      heading(last ? T("toTreasure") : `${T("post")} ${s.post + 1}`),
      h("p.distance", { id: "distance" })),
    h("p.place", {}, last ? T("treasurePlace") : L(POSTS[s.post].place)),
    h("p.trend", { id: "trend" }),
    progress(),
    h("div", { id: "help" }));
  main.append(box, credit(), h("div.map-tools", {},
    button("+", () => map.zoomBy(1.5), "icon"), button("−", () => map.zoomBy(1 / 1.5), "icon"),
    button("◎", () => { following = true; focusMap(); }, "icon")), sheet);
  const tools = main.querySelectorAll(".map-tools .btn");
  ["zoomIn", "zoomOut", "centre"].forEach((k, i) => tools[i].setAttribute("aria-label", T(k)));
  map = createMap(box, {
    alt: "",
    onUserMove: () => { following = false; },
    onTap: (at) => { if (s.demo) { wakeSound(); onFix({ at, accuracy: 5, time: Date.now() }); } },
  });
  padMap();
  focusMap();
  updateWalk();
  startGps();
  timers.push(setInterval(updateWalk, 5000));
}
/** Keep the important part of the map above the bottom sheet. */
function padMap() {
  const height = main.querySelector(".sheet").offsetHeight - 18;
  main.style.setProperty("--sheet", `${height}px`);
  map?.setPadding(height);
}
function focusMap() {
  if (!map) return;
  const target = place(s.setup, s.post);
  map.focus(sharp() && onMap(fix.at) ? [target, fix.at] : leg(s.setup, s.post));
}
function drawMap() {
  if (!map) return;
  const lines = [], markers = [];
  if (editing !== null) {
    for (let i = 0; i <= POST_COUNT; i++) {
      lines.push({ cls: "next faint", points: leg(s.setup, i) });
      markers.push({ cls: `stop ${i === editing ? "current" : "future"}`, at: place(s.setup, i), text: i === POST_COUNT ? "★" : String(i + 1) });
    }
  } else {
    let run = [];
    s.trail.forEach((p, i) => {
      if (i && p.time - s.trail[i - 1].time > 120000 && distance(p.at, s.trail[i - 1].at) > 60) { lines.push({ cls: "trail", points: run }); run = []; }
      run.push(p.at);
    });
    lines.push({ cls: "trail", points: run }, { cls: "next", points: leg(s.setup, s.post) });
    for (let i = 0; i < s.post; i++) markers.push({ cls: "stop won", at: place(s.setup, i), text: LETTERS[i] });
    markers.push({ cls: "stop current", at: place(s.setup, s.post), text: s.post === POST_COUNT ? "★" : String(s.post + 1) });
  }
  if (sharp() && onMap(fix.at)) markers.push({ cls: "me", at: fix.at });
  map.draw(lines, markers);
}
function updateWalk() {
  if (s.phase !== "walk" || editing !== null || !$("#distance")) return;
  drawMap();
  const stale = !s.demo && (!fix || Date.now() - fix.time > 45000);
  // Phones may silently stop the GPS after a screen lock, so ask again when it goes quiet.
  if (stale && gpsError !== "gpsDenied" && Date.now() - watchStarted > 45000) restartGps();
  const vague = !stale && !sharp();
  const d = !stale && !vague ? distance(fix.at, place(s.setup, s.post)) : null;
  $("#distance").replaceChildren(...(d === null ? ["…"] : [h("b", {}, String(d > 100 ? Math.round(d / 10) * 10 : Math.round(d))), " m"]));
  if (d !== null) {
    if (lastDistance === null) lastDistance = d;
    else if (Math.abs(d - lastDistance) > 8) {
      trend = d < lastDistance ? "warmer" : "colder";
      lastDistance = d;
    }
    if (following && map) focusMap();
  }
  const line = $("#trend");
  line.className = `trend ${trend}`;
  line.textContent = gpsError ? T(gpsError) : s.demo && d === null ? T("demoHint") : vague ? T("gpsVague") : d === null ? T("waitingGps")
    : !onMap(fix.at) ? T("offMap") : d < 60 ? T("nearly") : trend ? T(trend) : s.demo ? T("demoHint") : T("walkHint");
    if (d !== null && d < 90) nearSince ||= Date.now(); else if (d !== null) nearSince = 0;
  const longAgo = (time) => Date.now() - time > 40000;
  const stuck = gpsError || (d === null && !s.demo && longAgo(walkSince)) || (nearSince && longAgo(nearSince));
  const help = $("#help");
  if (stuck && !help.firstChild) {
    help.append(holdButton(T("here"), reach));
    main.querySelector(".sheet").classList.add("helping");
    padMap();
  } else if (!stuck && help.firstChild && !help.querySelector(".holding")) {
    help.replaceChildren();
    main.querySelector(".sheet").classList.remove("helping");
    padMap();
  }
}
/** Needs a three-second hold, so a pocket or an impatient finger cannot open a stop. */
function holdButton(label, done) {
  let timer = 0;
  const stop = () => { clearTimeout(timer); b.classList.remove("holding"); };
  const start = () => { wakeSound(); stop(); b.classList.add("holding"); timer = setTimeout(() => { stop(); if (b.isConnected) done(); }, 3000); };
  const b = h("button.btn.ghost.hold", {
    type: "button", onpointerdown: start, onpointerup: stop, onpointerleave: stop, onpointercancel: stop,
    oncontextmenu: (e) => e.preventDefault(),
    onkeydown: (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) start(); }, onkeyup: stop,
  }, h("span", {}, label), h("small", {}, T("hold")));
  return b;
}

function renderPost() {
  const post = POSTS[s.post];
  main.className = "screen post";
  if (!announced && s.stage === 0) {
    main.classList.add("arrival");
    main.append(
      h("p.kicker", {}, T("arrived")),
      h("div.bignum", { "aria-hidden": "true" }, String(s.post + 1)),
      heading(L(post.name)),
      h("p.lead", {}, L(post.intro)),
      h("p.captain", { class: `p${s.post % 4}` }, h("span.dot", {}, shape(s.post % 4)), h("b", {}, players()[s.post % 4]), ` ${T("captain")}`),
      button(T("open"), () => { wakeSound(); announced = true; render(); }, "big"));
    return;
  }
  announced = true;
  const stage = post.stages[s.stage];
  main.append(
    h("div.post-head", {},
      h("p.kicker", {}, `${T("post")} ${s.post + 1} · ${L(post.name)}`),
      h("div.steps", { "aria-label": `${T("task")} ${s.stage + 1} ${T("of")} ${post.stages.length}`, role: "img" },
        post.stages.map((_, i) => h("i", { class: i < s.stage ? "done" : i === s.stage ? "now" : "" })))));
  ({ quiz: renderQuiz, dare: renderDare, game: renderGame })[stage.type](stage);
}
function stageDone(stars) {
  finishStage(s, POSTS[s.post].stages.length, stars);
  quiz = null; dare = null;
  commit();
  if (s.phase === "solved") { sound.fanfare(); sound.buzz([120, 60, 120]); }
  render();
  if (s.phase === "solved") burst(5);
}
function renderQuiz(stage) {
  const key = `${s.post}.${s.stage}`;
  if (quiz?.key !== key) quiz = { key, item: stage, out: new Set(), wrong: 0, solved: false, swapped: false };
  const { item } = quiz;
  const note = h("p.note", { role: "status" });
  const list = h("div.options", {}, item.options.map((option, i) => h("button.option", {
    type: "button", disabled: quiz.solved || quiz.out.has(i), class: quiz.solved && i === item.correct ? "right" : quiz.out.has(i) ? "out" : "",
    onclick: () => choose(i),
  }, h("span.key", { "aria-hidden": "true" }, "ABCD"[i]), h("span", {}, L(option)))));
  main.append(
    h("p.who", { class: item.audience }, T(item.audience)),
    heading(L(item.question), "h2"),
    list, note);
  if (quiz.solved) {
    note.append(h("b", {}, T("right")), " ", L(item.fact));
    note.classList.add("good");
    main.append(button(T("next"), () => stageDone(quiz.wrong === 0 ? 3 : quiz.wrong === 1 ? 2 : 1), "big"));
  } else if (quiz.message) note.textContent = T(quiz.message);
  function choose(i) {
    wakeSound();
    if (i === item.correct) {
      quiz.solved = true;
      sound.good(); sound.buzz(60); burst(1);
    } else {
      quiz.wrong += 1;
      quiz.out.add(i);
      quiz.message = "wrong";
      sound.bad(); sound.buzz([60, 60, 60]);
      const spare = RESERVE[item.audience];
      if (quiz.wrong === 2 && !quiz.swapped && spare && usedReserve[item.audience] < spare.length) {
        Object.assign(quiz, { item: spare[usedReserve[item.audience]++], out: new Set(), swapped: true, message: "newQuestion" });
      }
    }
    render();
    (main.querySelector(quiz.solved ? ".btn.big" : ".option:not(:disabled)"))?.focus({ preventScroll: true });
    if (quiz.solved) main.querySelector(".btn.big").scrollIntoView({ block: "end", behavior: "smooth" });
  }
}
function renderDare(stage) {
  const key = `${s.post}.${s.stage}`;
  if (dare?.key !== key) dare = { key, left: stage.seconds, running: false };
  const clock = h("p.clock", { role: "timer", class: dare.left <= 0 ? "over" : "" }, String(dare.left));
  const run = () => {
    dare.running = true;
    start.hidden = true;
    const timer = setInterval(() => {
      dare.left -= 1;
      clock.textContent = String(Math.max(0, dare.left));
      sound.tone(dare.left <= 3 ? 880 : 520, 90);
      if (dare.left <= 0) { clearInterval(timer); dare.running = false; clock.classList.add("over"); sound.good(); sound.buzz(200); burst(2); }
    }, 1000);
    timers.push(timer);
  };
  const start = button(T("startTimer"), () => { wakeSound(); run(); }, "ghost");
  start.hidden = dare.left <= 0;
  if (dare.running) run();
  main.append(h("p.who.all", {}, T("dare")), heading(L(stage.title), "h2"), h("p.body", {}, L(stage.text)), clock, start,
    button(T("didIt"), () => { wakeSound(); stageDone(0); }, "big"));
}
function renderGame(stage) {
  const box = h("div.game");
  main.append(h("p.who.all", {}, T("game")), heading(L(stage.title), "h2"), h("p.body", {}, L(stage.text)), box);
  const mounted = [s.post, s.stage].join();
  game = mountGame(stage.game, box, {
    config: stage.config, lang: s.lang, players: players(), sound,
    onSolved: ({ stars } = {}) => { if ([s.post, s.stage].join() === mounted && s.phase === "post") stageDone(Math.min(3, Math.max(1, stars || 1))); },
  });
}

function renderSolved() {
  main.className = "screen solved";
  const last = s.post === POST_COUNT - 1;
  main.append(
    h("p.kicker", {}, T("letterWon")),
    h("div.bignum.letter", {}, LETTERS[s.post]),
    heading(L(POSTS[s.post].name)),
    progress(),
    h("div.card.code", {}, h("p", {}, T("codeOther")), h("b", {}, CATCH_UP[s.post + 1])),
    button(last ? T("goTreasure") : `${T("goTo")} ${s.post + 2}`, () => {
      wakeSound();
      walkOn(s);
      following = true; announced = false; fix = s.demo ? fix : null;
      restartGps(); commit(); render();
    }, "big"));
}

function renderFinale() {
  main.className = "screen finale";
  // A fixed shuffle, so changing language or reloading never reorders the tiles.
  const tiles = [2, 5, 0, 4, 1, 3].map((i) => LETTERS[i]);
  const { picked } = finaleTry;
  const note = finaleTry.wrong >= 4 ? "finaleHint2" : finaleTry.wrong >= 2 ? "finaleHint1" : finaleTry.wrong ? "finaleWrong" : "";
  main.append(
    h("p.kicker", {}, T("arrived")), heading(T("finaleTitle")), h("p.lead", {}, L(FINALE.intro)),
    h("div.slots", {}, tiles.map((_, i) => h("button.tile", {
      type: "button", class: picked[i] === undefined ? "empty" : "filled", disabled: picked[i] === undefined,
      "aria-label": picked[i] === undefined ? "–" : tiles[picked[i]],
      onclick: () => { picked.splice(i, 1); render(); },
    }, picked[i] === undefined ? "" : tiles[picked[i]]))),
    h("div.slots", {}, tiles.map((letter, i) => h("button.tile", {
      type: "button", disabled: picked.includes(i), onclick: () => pick(i),
    }, letter))),
    h("p.note", { role: "status" }, note ? T(note) : ""),
    ...(picked.length ? [button(T("clear"), () => { finaleTry.picked = []; render(); }, "ghost")] : []));
  function pick(i) {
    wakeSound();
    picked.push(i);
    sound.tone(420 + picked.length * 70, 120, "triangle");
    if (picked.length === tiles.length) {
      if (picked.map((n) => tiles[n]).join("") === LETTERS.join("")) {
        finish(s, Date.now());
        commit(); sound.fanfare(); sound.buzz([200, 80, 200, 80, 500]);
      } else {
        finaleTry = { picked: [], wrong: finaleTry.wrong + 1 };
        sound.bad(); sound.buzz([80, 60, 80]);
      }
    }
    render();
  }
}

function renderDone() {
  main.className = "screen done";
  startShow();
  const tasks = POSTS.reduce((n, p) => n + p.stages.filter((x) => x.type !== "dare").length, 0);
  const walked = s.trail.reduce((m, p, i) => m + (i ? distance(p.at, s.trail[i - 1].at) : 0), 0);
  const minutes = Math.max(1, Math.round((s.endedAt - s.startedAt) / 60000));
  main.append(
    h("div.word", { "aria-label": LETTERS.join("") }, LETTERS.map((l) => h("span", { "aria-hidden": "true" }, l))),
    heading(T("doneTitle")),
    h("p.lead", {}, L(FINALE.found)),
    ...(s.setup.clue ? [h("div.card.treasure", {}, h("h2", {}, T("treasureHere")), h("p", {}, s.setup.clue))] : []),
    h("dl.results", {},
      h("div", {}, h("dt", {}, T("starsLabel")), h("dd", {}, `${s.stars.reduce((a, b) => a + b, 0)}/${tasks * 3}`)),
      h("div", {}, h("dt", {}, T("minutes")), h("dd", {}, String(minutes))),
      walked > 50 ? h("div", {}, h("dt", {}, T("metres")), h("dd", {}, walked >= 1000 ? `${(walked / 1000).toFixed(1).replace(".", s.lang === "da" ? "," : ".")} km` : `${Math.round(walked)} m`)) : null),
    h("p.toastline", {}, L(FINALE.toast)));
}

/* ---------- Adult: move the stops ---------- */
function renderEditor() {
  main.className = "walk edit";
  const box = h("div.mapbox");
  const move = (at) => {
    if (!onMap(at)) { toast(T("offMapPlace")); return; }
    s.setup.places[editing] = at.map((n) => Number(n.toFixed(6)));
    commit(); drawMap(); say(T("placed"));
  };
  // Show the chosen stop together with its neighbours.
  const look = () => map.focus([editing - 1, editing, editing + 1].filter((i) => i >= 0 && i <= POST_COUNT).map((i) => place(s.setup, i)));
  const chips = h("div.chips", {}, Array.from({ length: POST_COUNT + 1 }, (_, i) => h("button", {
    type: "button", class: i === editing ? "on" : "", "aria-pressed": String(i === editing), "aria-label": i === POST_COUNT ? T("toTreasure") : `${T("post")} ${i + 1}`,
    onclick: (e) => {
      editing = i;
      chips.querySelectorAll("button").forEach((b, n) => { b.classList.toggle("on", n === i); b.setAttribute("aria-pressed", String(n === i)); });
      look(); drawMap();
    },
  }, i === POST_COUNT ? "★" : String(i + 1))));
  const sheet = h("section.sheet", {}, heading(T("edit")), h("p.muted.small", {}, T("editHelp")), chips,
    h("div.row", {},
      button(T("useMine"), () => (fix && !s.demo && fix.accuracy <= 30 && Date.now() - fix.time < 30000 ? move(fix.at) : toast(T("noFix"))), "ghost"),
      button(T("resetPlace"), () => { s.setup.places[editing] = null; commit(); drawMap(); }, "ghost")),
    button(T("finished"), () => { editing = null; render(); if (s.phase === "setup") stopGps(); }));
  main.append(box, credit(), sheet);
  map = createMap(box, { alt: "", onTap: move });
  padMap();
  look();
  drawMap();
  startGps();
}

/* ---------- Dialogs ---------- */
function openDialog(title, ...content) {
  dialog.replaceChildren(h("div.dialog-head", {}, h("h2", { tabindex: "-1" }, title),
    h("button.close", { type: "button", "aria-label": T("close"), onclick: closeDialog }, "×")), ...content.filter(Boolean));
  if (!dialog.open) dialog.showModal();
}
const closeDialog = () => { if (dialog.open) dialog.close(); };

function numberForm(text, label, wrong, check, extra = {}) {
  const input = h("input", { type: "text", inputmode: "numeric", autocomplete: "off", maxlength: "4", "aria-label": text, ...extra });
  const note = h("p.note", { role: "status" });
  return h("form", { onsubmit: (e) => { e.preventDefault(); if (!check(input.value.trim())) { note.textContent = T(wrong); input.select(); } } },
    h("p", {}, text), input, note, h("button.btn", { type: "submit" }, label));
}
function openCode() {
  openDialog(T("haveCode"), numberForm(T("codeHelp"), T("useCode"), "codeWrong", (value) => {
    const solved = CATCH_UP.indexOf(value);
    if (solved < 1) return false;
    wakeSound();
    go(solved);
    return true;
  }), numberForm(T("pasteHelp"), T("pasteUse"), "pasteWrong", (value) => {
    const setup = decodeSetup(value.match(/#setup=([\w-]+)/)?.[1] ?? "");
    if (!setup) return false;
    s.setup = setup;
    commit(); closeDialog(); toast(T("setupLoaded")); render();
    return true;
  }, { inputmode: "url", maxlength: "3000" }));
}
function go(solved) {
  const scored = POSTS.slice(0, solved).reduce((n, p) => n + p.stages.filter((x) => x.type !== "dare").length, 0);
  jumpTo(s, solved, Date.now(), scored);
  announced = false; quiz = null; dare = null; following = true; finaleTry = { picked: [], wrong: 0 };
  commit(); closeDialog(); render();
}
function openMenu() {
  openDialog(T("menu"),
    button(T(s.sound ? "soundOn" : "soundOff"), () => { s.sound = !s.sound; setSound(s.sound); commit(); wakeSound(); sound.good(); openMenu(); }, "ghost"),
    button(T("haveCode"), openCode, "ghost"),
    button(T("adultTools"), () => openDialog(T("adultTools"),
      numberForm(T("adultGate"), T("enter"), "adultWrong", (v) => { if (v !== "51") return false; openAdult(); return true; })), "ghost"));
}
function openAdult() {
  const select = h("select", { "aria-label": T("jump") }, Array.from({ length: POST_COUNT + 1 }, (_, i) =>
    h("option", { value: String(i), selected: i === s.post }, i === POST_COUNT ? T("toTreasure") : `${T("post")} ${i + 1}`)));
  const out = h("output", {}, `${s.setup.radius} m`);
  let sure = false;
  openDialog(T("adultTools"),
    s.phase === "walk" && button(T("openNow"), () => { wakeSound(); reach(); }),
    s.phase === "post" && announced && button(T("skip"), () => { closeDialog(); stageDone(0); }),
    h("div.row", {}, select, button(T("jumpBtn"), () => go(Number(select.value)), "ghost")),
    button(T("edit"), () => { closeDialog(); editing = Math.min(s.post, POST_COUNT); render(); }, "ghost"),
    button(T(s.demo ? "demoOff" : "demoOn"), () => {
      s.demo = !s.demo; fix = null; gpsError = "";
      if (s.demo) stopGps();
      if (s.phase === "setup") begin(s, Date.now());
      commit(); closeDialog(); render();
    }, "ghost"),
    h("label.field", {}, h("span", {}, `${T("radius")} `, out),
      h("input", { type: "range", min: "10", max: "80", step: "5", value: String(s.setup.radius), oninput: (e) => { s.setup.radius = Number(e.target.value); out.textContent = `${e.target.value} m`; commit(); } })),
    h("label.field", {}, h("span", {}, T("clue")),
      h("textarea", { rows: "2", maxlength: "300", placeholder: T("cluePlaceholder"), oninput: (e) => { s.setup.clue = e.target.value; commit(); } }, s.setup.clue)),
    button(T("share"), shareSetup, "ghost"),
    button(T("restart"), (e) => {
      if (!sure) { sure = true; e.target.textContent = T("restartSure"); e.target.classList.add("danger"); return; }
      const keep = { lang: s.lang, sound: s.sound, players: s.players, setup: s.setup };
      s = Object.assign(fresh(), keep);
      fix = null; quiz = null; dare = null; announced = false; finaleTry = { picked: [], wrong: 0 }; usedReserve = { kids: 0, adults: 0 };
      stopGps(); stopShow(); commit(); closeDialog(); render();
    }, "ghost"));
}
async function shareSetup() {
  const url = `${location.origin}${location.pathname}#setup=${encodeSetup(s.setup)}`;
  try {
    if (navigator.share) await navigator.share({ title: T("title"), url });
    else { await navigator.clipboard.writeText(url); toast(T("copied")); }
  } catch (e) {
    if (e.name !== "AbortError") prompt(T("share"), url);
  }
}
function readSharedSetup() {
  const match = location.hash.match(/^#setup=([\w-]+)$/);
  if (!match) return;
  history.replaceState(null, "", location.pathname + location.search);
  const setup = decodeSetup(match[1]);
  if (setup) { s.setup = setup; commit(); toast(T("setupLoaded")); }
}

/* ---------- Start ---------- */
$("#lang").addEventListener("click", () => {
  s.lang = s.lang === "da" ? "en" : "da";
  commit();
  closeDialog();
  if (game && s.phase === "post") {
    // Keep the running game: only swap the texts around it.
    const stage = POSTS[s.post].stages[s.stage];
    game.setLang(s.lang);
    document.documentElement.lang = s.lang;
    document.title = $("#brand").textContent = T("title");
    $("#lang").querySelectorAll("span").forEach((el, i) => el.classList.toggle("on", (i === 0) === (s.lang === "da")));
    $("#lang").setAttribute("aria-label", T("switchLang"));
    $("#menu").setAttribute("aria-label", T("menu"));
    main.querySelector(".kicker").textContent = `${T("post")} ${s.post + 1} · ${L(POSTS[s.post].name)}`;
    main.querySelector(".who").textContent = T("game");
    main.querySelector("h2").textContent = L(stage.title);
    main.querySelector(".body").textContent = L(stage.text);
  } else render();
});
$("#menu").addEventListener("click", openMenu);
dialog.addEventListener("click", (e) => {
  // A tap in the gap between two buttons also hits the dialog itself, so compare with its edges.
  const box = dialog.getBoundingClientRect();
  if (e.target === dialog && e.detail && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) closeDialog();
});
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState !== "visible") return;
  keepAwake();
  // Phones often stop the GPS while the screen is off, so ask again.
  if (s.phase === "walk" || editing !== null) restartGps();
});
window.addEventListener("hashchange", () => { readSharedSetup(); render(); });
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; if (s.phase === "setup" && editing === null && !main.contains(document.activeElement)) render(); });

setSound(s.sound);
readSharedSetup();
render();

if ("serviceWorker" in navigator) {
  // Show a corrected version at once, but never interrupt a hunt that has begun.
  if (navigator.serviceWorker.controller) navigator.serviceWorker.addEventListener("controllerchange", () => { if (s.phase === "setup" && editing === null) location.reload(); });
  navigator.serviceWorker.register("./sw.js").then(() => navigator.serviceWorker.ready).then(() => {
    offline = true;
    const line = $(".offline");
    if (line) line.textContent = T("offlineReady");
  }).catch((e) => console.warn("Offline mode unavailable:", e));
}
navigator.storage?.persist?.().catch(() => {});
