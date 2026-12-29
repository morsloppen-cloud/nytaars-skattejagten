// Guess the word before all the New Year's rockets have gone out.
import { el, shuffle, rocket } from "./stage.js";

const AZ = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"];
const ALPHABET = { da: [...AZ, "Æ", "Ø", "Å"], en: AZ };

const strings = {
  da: {
    how: "Gæt ordet, før alle raketterne går ud.",
    left1: "1 raket tilbage!", left: "{n} raketter tilbage.",
    hit: "Ja! {l} er med.", miss: "{l} er ikke med.",
    lost: "Ordet var {w}. I får et nyt ord – og lidt hjælp.",
    again: "Nyt ord", free: "I får {n} bogstav gratis.", freeMany: "I får {n} bogstaver gratis.",
    win: "Ordet var {w}.", clue: "Ledetråd", word: "Ordet: {w}", blank: "tom",
  },
  en: {
    how: "Guess the word before all the rockets go out.",
    left1: "1 rocket left!", left: "{n} rockets left.",
    hit: "Yes! {l} is in it.", miss: "{l} is not in it.",
    lost: "The word was {w}. Here comes a new one – with a little help.",
    again: "New word", free: "You get {n} free letter.", freeMany: "You get {n} free letters.",
    win: "The word was {w}.", clue: "Clue", word: "The word: {w}", blank: "blank",
  },
};

function start(g, config) {
  const max = config.maxWrong ?? 7;
  const rounds = {}; // one word in play per language, so switching back keeps it
  const unused = {};
  let fails = 0;

  const rockets = el("div", "g-rockets");
  const row = Array.from({ length: max }, (_, i) => {
    const r = el("span", `g-mini g-c${i % 4}`, rocket());
    rockets.append(r);
    return r;
  });
  rockets.setAttribute("aria-hidden", "true");
  const clue = el("p", "g-clue");
  const word = el("div", "g-word");
  word.setAttribute("role", "img");
  const keys = el("div", "g-keys");
  g.board.append(rockets, clue, word);
  g.root.insertBefore(keys, g.actions);
  const again = g.button("again", () => { newRound(); draw(); });
  let keyOf = {};

  const letters = () => ALPHABET[g.lang] ?? AZ;
  const cur = () => rounds[g.lang];

  function newRound() {
    const lang = g.lang;
    row.forEach((n) => n.classList.remove("g-puff"));
    const list = config.words?.[lang]?.length ? config.words[lang] : config.words.en ?? config.words.da;
    if (!unused[lang]?.length) {
      const before = cur()?.entry;
      unused[lang] = shuffle(list.filter((w) => w !== before || list.length === 1));
    }
    const entry = unused[lang].pop();
    const text = [...String(entry.word).toLocaleUpperCase(lang)];
    const r = { entry, text, guessed: new Set(), wrong: 0, lost: false, free: 0 };
    // One free letter per failed word, from the front, but always leave something to guess.
    const distinct = [...new Set(text)].filter((c) => letters().includes(c));
    r.free = Math.min(fails, Math.max(0, distinct.length - 2));
    distinct.slice(0, r.free).forEach((c) => r.guessed.add(c));
    rounds[lang] = r;
    if (r.free) g.say(() => g.t(r.free === 1 ? "free" : "freeMany", { n: r.free }), "good");
    else sayLeft(r);
  }

  const leftText = (r) => (max - r.wrong === 1 ? g.t("left1") : g.t("left", { n: max - r.wrong }));
  const sayLeft = (r) => g.say(() => leftText(r));
  const isOpen = (r, c) => r.guessed.has(c) || !letters().includes(c);

  function buildKeys() {
    keyOf = {};
    keys.replaceChildren(...letters().map((c) => {
      const b = el("button", "g-key", c);
      g.on(b, "click", () => guess(c));
      keyOf[c] = b;
      return b;
    }));
  }

  function draw() {
    const r = cur();
    row.forEach((n, i) => n.classList.toggle("is-out", i >= max - r.wrong));
    g.bind(clue, () => `${g.t("clue")}: ${g.loc(r.entry.hint)}`);
    word.style.setProperty("--n", r.text.length);
    word.replaceChildren(...r.text.map((c) => {
      const open = isOpen(r, c);
      return el("span", `g-letter ${open ? "is-open" : r.lost ? "is-shown" : ""}`, open || r.lost ? c : "");
    }));
    word.setAttribute("aria-label", g.t("word", {
      w: r.text.map((c) => (isOpen(r, c) || r.lost ? c : g.t("blank"))).join(" "),
    }));
    for (const c in keyOf) {
      const used = r.guessed.has(c);
      keyOf[c].disabled = used;
      keyOf[c].classList.toggle("is-hit", used && r.text.includes(c));
      keyOf[c].classList.toggle("is-miss", used && !r.text.includes(c));
    }
    keys.hidden = r.lost;
    g.actions.replaceChildren(...(r.lost ? [again] : []));
  }

  function guess(c) {
    const r = cur();
    if (g.won || r.lost || r.guessed.has(c)) return;
    if (r.guessed.size === r.free) g.reveal();
    r.guessed.add(c);
    if (r.text.includes(c)) {
      const done = r.text.every((x) => isOpen(r, x));
      draw();
      r.text.forEach((x, i) => { if (x === c) word.children[i].classList.add("g-pop"); });
      if (done) {
        keys.hidden = true;
        rockets.classList.add("is-launched");
        const w = r.text.join("");
        g.win({ stars: fails ? 1 : r.wrong <= 3 ? 3 : 2, line: () => g.t("win", { w }) });
        return;
      }
      g.sound.tone(784, 130);
      g.say(() => g.t("hit", { l: c }), "good");
      return;
    }
    r.wrong++;
    g.sound.tone(180, 240, "triangle");
    g.sound.buzz(80);
    if (r.wrong >= max) {
      r.lost = true;
      fails++;
      g.sound.bad();
      const w = r.text.join("");
      g.say(() => g.t("lost", { w }), "bad");
      draw();
      again.focus({ preventScroll: true });
    } else {
      g.say(() => `${g.t("miss", { l: c })} ${leftText(r)}`, "bad");
      draw();
    }
    g.flash(row[max - r.wrong], "g-puff", 900);
  }

  g.on(document, "keydown", (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat || g.won) return;
    if (e.target instanceof Element && e.target.closest("input, textarea, select, dialog, [contenteditable]")) return;
    const c = e.key.length === 1 ? e.key.toLocaleUpperCase("da") : "";
    if (letters().includes(c)) guess(c);
  });
  g.onLang(() => {
    if (g.won) return;
    buildKeys();
    if (!cur()) newRound();
    else if (cur().lost) { const w = cur().text.join(""); g.say(() => g.t("lost", { w }), "bad"); }
    else sayLeft(cur());
    draw();
  });

  g.how("how");
  buildKeys();
  newRound();
  draw();
}

export default { strings, start };
