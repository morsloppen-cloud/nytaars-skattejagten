// Fireworks on a full-screen canvas, simple synthesised sound, vibration.
const COLOURS = ["#ffc94d", "#ff5d8f", "#4fe0b5", "#58b8ff", "#fdf6e3"];
const calm = matchMedia("(prefers-reduced-motion: reduce)");
let canvas, ctx, sparks = [], frame = 0, show = 0;

function tick() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  sparks = sparks.filter((s) => s.life > 0);
  ctx.lineCap = "round";
  for (const s of sparks) {
    const [px, py] = [s.x, s.y];
    s.vx *= 0.975; s.vy = s.vy * 0.975 + 0.045 * s.k;
    s.x += s.vx; s.y += s.vy; s.life -= s.fade;
    ctx.globalAlpha = Math.max(0, s.life);
    ctx.strokeStyle = s.colour; ctx.lineWidth = 2.6 * s.k;
    ctx.beginPath(); ctx.moveTo(px - s.vx * 1.6, py - s.vy * 1.6); ctx.lineTo(s.x, s.y); ctx.stroke();
  }
  frame = sparks.length || show ? requestAnimationFrame(tick) : 0;
}

export function burst(count = 1) {
  if (calm.matches) return;
  canvas ??= document.querySelector("#fx");
  ctx ??= canvas.getContext("2d");
  const k = Math.min(devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(innerWidth * k) || canvas.height !== Math.round(innerHeight * k)) {
    canvas.width = Math.round(innerWidth * k); canvas.height = Math.round(innerHeight * k);
  }
  for (let i = 0; i < count; i++) {
    setTimeout(() => {
      const x = canvas.width * (0.15 + Math.random() * 0.7), y = canvas.height * (0.12 + Math.random() * 0.38);
      const colour = COLOURS[Math.floor(Math.random() * COLOURS.length)], speed = (4 + Math.random() * 3) * k;
      for (let n = 0; n < 64; n++) {
        const a = (n / 64) * Math.PI * 2, v = speed * (n % 2 ? 1 : 0.62) * (0.9 + Math.random() * 0.2);
        sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, k, life: 1, fade: 0.011 + Math.random() * 0.008, colour: n % 7 ? colour : "#fff" });
      }
      if (!frame) frame = requestAnimationFrame(tick);
    }, i * 330);
  }
}
export function startShow() { if (!show) { burst(3); show = setInterval(() => burst(1), 900); } }
export function stopShow() { clearInterval(show); show = 0; }

let audio, enabled = true;
export const setSound = (on) => { enabled = on; };
/** Browsers only allow sound after a tap, so call this from tap handlers. */
export function wakeSound() {
  try {
    audio ??= new (window.AudioContext || window.webkitAudioContext)();
    if (audio.state !== "running") audio.resume().catch(() => {});
  } catch { /* no sound on this phone */ }
}
function tone(freq, ms = 200, type = "sine", delay = 0) {
  if (!enabled || !audio || audio.state !== "running") return;
  const t = audio.currentTime + delay / 1000, end = t + ms / 1000;
  const osc = audio.createOscillator(), gain = audio.createGain();
  osc.type = type; osc.frequency.value = freq;
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(0.22, t + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.0001, end);
  osc.connect(gain).connect(audio.destination);
  osc.start(t); osc.stop(end + 0.02);
}
export const sound = {
  tone: (freq, ms, type) => tone(freq, ms, type),
  good: () => [523, 659, 784].forEach((f, i) => tone(f, 220, "triangle", i * 90)),
  bad: () => [220, 175].forEach((f, i) => tone(f, 260, "triangle", i * 140)),
  fanfare: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => tone(f, i === 6 ? 700 : 190, "triangle", i * 150)),
  buzz: (pattern = 60) => { try { navigator.vibrate?.(pattern); } catch { /* unsupported */ } },
};
