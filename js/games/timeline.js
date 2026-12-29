// Hang five events from 2026 on the string, from January to December.
import { el, shuffle, reducedMotion } from "./stage.js";

const strings = {
  da: {
    how: "Hvad skete først i 2026? Tryk på kortene i rækkefølge.",
    ready: "Tryk på det, der skete først.", next: "Hvad kom så?", full: "Er I enige? Tryk igen på et kort for at tage det ned.",
    check: "Tjek rækkefølgen", first: "Først på året", last: "Sidst på året",
    some1: "1 kort hænger rigtigt. Prøv resten igen.", some: "{c} kort hænger rigtigt. Prøv resten igen.",
    none: "Ikke helt. Prøv en anden rækkefølge.", gift: "Vi hængte et kort op for jer.",
    win: "Sådan så 2026 ud!",
  },
  en: {
    how: "What happened first in 2026? Tap the cards in order.",
    ready: "Tap the one that happened first.", next: "What came next?", full: "All agreed? Tap a card again to take it down.",
    check: "Check the order", first: "Early in the year", last: "Late in the year",
    some1: "1 card is in the right place. Try the rest again.", some: "{c} cards are in the right place. Try the rest again.",
    none: "Not quite. Try another order.", gift: "We put one card up for you.",
    win: "That was 2026!",
  },
};

function start(g, config) {
  const events = config.events;
  const n = events.length;
  const slots = Array(n).fill(-1);
  const locked = Array(n).fill(false);
  let misses = 0;
  let quietUntil = 0;

  let pool = shuffle(events.map((_, i) => i));
  if (pool.every((v, i) => v === i)) pool = [...pool.slice(1), pool[0]];

  const cards = events.map((ev, i) => {
    const when = g.bind(el("span", "g-when"), () => g.loc(ev.when));
    when.hidden = true;
    const card = el("button", "g-event", g.bind(el("span", "g-event-text"), () => g.loc(ev.text)), when);
    g.on(card, "click", () => tap(i));
    return { card, when };
  });

  const holes = slots.map((_, i) => {
    const empty = el("span", "g-slot-empty");
    if (i === 0) g.bind(empty, () => g.t("first"));
    if (i === n - 1) g.bind(empty, () => g.t("last"));
    return el("li", "g-slot", el("span", "g-bead", String(i + 1)), empty);
  });
  const string = el("ol", "g-string", ...holes);
  const poolBox = el("div", "g-pool");
  g.board.append(string, poolBox);
  const checkBtn = g.button("check", check);

  function draw(animate = true) {
    const before = cards.map(({ card }) => (card.isConnected ? card.getBoundingClientRect() : null));
    const focused = cards.some(({ card }) => card === document.activeElement);
    holes.forEach((hole, s) => {
      const i = slots[s];
      hole.classList.toggle("is-full", i >= 0);
      hole.classList.toggle("is-locked", locked[s]);
      const card = i >= 0 ? cards[i].card : null;
      if (hole.children[2] !== card) {
        hole.children[2]?.remove();
        if (card) hole.append(card);
      }
      if (card) card.disabled = locked[s];
    });
    const rest = pool.filter((i) => !slots.includes(i));
    rest.forEach((i) => { cards[i].card.disabled = false; });
    poolBox.replaceChildren(...rest.map((i) => cards[i].card));
    poolBox.hidden = !rest.length;
    holes.forEach((h, s) => h.classList.toggle("is-next", s === slots.indexOf(-1)));
    g.actions.replaceChildren(...(rest.length || g.won ? [] : [checkBtn]));
    if (focused) (rest.length ? cards[rest[0]].card : checkBtn).focus({ preventScroll: true });

    if (!animate || reducedMotion()) return;
    cards.forEach(({ card }, i) => {
      const a = before[i];
      const b = card.getBoundingClientRect();
      if (!a || (Math.abs(a.top - b.top) < 1 && Math.abs(a.left - b.left) < 1)) return;
      card.animate(
        [{ transform: `translate(${a.left - b.left}px, ${a.top - b.top}px)` }, { transform: "none" }],
        { duration: 280, easing: "cubic-bezier(.2,.8,.3,1)" },
      );
    });
  }

  function tap(i) {
    const now = performance.now();
    if (g.won || now < quietUntil) return; // cards are still flying
    const s = slots.indexOf(i);
    if (s >= 0) {
      if (locked[s]) return;
      slots[s] = -1;
      g.sound.tone(300, 80);
    } else {
      const free = slots.indexOf(-1);
      slots[free] = i;
      g.sound.tone(440 + free * 90, 100);
    }
    g.sound.buzz(15);
    quietUntil = now + 260;
    draw();
    g.say(slots.includes(-1) ? (slots.every((v) => v < 0) ? "ready" : "next") : "full");
  }

  // Two events on the same date may hang in either order.
  const fits = (s) => events[slots[s]].date === events[s].date;

  function check() {
    if (g.won || slots.includes(-1)) return;
    const right = slots.map((_, s) => fits(s));
    if (right.every(Boolean)) {
      right.forEach((_, s) => { locked[s] = true; });
      cards.forEach(({ when }) => { when.hidden = false; });
      g.win({ stars: misses === 0 ? 3 : misses === 1 ? 2 : 1, line: () => g.t("win") });
      draw(false);
      return;
    }
    misses++;
    const count = right.filter(Boolean).length;
    right.forEach((ok, s) => { if (ok) locked[s] = true; else slots[s] = -1; });
    // From the second miss on, one more card is hung up as help.
    let gift = false;
    if (misses >= 2) {
      const s = locked.indexOf(false);
      const card = events.findIndex((ev, i) => ev.date === events[s].date && !slots.includes(i));
      slots[s] = card;
      locked[s] = true;
      gift = true;
    }
    g.sound.bad();
    g.sound.buzz(200);
    quietUntil = performance.now() + 300;
    draw();
    g.say(() => {
      const text = count === 0 ? g.t("none") : g.t(count === 1 ? "some1" : "some", { c: count });
      return gift ? `${text} ${g.t("gift")}` : text;
    }, "bad");
  }

  g.how("how");
  g.say("ready");
  draw(false);
}

export default { strings, start };
