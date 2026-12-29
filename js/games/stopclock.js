// Stop the clock at exactly 10.00 s. The digits hide after 3 s and everyone counts in their head.
import { el, clamp, shape } from "./stage.js";

const SHOW_FOR = 3;
const GIVE_UP = 3; // times the target

const strings = {
  da: {
    how: "Stop uret på præcis {t} sekunder.",
    ready: "Uret gemmer sig efter 3 sekunder. Tæl videre sammen!",
    start: "Start uret", stop: "STOP", again: "Prøv igen", nextRound: "Næste runde",
    seconds: "sekunder", counting: "Hold øje med uret …", hidden: "Tæl inde i hovedet!",
    early: "{d} sek. for tidligt.", late: "{d} sek. for sent.", spot: "Lige på sekundet!",
    wider: "Nu er det grønne felt større.",
    tip: "Tip: sig »en-og-tyve, to-og-tyve …« – ét tal pr. sekund.",
    forgot: "Uret løb fra jer. Prøv igen!", paused: "Uret blev afbrudt. Start forfra.",
    roundOk: "Ramt! {d} sek. ved siden af. Runde {a} af {b}.",
    win: "I stoppede på {v}. Det er {d} sek. fra målet.", winSpot: "I stoppede på {v}. Helt perfekt!",
  },
  en: {
    how: "Stop the clock at exactly {t} seconds.",
    ready: "The clock hides after 3 seconds. Keep counting together!",
    start: "Start the clock", stop: "STOP", again: "Try again", nextRound: "Next round",
    seconds: "seconds", counting: "Watch the clock …", hidden: "Count in your head!",
    early: "{d} s too early.", late: "{d} s too late.", spot: "Right on the second!",
    wider: "The green zone is bigger now.",
    tip: "Tip: say “one thousand, two thousand …” – one number per second.",
    forgot: "The clock ran away from you. Try again!", paused: "The clock was interrupted. Start again.",
    roundOk: "Hit! {d} s off. Round {a} of {b}.",
    win: "You stopped at {v}. That is {d} s from the target.", winSpot: "You stopped at {v}. Absolutely perfect!",
  },
};

