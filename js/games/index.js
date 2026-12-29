// Entry point for the six mini-games. See docs/CONTRACT.md.
import stopclock from "./stopclock.js";
import hangman from "./hangman.js";
import simon from "./simon.js";
import codelock from "./codelock.js";
import holdtogether from "./holdtogether.js";
import timeline from "./timeline.js";
import { createStage } from "./stage.js";

const GAMES = { stopclock, hangman, simon, codelock, holdtogether, timeline };

// The page may link games.css itself; otherwise load it as soon as this module is imported.
if (!document.querySelector('link[href*="games.css"]')) {
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = new URL("./games.css", import.meta.url).href;
  document.head.append(link);
}

export function mountGame(game, container, { config, lang, players, sound, onSolved }) {
  const def = GAMES[game];
  if (!def) throw new Error(`Unknown game: ${game}`);
  const stage = createStage(container, { name: game, strings: def.strings, lang, players, sound, onSolved });
  def.start(stage, config || {});
  return { destroy: stage.destroy, setLang: stage.setLang };
}
