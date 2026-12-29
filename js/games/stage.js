// Shared frame for all games: language, timers, listeners, status line and the common success state.
const SVG = "http://www.w3.org/2000/svg";

// The "stage" prefix keeps these apart from each game's own strings.
const COMMON = {
  da: { stageNext: "Videre", stageWin3: "Fantastisk!", stageWin2: "Flot klaret!", stageWin1: "I gjorde det!", stageStars: "{n} af 3 stjerner" },
  en: { stageNext: "Continue", stageWin3: "Fantastic!", stageWin2: "Well done!", stageWin1: "You did it!", stageStars: "{n} out of 3 stars" },
};

export const reducedMotion = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));

export function shuffle(list) {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function el(tag, cls, ...kids) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (tag === "button") node.type = "button";
  node.append(...kids);
  return node;
}

export function svg(tag, attrs, ...kids) {
  const node = document.createElementNS(SVG, tag);
  for (const k in attrs) node.setAttribute(k, attrs[k]);
  node.append(...kids);
  return node;
}

// One shape per player colour: gold star, pink heart, mint triangle, sky diamond.
const SHAPES = [
  "M12 1.8l3.1 6.6 7.2.9-5.3 5 1.4 7.1L12 17.9l-6.4 3.5L7 14.300l-5.300-5 7.200-.9z",
  "M12 21.500C5 16.200 1.800 12.700 1.800 8.500A5.400 5.400 0 0 1 12 5.900a5.400 5.400 0 0 1 10.200 2.600c0 4.200-3.200 7.700-10.200 13z",
  "M12 2.500L23 21.500H1z",
  "M12 1l9.500 11L12 23 2.500 12z",
];

export const shape = (i) =>
  svg("svg", { viewBox: "0 0 24 24", class: "g-shape", "aria-hidden": "true" }, svg("path", { d: SHAPES[i % 4], fill: "currentColor" }));

// A firework rocket in the current player colour (.g-c0 to .g-c3). Pass a shape index to put it on the body.
export function rocket(shapeIndex = -1) {
  const r = svg(
    "svg",
    { viewBox: "0 0 60 100", class: "g-rocket", "aria-hidden": "true" },
    svg("path", { d: "M30 70v28", stroke: "#a98a63", "stroke-width": 3.5, "stroke-linecap": "round" }),
    svg("path", { d: "M30 70c-9 8-8 17 0 26 8-9 9-18 0-26z", class: "g-flame" }),
    svg("path", { d: "M15 50L5 72l12-3zM45 50l10 22-12-3z", class: "g-rocket-fin" }),
    svg("path", { d: "M14 30h32v41H14z", class: "g-rocket-body" }),
    svg("path", { d: "M10 32C14 17 22 7 30 2c8 5 16 15 20 30z", class: "g-rocket-fin" }),
  );
  if (shapeIndex >= 0) {
    r.append(svg("path", { d: SHAPES[shapeIndex % 4], class: "g-rocket-shape", transform: "translate(18 39)" }));
  }
  return r;
}