function start(g, config) {
  const target = config.target ?? 10;
  const base = config.tolerance ?? 1;
  const rounds = config.rounds ?? 1;
  const span = Math.max(5, base * 4); // seconds shown on each side of the target on the scale

  let phase = "ready"; // ready | running | result
  let startedAt = 0;
  let misses = 0;
  let round = 1;
  let stopLoop = null;
  let stopClick = false;

  const digits = el("div", "g-clock-digits");
  const unit = g.bind(el("div", "g-clock-unit"), () => g.t("seconds"));
  const cover = el("div", "g-clock-cover");
  for (let i = 0; i < 9; i++) {
    const s = shape(0);
    s.classList.add(`g-c${i % 4}`);
    s.style.cssText = `left:${50 + 34 * Math.cos(i * 2.4) * (0.45 + (i % 3) * 0.27)}%;top:${50 + 34 * Math.sin(i * 2.4) * (0.45 + (i % 3) * 0.27)}%;animation-duration:${1.27 + (i % 5) * 0.31}s;animation-delay:-${i * 0.37}s`;
    cover.append(s);
  }
  const mark = el("span", "g-clock-q", "?");
  cover.append(mark);
  const orbit = el("div", "g-clock-orbit", el("i"));
  const dial = el("div", "g-clock", digits, unit, cover, orbit);
  dial.setAttribute("aria-hidden", "true");

  const zone = el("div", "g-scale-zone");
  const pins = el("div", "g-scale-pins");
  const goal = g.bind(el("b", "g-scale-goal"), () => g.number(target, 0));
  const scale = el("div", "g-scale", zone, pins, goal);
  scale.setAttribute("aria-hidden", "true");
  g.board.append(dial, scale);

  const big = el("button", "btn g-stopbtn");
  g.actions.append(big);

  const tolerance = () => Math.min(base + misses * 0.4, target * 0.4);
  const position = (v) => clamp(50 + ((v - target) / span) * 50, 2, 98);
  const drawZone = () => {
    const half = Math.min((tolerance() / span) * 50, 48);
    zone.style.left = `${50 - half}%`;
    zone.style.right = `${50 - half}%`;
  };
  const label = (key) => g.bind(big, () => g.t(key));
  let shown = 0;
  // Every character gets a box of its own, so the running digits do not wobble in a proportional font.
  const showDigits = (v) => {
    shown = v;
    const text = g.number(v);
    while (digits.childElementCount > text.length) digits.lastChild.remove();
    while (digits.childElementCount < text.length) digits.append(el("span"));
    [...text].forEach((c, i) => {
      const box = digits.children[i];
      if (box.textContent === c) return;
      box.textContent = c;
      box.classList.toggle("is-point", c === "." || c === ",");
    });
  };
  g.onLang(() => showDigits(shown));

  function run() {
    phase = "running";
    root("is-running");
    label("stop");
    g.reveal();
    g.say("counting");
    startedAt = performance.now();
    let angle = 0;
    let speed = 200;
    let nextChange = 0;
    let lastTick = 0;
    stopLoop = g.loop((dt, now) => {
      const t = Math.max(0, (now - startedAt) / 1000);
      if (t < SHOW_FOR) {
        showDigits(t);
        if (Math.floor(t) > lastTick) { lastTick = Math.floor(t); g.sound.tone(660, 70); }
      } else if (!dial.classList.contains("is-covered")) {
        dial.classList.add("is-covered");
        g.say("hidden");
        g.sound.tone(330, 160, "triangle");
      }
      // The spark keeps moving, but at a random pace so it cannot be used as a clock.
      if (now > nextChange) {
        speed = (90 + Math.random() * 330) * (Math.random() < 0.3 ? -1 : 1);
        nextChange = now + 350 + Math.random() * 1100;
      }
      angle += speed * dt;
      orbit.style.transform = `rotate(${angle.toFixed(1)}deg)`;
      if (t > target * GIVE_UP) abort("forgot");
    });
  }

  function root(cls) {
    g.root.classList.remove("is-running", "is-result");
    dial.classList.remove("is-covered", "is-good", "is-bad");
    if (cls) g.root.classList.add(cls);
  }

  function lock(key) {
    label(key);
    big.disabled = true;
    g.after(700, () => { big.disabled = false; });
  }

  function abort(reason) {
    stopLoop?.();
    phase = "ready";
    root();
    showDigits(0);
    lock("start");
    g.say(reason, "bad");
  }

  function stop() {
    // Judge exactly what is shown, rounded to hundredths.
    const v = Math.round((performance.now() - startedAt) / 10) / 100;
    if (v < 0.5) return; // a bouncing finger from the start tap
    stopLoop();
    phase = "result";
    root("is-result");
    showDigits(v);
    const d = Math.round(Math.abs(v - target) * 100) / 100;
    const ok = d <= tolerance() + 1e-9;
    const pin = el("i", `g-scale-pin ${ok ? "is-good" : "is-bad"}`);
    pin.style.left = `${position(v)}%`;
    pins.querySelectorAll(".is-new").forEach((p) => p.classList.remove("is-new"));
    pin.classList.add("is-new");
    pins.append(pin);
    dial.classList.add(ok ? "is-good" : "is-bad");

    if (!ok) {
      misses++;
      g.sound.bad();
      g.sound.buzz(200);
      g.flash(dial, "g-shake");
      g.after(500, drawZone);
      const m = misses;
      g.say(() => `${g.t(v < target ? "early" : "late", { d: g.number(d) })} ${g.t(m >= 3 ? "tip" : "wider")}`, "bad");
      lock("again");
    } else if (round < rounds) {
      const a = round++;
      g.sound.good();
      g.sound.buzz(60);
      g.say(() => g.t("roundOk", { d: g.number(d), a, b: rounds }), "good");
      lock("nextRound");
    } else {
      g.win({
        stars: misses === 0 ? 3 : misses <= 2 ? 2 : 1,
        line: () => g.t(d < 0.005 ? "winSpot" : "win", { v: g.number(v), d: g.number(d) }),
      });
    }
  }

  // STOP must react when the finger lands; the click that follows must not start a new try.
  g.on(big, "pointerdown", (e) => {
    stopClick = false;
    if (e.button > 0 || phase !== "running") return;
    stopClick = true;
    stop();
  });
  g.on(big, "keydown", (e) => {
    stopClick = false;
    if (e.repeat) e.preventDefault();
  });
  g.on(big, "click", () => {
    if (stopClick) { stopClick = false; return; }
    if (g.won || big.disabled) return;
    if (phase === "running") stop();
    else run();
  });
  g.on(document, "visibilitychange", () => { if (document.hidden && phase === "running") abort("paused"); });

  g.bind(g.root.querySelector(".g-how"), () => g.t("how", { t: g.number(target, Number.isInteger(target) ? 0 : 1) }));
  g.say("ready");
  label("start");
  showDigits(0);
  drawZone();
}

export default { strings, start };
