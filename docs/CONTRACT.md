# Nytårsjagten 2026 – shared build contract

Static, installable, offline web app (no build step, no dependencies, plain ES modules, plain CSS).
Audience: 4 children + adults, walking outdoors on New Year's Eve 31 Dec 2026 in Denmark. One guest is
Italian and uses English. They usually share one phone; it may be dark, cold, and people wear gloves.
UI languages: `da` and `en`. Every user-facing string is `{ da: "...", en: "..." }`.
Total 20-40 min: ~1.5 km walk + 6 posts (about 3 min each) + a finale at home. NOT a pirate theme: New Year's Eve gala / fireworks.

## Flow
GPS arrival at a post opens it automatically. A post = 3-5 `stages` in order. Each solved post gives one
letter. Letters in order: T I V O L I (same word in Danish, English and Italian). They're shown shuffled at the
finale, where the group spells TIVOLI to unlock the treasure.
Posts and theme / game / letter:
1 the wooden pier at Bølling Sø (lake with a view; opens at the landward end of the pier) – "Nedtællingen begynder" – game `stopclock` – T
2 village green with picnic table – "Årets ord" – `hangman` – I
3 forest entrance – "Fyrværkeri-dirigenten" – `simon` – V
4 bend in a forest clearing – "Årets kodelås" – `codelock` – O
5 deepest in the forest – "Hold sammen" – `holdtogether` – L
6 forest edge – "Året på en snor" – `timeline` – I

## js/content.js (owner: content agent)
```js
export const POSTS = [{ id:1, letter:"T", name:L, place:L /*short "find this spot" hint*/, intro:L /*1-2 sentences*/, stages:[Stage,...] }, ...6];
export const RESERVE = { kids:[Quiz x4], adults:[Quiz x4] };  // swapped in after two wrong answers
export const FINALE = { intro:L, found:L, toast:L };
// L = {da,en}
Quiz = { type:"quiz", audience:"kids"|"adults"|"all", question:L, options:[L,L,L,L], correct:0-3, fact:L }
Dare = { type:"dare", title:L, text:L, seconds:number }   // small physical group exercise, no props
Game = { type:"game", game:"stopclock"|"hangman"|"simon"|"codelock"|"holdtogether"|"timeline", title:L, text:L, config:{...} }
```
Per post: 1 kids quiz, 1 adults quiz, 1 "all" quiz OR a dare (dares on 3 of the posts), and the game last.
Game configs:
- stopclock `{ target:10, tolerance:1.0, rounds:1 }`
- hangman `{ maxWrong:7, words:{ da:[{word,hint}], en:[{word,hint}] } }` at least 8 words per language, 5-10 letters, single words, A-Z + ÆØÅ, tied to 2026 or New Year; a failed word is replaced by a new one
- simon `{ lengths:[3,4,5] }`
- codelock `{ clues:[{ audience:"kids"|"adults", text:L, answer:0-9 } x4], hint:L }` four single-digit answers = the code
- holdtogether `{ pads:4, seconds:10, rounds:3 }`
- timeline `{ events:[{ text:L, date:"2026-MM-DD", when:L } x5] }` in correct chronological order; UI shuffles them

## js/games/index.js (owner: games agent)
```js
export function mountGame(game, container, { config, lang, players, sound, onSolved }) => { destroy(), setLang(lang) }
```
- `players`: array of 4 non-empty names (strings, untrusted: always textContent, never innerHTML).
- `sound`: `{ tone(freq, ms=200, type="sine"), good(), bad(), buzz(msOrPattern) }` – always present, may be silent.
- `onSolved({ stars: 1|2|3 })` is called exactly once. Never a dead end: a failure always allows a new try, and after repeated failure the game gets easier or gives a hint.
- each game its own file `js/games/<name>.js`; own strings in both languages; CSS in `js/games/games.css` (class prefix `g-`).
- container is the content column of a phone screen (320-430 px wide), min touch target 52 px, no hover reliance, no scrolling needed during active play when possible at 390x700 usable px, `prefers-reduced-motion` respected, `touch-action`/`user-select` handled, keyboard usable.
- `setLang` keeps the current progress (hangman may start a new word).
- `destroy` removes listeners, timers and animation frames.

## js/map (owner: map agent)
`assets/map.webp` drawn exactly to `BOUNDS` in `js/route.js` with a linear lat/lon mapping:
x = (lon-west)/(east-west), y = (north-lat)/(north-south). Icons: `assets/icon.svg`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`, `apple-touch-icon.png` (180).

## Design tokens (defined in styles.css by the app shell; use them, with these fallbacks)
Midnight gala: `--night:#0b1030` page, `--panel:#161d4a` card, `--line:#34408a`, `--ink:#fdf6e3` text, `--muted:#b9c0ea`,
`--gold:#ffc94d` primary, `--on-gold:#1d1503`, `--pink:#ff5d8f`, `--mint:#4fe0b5`, `--sky:#58b8ff`, `--bad:#ff7a6b`.
The four player colours in order: gold, pink, mint, sky. Always pair colour with a shape/name.
Fonts: `--display` (headings), `--body`. Buttons: classes `btn` (gold primary) and `btn ghost`. Radius 18px.
