import { BOUNDS } from "./route.js";
import { project, unproject } from "./geo.js";

const NS = "http://www.w3.org/2000/svg";
const aspect = ((BOUNDS.east - BOUNDS.west) * Math.cos((((BOUNDS.north + BOUNDS.south) / 2) * Math.PI) / 180)) / (BOUNDS.north - BOUNDS.south);
const W = 1000, H = Math.round(W / aspect);
const MAX_ZOOM = 5;

/** Pannable, zoomable map picture with markers and lines placed by GPS coordinates. */
export function createMap(root, { alt, onTap, onUserMove }) {
  root.classList.add("map");
  root.replaceChildren();
  const layer = document.createElement("div");
  layer.className = "map-layer";
  const img = new Image();
  img.src = "./assets/map.webp";
  img.alt = alt;
  img.draggable = false;
  const svg = document.createElementNS(NS, "svg");
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
  svg.setAttribute("aria-hidden", "true");
  const pins = document.createElement("div");
  layer.append(img, svg, pins);
  root.append(layer);

  let view = { k: 1, x: 0, y: 0 }, base = { w: 1, h: 1 }, lastFocus = null, padBottom = 0;
  const pointers = new Map();
  let gesture = null;

  function apply(smooth) {
    const { clientWidth: vw, clientHeight: vh } = root;
    const w = base.w * view.k, h = base.h * view.k;
    view.x = Math.min(0, Math.max(vw - w, view.x));
    view.y = Math.min(0, Math.max(vh - padBottom - h, view.y));
    layer.classList.toggle("smooth", Boolean(smooth));
    layer.style.transform = `translate(${view.x}px,${view.y}px) scale(${view.k})`;
    layer.style.setProperty("--inv", 1 / view.k);
    svg.style.setProperty("--line", `${(W / base.w) / view.k}`);
  }
  function resize() {
    const vw = root.clientWidth, vh = root.clientHeight;
    if (!vw || !vh) return;
    const w = Math.max(vw, vh * aspect); // always cover the screen
    base = { w, h: w / aspect };
    layer.style.width = `${base.w}px`;
    layer.style.height = `${base.h}px`;
    if (lastFocus) focus(lastFocus, false); else apply();
  }
  function zoomAt(px, py, k) {
    k = Math.min(MAX_ZOOM, Math.max(1, k));
    view.x = px - ((px - view.x) / view.k) * k;
    view.y = py - ((py - view.y) / view.k) * k;
    view.k = k;
  }
  function focus(points, smooth = true) {
    lastFocus = points;
    const vw = root.clientWidth - 58, vh = root.clientHeight - padBottom; // 58 px: the buttons on the right
    if (vw < 1 || !points.length) return;
    const ps = points.map((p) => project(p));
    const xs = ps.map((p) => p.x * base.w), ys = ps.map((p) => p.y * base.h);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const margin = 48;
    view.k = Math.min(3.2, Math.max(1, Math.min((vw - margin * 2) / Math.max(1, x1 - x0), (vh - margin * 2) / Math.max(1, y1 - y0))));
    view.x = vw / 2 - ((x0 + x1) / 2) * view.k;
    view.y = vh / 2 - ((y0 + y1) / 2) * view.k;
    apply(smooth);
  }
  const local = (e) => { const r = root.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const spread = () => { const [a, b] = [...pointers.values()]; return { d: Math.hypot(a[0] - b[0], a[1] - b[1]) || 1, x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 }; };

  root.addEventListener("pointerdown", (e) => {
    if (e.target.closest("button,a")) return;
    pointers.set(e.pointerId, local(e));
    root.setPointerCapture(e.pointerId);
    gesture = pointers.size === 1 ? { start: local(e), moved: false } : { ...gesture, moved: true, pinch: pointers.size === 2 ? spread() : null };
  });
  root.addEventListener("pointermove", (e) => {
    if (!pointers.has(e.pointerId)) return;
    const before = pointers.get(e.pointerId), now = local(e);
    pointers.set(e.pointerId, now);
    if (pointers.size === 2 && gesture.pinch) {
      const s = spread();
      view.x += s.x - gesture.pinch.x; view.y += s.y - gesture.pinch.y;
      zoomAt(s.x, s.y, view.k * (s.d / gesture.pinch.d));
      gesture.pinch = s;
    } else if (pointers.size === 1) {
      if (!gesture.moved && Math.hypot(now[0] - gesture.start[0], now[1] - gesture.start[1]) < 8) return;
      gesture.moved = true;
      view.x += now[0] - before[0]; view.y += now[1] - before[1];
    }
    lastFocus = null;
    onUserMove?.();
    apply();
  });
  const release = (e) => {
    if (!pointers.delete(e.pointerId)) return;
    if (e.type === "pointerup" && gesture && !gesture.moved && !pointers.size) {
      const [px, py] = local(e);
      onTap?.(unproject({ x: (px - view.x) / view.k / base.w, y: (py - view.y) / view.k / base.h }));
    }
    if (gesture) gesture.pinch = pointers.size === 2 ? spread() : null;
  };
  root.addEventListener("pointerup", release);
  root.addEventListener("pointercancel", release);
  root.addEventListener("wheel", (e) => {
    e.preventDefault();
    zoomAt(...local(e), view.k * Math.exp(-e.deltaY * 0.0015));
    lastFocus = null; onUserMove?.(); apply();
  }, { passive: false });
  const observer = new ResizeObserver(resize);
  observer.observe(root);
  resize();

  return {
    focus,
    setPadding(px) { padBottom = px; if (lastFocus) focus(lastFocus, false); else apply(); },
    zoomBy(f) { zoomAt(root.clientWidth / 2, (root.clientHeight - padBottom) / 2, view.k * f); lastFocus = null; onUserMove?.(); apply(true); },
    /** lines: [{ cls, points }] ; markers: [{ cls, at, text, metres }] */
    draw(lines, markers) {
      svg.replaceChildren(...lines.filter((l) => l.points.length > 1).map((l) => {
        const el = document.createElementNS(NS, "polyline");
        el.setAttribute("points", l.points.map((p) => { const q = project(p); return `${(q.x * W).toFixed(1)},${(q.y * H).toFixed(1)}`; }).join(" "));
        el.setAttribute("class", l.cls);
        return el;
      }));
      pins.replaceChildren(...markers.map((m) => {
        const el = document.createElement("div");
        const { x, y } = project(m.at);
        el.className = `pin ${m.cls}`;
        el.style.left = `${x * 100}%`;
        el.style.top = `${y * 100}%`;
        if (m.text) { const s = document.createElement("span"); s.textContent = m.text; el.append(s); }
        return el;
      }));
    },
    destroy() { observer.disconnect(); root.replaceChildren(); },
  };
}
