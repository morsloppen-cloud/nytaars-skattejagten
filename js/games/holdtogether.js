// Finger Twister: everybody holds their own pad at the same time until the countdown is done.
// Without multitouch (gloves, mouse, keyboard) the same rounds can be won by tapping the pads in order.
import { el, svg, shape, shuffle, clamp } from "./stage.js";

const OFFER_AFTER = 15; // seconds without everybody holding
const RING = 2 * Math.PI * 44;

// Pad centres per round as fractions of the free space, in player order. Players swap sides so arms cross.
const LAYOUTS = [
  [[0, 0], [1, 0], [0, 1], [1, 1]],
  [[1, 1], [0, 0.66], [1, 0.33], [0, 0]],
  [[0.5, 0], [1, 0.5], [0, 0.5], [0.5, 1]],
];

const strings = {
  da: {
    how: "Hold en finger på dit eget felt – alle på samme tid!",
    howTap: "Tryk på felterne i rækkefølge: 1, 2, 3, 4 – hurtigt!",
    ready: "Sæt alle fingre på nu.", missing: "Mangler: {names}",
    hold: "Hold fast!", slipped: "{names} slap! Sæt fingeren på igen.",
    next: "Slip! Felterne flytter sig …", round: "Runde {a} af {b}",
    offer: "Driller handskerne? Tryk i stedet", back: "Hold fingrene på i stedet",
    tapReady: "Tiden starter, når nummer 1 trykker.", tapGo: "Videre: {name}!",
    tapWrong: "Næste er {name}.", tapSlow: "Tiden løb ud. Nu får I mere tid.",
    win: "I holdt sammen hele vejen!",
  },
  en: {
    how: "Hold one finger on your own pad – all at the same time!",
    howTap: "Tap the pads in order: 1, 2, 3, 4 – quickly!",
    ready: "Put all your fingers down now.", missing: "Missing: {names}",
    hold: "Hold on!", slipped: "{names} let go! Put that finger back.",
    next: "Let go! The pads are moving …", round: "Round {a} of {b}",
    offer: "Trouble with gloves? Tap instead", back: "Hold fingers down instead",
    tapReady: "Time starts when number 1 taps.", tapGo: "Next: {name}!",
    tapWrong: "Next is {name}.", tapSlow: "Time ran out. Now you get more time.",
    win: "You held together all the way!",
  },
};