export function createStage(container, { name, strings, lang, players, sound, onSolved }) {
  const cleanups = new Set();
  const bindings = [];
  const langHooks = [];
  let alive = true;
  let won = false;

  const root = el("div", `g-root g-${name}`);
  const how = el("p", "g-how");
  const board = el("div", "g-board");
  const status = el("p", "g-status");
  const actions = el("div", "g-actions");
  status.setAttribute("role", "status");
  root.append(how, board, status, actions);
  container.append(root);

  const quiet = (fn) => (...args) => {
    // A blocked audio context must never stop a game.
    try { fn?.(...args); } catch { /* silent */ }
  };

  const stage = {
    root, board, actions,
    players: players.map(String),
    sound: {
      tone: quiet(sound?.tone?.bind(sound)),
      good: quiet(sound?.good?.bind(sound)),
      bad: quiet(sound?.bad?.bind(sound)),
      buzz: quiet(sound?.buzz?.bind(sound)),
    },
    get lang() { return lang; },
    get won() { return won; },

    t(key, vars) {
      const text = strings[lang]?.[key] ?? COMMON[lang]?.[key] ?? strings.en[key] ?? COMMON.en[key] ?? key;
      return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m)) : text;
    },
    // Content text: {da, en} or a plain string.
    loc: (v) => (v == null ? "" : typeof v === "string" ? v : v[lang] ?? v.da ?? v.en ?? ""),
    number: (v, digits = 2) => (lang === "da" ? v.toFixed(digits).replace(".", ",") : v.toFixed(digits)),

    // Text (or an attribute) that follows the language.
    bind(node, fn, attr) {
      const old = bindings.findIndex((b) => b.node === node && b.attr === attr);
      if (old >= 0) bindings.splice(old, 1);
      const b = { node, attr, run: () => (attr ? node.setAttribute(attr, fn()) : (node.textContent = fn())) };
      bindings.push(b);
      b.run();
      return node;
    },
    onLang: (fn) => langHooks.push(fn),

    how: (key) => stage.bind(how, () => stage.t(key)),
    say(fn, mood = "") {
      status.className = `g-status ${mood && `is-${mood}`}`;
      stage.bind(status, typeof fn === "string" ? () => stage.t(fn) : fn);
    },

    on(target, type, fn, opts) {
      target.addEventListener(type, fn, opts);
      const off = () => { target.removeEventListener(type, fn, opts); cleanups.delete(off); };
      cleanups.add(off);
      return off;
    },
    // Reacts the moment a finger lands; click only covers keyboard and assistive technology.
    press(node, fn) {
      let last = -1e9;
      stage.on(node, "pointerdown", (e) => { if (e.button > 0) return; last = performance.now(); fn(e); });
      for (const type of ["pointerup", "pointercancel"]) stage.on(node, type, () => { last = performance.now(); });
      stage.on(node, "click", (e) => { if (performance.now() - last > 700) fn(e); });
    },
    after(ms, fn) {
      const id = setTimeout(() => { cleanups.delete(off); fn(); }, ms);
      const off = () => { clearTimeout(id); cleanups.delete(off); };
      cleanups.add(off);
      return off;
    },
    // fn(dtSeconds, now) each frame until the returned function is called.
    loop(fn) {
      let id;
      let prev = performance.now();
      const off = () => { cancelAnimationFrame(id); id = 0; cleanups.delete(off); };
      const step = (now) => {
        const dt = clamp((now - prev) / 1000, 0, 0.1);
        prev = now;
        id = requestAnimationFrame(step);
        fn(dt, now);
      };
      id = requestAnimationFrame(step);
      cleanups.add(off);
      return off;
    },
    // Restarts a one-shot CSS animation class.
    flash(node, cls, ms = 600) {
      node.classList.remove(cls);
      node.getBoundingClientRect();
      node.classList.add(cls);
      stage.after(ms, () => node.classList.remove(cls));
    },
    button(key, fn, ghost = false) {
      const b = el("button", `btn${ghost ? " ghost" : ""} g-wide`);
      stage.bind(b, () => stage.t(key));
      stage.on(b, "click", fn);
      return b;
    },

    // On short screens the page text pushes the game down; bring all of it into view when play starts.
    reveal(node = root) {
      node.scrollIntoView({ block: "nearest", behavior: reducedMotion() ? "auto" : "smooth" });
    },
    sparkle(host = board, count = 26) {
      if (reducedMotion()) return;
      const box = el("div", "g-burst");
      box.setAttribute("aria-hidden", "true");
      for (let i = 0; i < count; i++) {
        const p = el("i", `g-c${i % 4}`);
        const angle = (i / count) * Math.PI * 2 + Math.random() * 0.4;
        const dist = 70 + Math.random() * 110;
        p.style.setProperty("--x", `${(Math.cos(angle) * dist).toFixed(0)}px`);
        p.style.setProperty("--y", `${(Math.sin(angle) * dist).toFixed(0)}px`);
        p.style.setProperty("--d", `${(Math.random() * 0.18).toFixed(2)}s`);
        box.append(p);
      }
      host.append(box);
      stage.after(1500, () => box.remove());
    },

    // The same ending in every game: stars, a happy line and a Continue button that reports once.
    win({ stars, line }) {
      if (won || !alive) return;
      won = true;
      stars = clamp(Math.round(stars), 1, 3);
      root.classList.add("is-won");
      how.hidden = status.hidden = actions.hidden = true;

      const row = el("div", "g-stars");
      row.setAttribute("role", "img");
      stage.bind(row, () => stage.t("stageStars", { n: stars }), "aria-label");
      for (let i = 0; i < 3; i++) {
        const s = shape(0);
        if (i < stars) s.classList.add("is-on");
        row.append(s);
      }
      const title = stage.bind(el("strong", "g-win-title"), () => stage.t(`stageWin${stars}`));
      const text = stage.bind(el("p", "g-win-line"), line);
      const next = stage.button("stageNext", () => {
        if (next.disabled) return;
        next.disabled = true;
        onSolved?.({ stars });
      });
      // Fingers may still be tapping the game; wait a moment before the button works.
      next.disabled = true;
      stage.after(500, () => { next.disabled = false; next.focus({ preventScroll: true }); });

      const panel = el("div", "g-win", row, title, text, next);
      panel.setAttribute("role", "status");
      root.append(panel);
      stage.sparkle(board, 34);
      stage.sound.good();
      stage.sound.buzz([60, 40, 60, 40, 140]);
      stage.reveal(panel);
    },

    setLang(next) {
      if (!alive || next === lang) return;
      lang = next;
      bindings.forEach((b) => b.run());
      langHooks.forEach((fn) => fn());
    },
    destroy() {
      alive = false;
      for (const off of [...cleanups]) off();
      root.remove();
    },
  };
  return stage;
}
