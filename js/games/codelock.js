// Four clues, four digits: two answers from the children, two from the adults.
import { el, svg, shape } from "./stage.js";

const strings = {
  da: {
    how: "Løs de fire ledetråde, og drej tallene på plads.",
    ready: "Hver ledetråd giver ét tal.", check: "Åbn låsen",
    kids: "Børn", adults: "Voksne", all: "Alle",
    none: "Ingen af tallene er rigtige endnu.", count1: "1 af {n} tal er rigtigt.", count: "{c} af {n} tal er rigtige.",
    which: "De grønne tal er rigtige.", gift: "I får et tal af os.",
    same: "Den kode har I lige prøvet. Skift et tal først.",
    hint: "Hint", up: "Tal {n}: op", down: "Tal {n}: ned", digit: "Tal {n}",
    win: "Klik! Koden var {c}.",
  },
  en: {
    how: "Solve the four clues and turn the digits into place.",
    ready: "Each clue gives one digit.", check: "Open the lock",
    kids: "Kids", adults: "Adults", all: "Everyone",
    none: "None of the digits are right yet.", count1: "1 of {n} digits is right.", count: "{c} of {n} digits are right.",
    which: "The green digits are right.", gift: "Here is one digit from us.",
    same: "You just tried that code. Change a digit first.",
    hint: "Hint", up: "Digit {n}: up", down: "Digit {n}: down", digit: "Digit {n}",
    win: "Click! The code was {c}.",
  },
};

function start(g, config) {
  const clues = config.clues;
  const n = clues.length;
  const value = clues.map(() => 0);
  const locked = clues.map(() => false);
  let misses = 0;
  let last = "";

  const cards = clues.map((c, i) => {
    const who = ["kids", "adults"].includes(c.audience) ? c.audience : "all";
    const text = g.bind(el("span", "g-clue-text"), () => g.loc(c.text));
    const badge = g.bind(el("span", `g-badge is-${who}`), () => g.t(who));
    return el("li", `g-clue-card g-c${i % 4}`, el("span", "g-clue-n", shape(i)), el("div", "g-clue-main", badge, text));
  });
  const list = el("ol", "g-clues", ...cards);

  const wheels = clues.map((_, i) => {
    const digit = el("div", "g-digit", el("span", "", "0"));
    digit.tabIndex = 0;
    digit.setAttribute("role", "spinbutton");
    digit.setAttribute("aria-valuemin", 0);
    digit.setAttribute("aria-valuemax", 9);
    g.bind(digit, () => g.t("digit", { n: i + 1 }), "aria-label");
    const arrow = (dir) => {
      const b = el("button", "g-turn", svg("svg", { viewBox: "0 0 24 14", "aria-hidden": "true" },
        svg("path", { d: dir > 0 ? "M3 11.500L12 3l9 8.500" : "M3 2.500L12 11l9-8.500" })));
      b.tabIndex = -1;
      g.bind(b, () => g.t(dir > 0 ? "up" : "down", { n: i + 1 }), "aria-label");
      g.on(b, "click", () => turn(i, dir));
      return b;
    };
    g.on(digit, "keydown", (e) => {
      if (e.key === "ArrowUp") turn(i, 1);
      else if (e.key === "ArrowDown") turn(i, -1);
      else if (/^\d$/.test(e.key)) {
        set(i, Number(e.key));
        wheels.slice(i + 1).find((_, k) => !locked[i + 1 + k])?.digit.focus();
      } else if (e.key === "Enter") { check(); }
      else return;
      e.preventDefault();
    });
    g.on(digit, "focus", () => point(i));
    const up = arrow(1);
    const down = arrow(-1);
    return { digit, node: el("div", `g-wheel g-c${i % 4}`, shape(i), up, digit, down), buttons: [up, down] };
  });

  const shackle = svg("svg", { viewBox: "0 0 80 40", class: "g-shackle", "aria-hidden": "true" },
    svg("path", { d: "M14 42V32a26 26 0 0 1 52 0v10" }));
  const lockBox = el("div", "g-lock", shackle, el("div", "g-wheels", ...wheels.map((w) => w.node)));
  const hint = el("p", "g-hint");
  hint.hidden = true;
  g.board.append(list, hint, lockBox);

  const checkBtn = g.button("check", () => check());
  g.actions.append(checkBtn);

  function point(i) {
    cards.forEach((c, k) => c.classList.toggle("is-active", k === i));
  }

  function set(i, v, dir = 1) {
    if (g.won || locked[i]) return;
    value[i] = v;
    const span = el("span", dir > 0 ? "g-roll-up" : "g-roll-down", String(v));
    wheels[i].digit.replaceChildren(span);
    wheels[i].digit.setAttribute("aria-valuenow", v);
  }

  function turn(i, dir) {
    if (g.won || locked[i]) return;
    point(i);
    set(i, (value[i] + dir + 10) % 10, dir);
    g.sound.tone(500 + value[i] * 30, 40, "square");
    g.sound.buzz(12);
  }

  function lockDigit(i) {
    locked[i] = true;
    wheels[i].node.classList.add("is-locked");
    wheels[i].buttons.forEach((b) => { b.disabled = true; });
    cards[i].classList.add("is-done");
  }

  function check() {
    if (g.won) return;
    const code = value.join("");
    const right = clues.map((c, i) => c.answer === value[i]);
    const count = right.filter(Boolean).length;
    if (count === n) {
      point(-1);
      right.forEach((_, i) => lockDigit(i));
      lockBox.classList.add("is-open");
      g.win({ stars: misses === 0 ? 3 : misses <= 2 ? 2 : 1, line: () => g.t("win", { c: code }) });
      return;
    }
    if (code === last) { g.say("same"); return; }
    misses++;
    g.sound.bad();
    g.sound.buzz(200);
    g.flash(lockBox, "g-shake");

    if (misses >= 2 && config.hint && hint.hidden) {
      hint.hidden = false;
      g.bind(hint, () => `${g.t("hint")}: ${g.loc(config.hint)}`);
    }
    if (misses >= 3) right.forEach((ok, i) => ok && lockDigit(i));
    // From the fifth miss on, one more digit is given away each time.
    const gift = misses >= 5 ? right.indexOf(false) : -1;
    if (gift >= 0) { set(gift, clues[gift].answer); lockDigit(gift); }
    last = value.join("");

    const m = misses;
    g.say(() => {
      const parts = [count === 0 ? g.t("none") : g.t(count === 1 ? "count1" : "count", { c: count, n })];
      if (gift >= 0) parts.push(g.t("gift"));
      else if (m >= 3 && count) parts.push(g.t("which"));
      return parts.join(" ");
    }, "bad");
    if (locked.every(Boolean)) { last = ""; g.after(900, check); }
  }

  wheels.forEach((w) => w.digit.setAttribute("aria-valuenow", 0));
  g.how("how");
  g.say("ready");
}

export default { strings, start };