function start(g, config) {
  const count = clamp(config.pads ?? 4, 2, 4);
  const seconds = config.seconds ?? 10;
  const rounds = config.rounds ?? 3;
  const name = (i) => g.players[i % g.players.length];

  let mode = "hold"; // hold | tap
  let round = 0;
  let busy = false; // pads are moving
  let done = 0; // seconds held in this round
  let lifted = 0; // seconds since somebody let go
  let slips = 0;
  let totalSlips = 0;
  let without = 0; // seconds without everybody holding
  let wasAll = false;
  let shownSecond = -1;
  let heldKey = "";
  let touched = false;
  const owner = new Map(); // pointerId -> pad index

  // tap mode
  let order = [];
  let step = 0;
  let lap = 0;
  let clock = -1; // -1 = not started
  let slow = 0;

  const label = g.bind(el("span", "g-simon-round"), () => g.t("round", { a: Math.min(round + 1, rounds), b: rounds }));
  const dots = el("span", "g-dots");
  dots.setAttribute("aria-hidden", "true");
  const arena = el("div", "g-arena");
  const ringArc = svg("circle", { cx: 50, cy: 50, r: 44, class: "g-ring-arc", "stroke-dasharray": RING, "stroke-dashoffset": RING });
  const number = el("b", "g-ring-n");
  const ring = el("div", "g-ring",
    svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true" }, svg("circle", { cx: 50, cy: 50, r: 44, class: "g-ring-bg" }), ringArc), number);
  ring.setAttribute("aria-hidden", "true");
  arena.append(ring);

  const pads = Array.from({ length: count }, (_, i) => {
    const badge = el("span", "g-order");
    const pad = el("button", `g-hold g-c${i}`, shape(i), el("span", `g-name${name(i).length > 8 ? " is-long" : ""}`, name(i)), badge);
    arena.append(pad);
    g.on(pad, "pointerdown", (e) => {
      if (e.button > 0 || g.won) return;
      if (mode === "tap") { tap(i); return; }
      if (busy) return;
      if (!touched) { touched = true; g.reveal(g.board); }
      owner.set(e.pointerId, i);
      try { pad.setPointerCapture(e.pointerId); } catch { /* pointer already gone */ }
      g.sound.tone(440 + i * 110, 90);
      g.sound.buzz(20);
    });
    const release = (e) => owner.delete(e.pointerId);
    for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) g.on(pad, type, release);
    // Keyboard and assistive technology: no pointer involved.
    g.on(pad, "click", (e) => {
      if (e.detail !== 0 || g.won) return;
      if (mode === "tap") tap(i);
      else offer();
    });
    return { pad, badge };
  });

  // iOS: no magnifier, callout, scroll or pinch while several fingers are down.
  for (const type of ["touchstart", "touchmove", "gesturestart", "contextmenu", "selectstart", "dragstart"]) {
    g.on(arena, type, (e) => { if (e.cancelable) e.preventDefault(); }, { passive: false });
  }
  g.on(document, "visibilitychange", () => { if (document.hidden) owner.clear(); });

  const top = el("div", "g-simon-top", label, dots);
  g.board.append(top, arena);
  const swap = g.button("offer", () => setMode(mode === "hold" ? "tap" : "hold"), true);

  const isHeld = (i) => [...owner.values()].includes(i);
  const names = (list) => list.map(name).join(", ");
  const drawDots = () => dots.replaceChildren(...Array.from({ length: rounds }, (_, i) => el("i", i < round ? "is-on" : "")));
  const setRing = (part, text) => {
    ringArc.setAttribute("stroke-dashoffset", (RING * (1 - clamp(part, 0, 1))).toFixed(1));
    if (number.textContent !== text) number.textContent = text;
  };

  function offer() {
    if (!swap.isConnected) { g.actions.append(swap); g.flash(swap, "g-pop"); if (without) g.reveal(swap); }
  }

  function place() {
    const base = LAYOUTS[round % LAYOUTS.length];
    const spots = round < LAYOUTS.length ? base : shuffle(base);
    pads.forEach(({ pad }, i) => {
      pad.style.setProperty("--px", spots[i][0]);
      pad.style.setProperty("--py", spots[i][1]);
    });
    g.bind(label, () => g.t("round", { a: Math.min(round + 1, rounds), b: rounds }));
    drawDots();
  }

  function setMode(next) {
    mode = next;
    owner.clear();
    g.root.classList.toggle("is-tap", mode === "tap");
    g.how(mode === "tap" ? "howTap" : "how");
    g.bind(swap, () => g.t(mode === "tap" ? "back" : "offer"));
    beginRound();
  }

  function beginRound() {
    busy = false;
    done = lifted = slips = without = 0;
    wasAll = false;
    shownSecond = -1;
    heldKey = "";
    arena.classList.remove("is-moving", "is-all");
    if (mode === "tap") { lap = 0; slow = 0; beginLap(); g.say("tapReady"); }
    else { pads.forEach(({ pad }) => pad.classList.remove("is-next", "is-tapped")); setRing(0, String(seconds)); g.say("ready"); }
  }

  function endRound() {
    owner.clear();
    round++;
    arena.classList.remove("is-all");
    pads.forEach(({ pad }) => pad.classList.remove("is-held", "is-next", "is-tapped"));
    drawDots();
    if (round >= rounds) {
      setRing(1, "✓");
      const trouble = totalSlips + slow;
      g.win({ stars: trouble <= 1 ? 3 : trouble <= 4 ? 2 : 1, line: () => g.t("win") });
      return;
    }
    busy = true;
    g.sound.good();
    g.sound.buzz([60, 40, 60]);
    g.sparkle(arena, 20);
    setRing(1, "✓");
    g.say("next", "good");
    arena.classList.add("is-moving");
    g.after(900, place);
    g.after(1700, beginRound);
  }

  // ---- holding ----
  function holdFrame(dt) {
    const missing = pads.map((_, i) => i).filter((i) => !isHeld(i));
    const all = missing.length === 0;
    pads.forEach(({ pad }, i) => pad.classList.toggle("is-held", !missing.includes(i)));
    arena.classList.toggle("is-all", all);

    if (all) {
      done += dt;
      lifted = 0;
      if (!wasAll) g.say("hold", "good");
    } else {
      if (wasAll) {
        slips++;
        totalSlips++;
        g.sound.tone(220, 200, "triangle");
        g.sound.buzz(120);
        g.say(() => g.t("slipped", { names: names(missing) }), "bad");
      }
      lifted += dt;
      without += dt;
      // Pause first, then run gently backwards. After three slips it only pauses.
      if (lifted > 1 && slips < 3) done = Math.max(0, done - dt * 0.7);
      const key = missing.join();
      if (key !== heldKey && !wasAll && (lifted > 1.5 || slips === 0)) {
        g.say(() => (missing.length === count ? g.t("ready") : g.t("missing", { names: names(missing) })));
        heldKey = key;
      }
      if (without > OFFER_AFTER) offer();
    }
    wasAll = all;

    const left = Math.max(0, Math.ceil(seconds - done));
    if (all && left !== shownSecond && shownSecond > 0) g.sound.tone(520 + (seconds - left) * 30, 60);
    shownSecond = left;
    setRing(done / seconds, String(left));
    if (done >= seconds) endRound();
  }

  // ---- tapping in order ----
  const limit = () => 9 + slow * 4;

  function beginLap() {
    order = shuffle(pads.map((_, i) => i));
    step = 0;
    clock = lap ? clock : -1;
    drawTap();
  }

  function drawTap() {
    pads.forEach(({ pad, badge }, i) => {
      const at = order.indexOf(i);
      badge.textContent = at + 1;
      pad.classList.toggle("is-next", at === step);
      pad.classList.toggle("is-tapped", at < step);
    });
  }

  function tap(i) {
    if (busy || g.won) return;
    if (i !== order[step]) {
      if (order.indexOf(i) < step) return; // already tapped, probably a double tap
      const who = name(order[step]);
      g.sound.tone(180, 160, "triangle");
      g.flash(pads[i].pad, "g-shake-in");
      g.say(() => g.t("tapWrong", { name: who }), "bad");
      return;
    }
    if (clock < 0) clock = 0;
    g.sound.tone(440 + step * 110, 90);
    g.sound.buzz(20);
    step++;
    if (step === count) {
      lap++;
      if (lap === 2) { endRound(); return; }
      beginLap();
    } else drawTap();
    const who = name(order[step]);
    g.say(() => g.t("tapGo", { name: who }), "good");
  }

  function tapFrame(dt) {
    if (clock >= 0) clock += dt;
    // After three slow tries there is no limit any more.
    if (slow >= 3) { setRing((lap * count + step) / (count * 2), String(count * 2 - lap * count - step)); return; }
    const left = limit() - Math.max(0, clock);
    setRing(left / limit(), String(Math.max(0, Math.ceil(left))));
    if (left > 0) return;
    slow++;
    lap = 0;
    g.sound.bad();
    g.say("tapSlow", "bad");
    beginLap();
  }

  g.on(document, "keydown", (e) => {
    if (mode !== "tap" || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const at = Number(e.key) - 1;
    if (at >= 0 && at < count) tap(order[at]);
  });
  g.loop((dt) => {
    if (busy || g.won) return;
    if (mode === "tap") tapFrame(dt);
    else holdFrame(dt);
  });

  g.how("how");
  place();
  beginRound();
  // A screen that cannot feel enough fingers gets the alternative at once.
  if (navigator.maxTouchPoints < count) offer();
}

export default { strings, start };
