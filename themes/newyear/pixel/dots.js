/* Drawing with dots: a small picture is a field of colours, nothing is ever half covered. Every form is laid down dot by dot, gets its shadow below on the right, its light above on the left, and a dark line round it */
class Dots {
  constructor(w, h) { this.w = w; this.h = h; this.d = new Array(w * h).fill(null); }
  set(x, y, c) { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < this.w && y < this.h) this.d[y * this.w + x] = c; return this; }
  get(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h ? this.d[y * this.w + x] : null; }
  each(f) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) { const c = f(x, y, this.d[y * this.w + x]); if (c !== undefined) this.d[y * this.w + x] = c; } return this; }
  /* an ellipse. x, y: its middle in dots (.5 is the middle of a dot); only: paint only where something is already */
  ell(x, y, rx, ry, c, only) { for (let v = Math.floor(y - ry); v <= y + ry; v++) for (let u = Math.floor(x - rx); u <= x + rx; u++) { const a = (u + .5 - x) / rx, b = (v + .5 - y) / ry; if (a * a + b * b <= 1 && (!only || this.get(u, v))) this.set(u, v, typeof c === "function" ? c(u, v) : c); } return this; }
  rect(x, y, w, h, c, only) { for (let v = y; v < y + h; v++) for (let u = x; u < x + w; u++) if (!only || this.get(u, v)) this.set(u, v, c); return this; }
  poly(p, c, only) { const y0 = Math.floor(Math.min(...p.map(q => q[1]))), y1 = Math.ceil(Math.max(...p.map(q => q[1]))); for (let v = y0; v < y1; v++) { const at = []; p.forEach(([x, y], i) => { const [u, w] = p[(i + 1) % p.length]; if ((y <= v + .5) !== (w <= v + .5)) at.push(x + (v + .5 - y) / (w - y) * (u - x)); }); at.sort((a, b) => a - b); for (let i = 0; i + 1 < at.length; i += 2) for (let u = Math.ceil(at[i] - .5); u + .5 <= at[i + 1]; u++) if (!only || this.get(u, v)) this.set(u, v, typeof c === "function" ? c(u, v) : c); } return this; }
  line(x0, y0, x1, y1, c, only) { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) { const x = Math.round(x0 + (x1 - x0) * i / n), y = Math.round(y0 + (y1 - y0) * i / n); if (!only || this.get(x, y)) this.set(x, y, c); } return this; }
  path(p, c, only) { for (let i = 1; i < p.length; i++) this.line(...p[i - 1], ...p[i], c, only); return this; }
  /* letters stand for colours; a dot or a space leaves what is there */
  text(x, y, rows, ink) { rows.forEach((r, v) => [...r].forEach((q, u) => { if (ink[q] !== undefined) this.set(x + u, y + v, ink[q]); })); return this; }
  /* a line round everything that is there */
  rim(c, corners) { const add = []; for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) if (!this.get(x, y) && (this.get(x - 1, y) || this.get(x + 1, y) || this.get(x, y - 1) || this.get(x, y + 1) || corners && (this.get(x - 1, y - 1) || this.get(x + 1, y - 1) || this.get(x - 1, y + 1) || this.get(x + 1, y + 1)))) add.push(y * this.w + x); add.forEach(i => this.d[i] = c); return this; }
  put(q, x, y, flip) { for (let v = 0; v < q.h; v++) for (let u = 0; u < q.w; u++) { const c = q.get(flip ? q.w - 1 - u : u, v); if (c) this.set(x + u, y + v, c); } return this; }
  /* swaps colours */
  as(map) { const q = new Dots(this.w, this.h); q.d = this.d.map(c => map[c] || c); return q; }
}
const dots = (w, h, f) => { const q = new Dots(w, h); f(q); return q; };
/* a thing of its own on a larger picture, with its own line round it */
const own = (to, x, y, w, h, ink, f) => { const q = new Dots(w, h); f(q); if (ink) q.rim(ink); to.put(q, x, y); return q; };
