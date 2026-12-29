// Four rockets, one per player. Watch the firework show, then repeat it - everybody presses only their own.
import { el, shape, rocket, shuffle } from "./stage.js";

const TONES = [392, 523, 659, 880];

const strings = {
  da: {
    how: "Se showet, og gentag det. Tryk kun på din egen raket!",
    ready: "Find hver jeres raket. Er alle klar?", start: "Start showet",
    watch: "Se godt efter …", go: "Jeres tur!", replay: "Vis igen",
    round: "Runde {a} af {b}", good: "Flot! Nu bliver det lidt længere.",
    miss: "Ups! Det var {name}, der skulle trykke. Se showet igen.",
    shorter: "Ups! Vi gør showet lidt kortere.",
    win: "Sikke et fyrværkeri – alle ramte plet!",
  },
  en: {
    how: "Watch the show, then repeat it. Only press your own rocket!",
    ready: "Find your own rocket. Is everyone ready?", start: "Start the show",
    watch: "Watch carefully …", go: "Your turn!", replay: "Show again",
    round: "Round {a} of {b}", good: "Great! Now it gets a bit longer.",
    miss: "Oops! It was {name}’s turn to press. Watch again.",
    shorter: "Oops! We’ll make the show a bit shorter.",
    win: "What a firework show – everyone hit the mark!",
  },
};

function start(g, config) {
  const lengths = config.lengths?.length ? config.lengths : [3, 4, 5];
  let round = 0;
  let roundMisses = 0;
  let misses = 0;
  let phase = "ready"; // ready | show | input | wait
  let at = 0;
  let pending = [];

  // One show that grows. The first four are all different, so every player gets a turn.
  const show = shuffle([0, 1, 2, 3]);
  while (show.length < Math.max(...lengths)) {
    const next = Math.floor(Math.random() * 4);
    if (next !== show.at(-1)) show.push(next);
  }

  const top = el("div", "g-simon-top");
  const label = el("span", "g-simon-round");
  const dots = el("span", "g-dots");
  dots.setAttribute("aria-hidden", "true");
  top.append(label, dots);
  const grid = el("div", "g-simon-grid");
  const pads = TONES.map((_, i) => {
    const name = el("span", "g-name", g.players[i % g.players.length]);
    const pad = el("button", `g-pad g-c${i}`, rocket(i), el("span", "g-tag", shape(i), name));
    g.press(pad, () => tap(i));
    grid.append(pad);
    return pad;
  });
  g.board.append(top, grid);
  const startBtn = g.button("start", () => { play(); g.reveal(); });
  const replayBtn = g.button("replay", () => { if (phase === "input") play(); }, true);
  g.actions.append(startBtn);

  const length = () => {
    const full = lengths[round];
    return Math.max(Math.min(2, full), full - Math.floor(roundMisses / 2));
  };
  const drawDots = () => dots.replaceChildren(...Array.from({ length: length() }, (_, i) => el("i", i < at ? "is-on" : "")));

  function later(ms, fn) { pending.push(g.after(ms, fn)); }

  function light(i, ms) {
    pads[i].classList.add("is-lit");
    g.sound.tone(TONES[i], ms);
    g.sound.buzz(30);
    later(ms, () => pads[i].classList.remove("is-lit"));
  }

  function quiet() {
    pending.forEach((off) => off());
    pending = [];
    pads.forEach((p) => p.classList.remove("is-lit", "is-hint"));
  }

  function play() {
    quiet();
    phase = "show";
    at = 0;
    grid.classList.add("is-show");
    g.bind(label, () => g.t("round", { a: round + 1, b: lengths.length }));
    drawDots();
    g.actions.replaceChildren(replayBtn);
    replayBtn.disabled = true;
    g.say("watch");
    const on = 560 + Math.min(misses, 3) * 80;
    const step = on + 240;
    show.slice(0, length()).forEach((p, i) => later(700 + i * step, () => light(p, on)));
    later(700 + length() * step, () => {
      phase = "input";
      grid.classList.remove("is-show");
      replayBtn.disabled = false;
      g.say("go", "good");
    });
  }

  function tap(i) {
    if (phase !== "input") return;
    if (i !== show[at]) return miss(show[at], i);
    quiet();
    light(i, 260);
    at++;
    drawDots();
    if (at < length()) return;
    if (round === lengths.length - 1) {
      phase = "wait";
      pads.forEach((p) => p.classList.add("is-lit"));
      g.win({ stars: misses === 0 ? 3 : misses <= 2 ? 2 : 1, line: () => g.t("win") });
      return;
    }
    phase = "wait";
    replayBtn.disabled = true;
    round++;
    roundMisses = 0;
    g.say("good", "good");
    later(280, () => g.sound.good());
    g.sparkle(grid, 18);
    later(1700, play);
  }

  function miss(expected, pressed) {
    phase = "wait";
    quiet();
    misses++;
    roundMisses++;
    replayBtn.disabled = true;
    g.sound.bad();
    g.sound.buzz(200);
    g.flash(pads[pressed], "g-shake");
    pads[expected].classList.add("is-hint");
    const shorter = roundMisses % 2 === 0 && lengths[round] - roundMisses / 2 >= 2;
    const name = g.players[expected % g.players.length];
    g.say(() => (shorter ? g.t("shorter") : g.t("miss", { name })), "bad");
    later(2400, play);
  }

  g.how("how");
  g.bind(label, () => g.t("round", { a: 1, b: lengths.length }));
  drawDots();
  g.say("ready");
}

export default { strings, start };
