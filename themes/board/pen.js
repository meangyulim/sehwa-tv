/* A piece of chalk. Everything on the board is written as strokes: a middle line, a width, a pressure, a colour, and the second at which the hand gets there.
   The board is 100 high; its middle is 0, 0; x to the right, y up. */
const INKS = [[244, 241, 230], [248, 218, 118], [245, 160, 166], [150, 202, 234], [164, 216, 158], [244, 178, 118], [198, 178, 232], [150, 164, 154],
  [232, 98, 92], [240, 146, 72], [246, 212, 82], [176, 210, 92], [92, 184, 112], [78, 184, 178], [92, 156, 222], [98, 116, 206], [156, 112, 202], [214, 100, 164]].map(c => c.map(v => v / 255));      // 0 white 1 yellow 2 pink 3 blue 4 green 5 orange 6 violet 7 dim; 8 to 17: the ten hues of the colour circle
const STEP = 8;                                               // numbers for each corner: x, y, across, along, when, red green blue in one, pressure, width
class Pen {
  constructor(boil = 0) { this.v = []; this.words = []; this.t = 0; this.pace = 46; this.ink = 0; this.w = .42; this.p = .95; this.boil = boil; this.n = 0; this.hand = boil ? .10 : .16; }
  /* a hand is never quite steady */
  shake(i, k) { const s = Math.sin((this.n * 7.13 + i * .19 + k * 41.7 + this.boil * 13.7)) + .6 * Math.sin(this.n * 3.7 + i * .47 + k * 17.1 + this.boil * 5.3); return s * this.hand; }
  line(pts, o = {}) {
    const w = (o.w || this.w) / 2, p = o.p === undefined ? this.p : o.p, ink = o.ink === undefined ? this.ink : o.ink, pace = o.pace || this.pace, L = pts.length, hand = o.hand === undefined ? 1 : o.hand, q = this.v; if (L < 2) return this; this.n++;
    const P = hand ? pts.map((a, i) => [a[0] + this.shake(i, 0) * hand, a[1] + this.shake(i, 1) * hand]) : pts; let run = 0, t = this.t, last = null;
    for (let i = 0; i < L; i++) {
      const a = P[Math.max(0, i - 1)], b = P[i], c = P[Math.min(L - 1, i + 1)]; let dx = c[0] - a[0], dy = c[1] - a[1]; const n = Math.hypot(dx, dy) || 1, d = i ? Math.hypot(b[0] - a[0], b[1] - a[1]) : 0; dx /= n; dy /= n; run += d; t += d / pace;
      const k = o.taper ? Math.min(1, Math.min(i, L - 1 - i) / (L * .18) + .25) : 1, hue = typeof ink === "function" ? ink(i / (L - 1)) : ink, now = [[b[0] - dy * w * k, b[1] + dx * w * k, -1, run], [b[0] + dy * w * k, b[1] - dx * w * k, 1, run]].map(e => [...e, t, hue, p, w * 2]);
      if (last) q.push(...last[0], ...last[1], ...now[0], ...now[0], ...last[1], ...now[1]); last = now;
    } this.t = t + (o.lift === undefined ? .14 : o.lift); return this;
  }
  seg(x0, y0, x1, y1, o) { const n = Math.max(2, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 6) + 1); return this.line([...Array(n)].map((_, i) => [x0 + (x1 - x0) * i / (n - 1), y0 + (y1 - y0) * i / (n - 1)]), o); }
  curve(f, a, b, n, o) { return this.line([...Array(n + 1)].map((_, i) => f(a + (b - a) * i / n)), o); }
  arc(x, y, r, a = 0, b = 360, o = {}) { const ry = o.ry || r, n = o.n || Math.max(8, Math.ceil(Math.abs(b - a) / 360 * (10 + r * 3.2))); return this.curve(q => [x + r * Math.cos(q * Math.PI / 180), y + ry * Math.sin(q * Math.PI / 180)], a, b, n, o); }
  poly(pts, o) { return this.line(pts.concat([pts[0]]), o); }
  dash(pts, on, off, o = {}) { let left = on, draw = true, part = [pts[0]]; for (let i = 1; i < pts.length; i++) { let a = pts[i - 1]; const b = pts[i]; for (;;) { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); if (d < left) { left -= d; if (draw) part.push(b); break; } const k = left / d, m = [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k]; if (draw) { part.push(m); this.line(part, Object.assign({ lift: .03 }, o)); } draw = !draw; left = draw ? on : off; part = [m]; a = m; } } if (draw && part.length > 1) this.line(part, o); return this; }
  arrow(x0, y0, x1, y1, o = {}) { this.seg(x0, y0, x1, y1, Object.assign({}, o, { lift: .03 })); return this.head(x1, y1, Math.atan2(y1 - y0, x1 - x0), o); }
  head(x, y, a, o = {}) { const s = o.size || 1.7; return this.line([[x - s * Math.cos(a - .45), y - s * Math.sin(a - .45)], [x, y], [x - s * Math.cos(a + .45), y - s * Math.sin(a + .45)]], o); }
  dot(x, y, r, o = {}) { return this.curve(k => [x + r * k * .72 * Math.cos(k * 15), y + r * k * .72 * Math.sin(k * 15)], 0, 1, 16, Object.assign({ w: r * .8, hand: 0, pace: 24 }, o)); }
  /* the broad side of the chalk, stroke beside stroke, inside an outline */
  shade(pts, o = {}) {
    const a = (o.turn === undefined ? 58 : o.turn) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), q = pts.map(p => [p[0] * c + p[1] * s, -p[0] * s + p[1] * c]), ys = q.map(p => p[1]), gap = o.gap || 1.1, lo = Math.min(...ys), hi = Math.max(...ys); let turn = 1;
    for (let y = lo + gap * .5; y < hi; y += gap) { const x = []; for (let i = 0; i < q.length; i++) { const e = q[i], f = q[(i + 1) % q.length]; if (e[1] > y !== f[1] > y) x.push(e[0] + (f[0] - e[0]) * (y - e[1]) / (f[1] - e[1])); } x.sort((m, n) => m - n); for (let i = 0; i + 1 < x.length; i += 2) { const p = [[x[i], y], [(x[i] + x[i + 1]) / 2, y], [x[i + 1], y]].map(([u, v]) => [u * c - v * s, u * s + v * c]); if (turn < 0) p.reverse(); turn = -turn; this.line(p, Object.assign({ w: gap * 1.25, p: .42, hand: .6, lift: .01, pace: 90 }, o)); } } return this;
  }
  /* size: the height of the letters. at: left (0), middle (.5) or right (1) of the words is at x */
  word(text, x, y, size, o = {}) { const long = text.length * size * .42; this.words.push({ text, x, y, size, at: o.at === undefined ? .5 : o.at, ink: o.ink === undefined ? this.ink : o.ink, p: o.p || 1, face: o.face || "Nanum Pen Script", most: o.most, from: this.t, to: this.t + (o.long || long / 22) }); this.t += (o.long || long / 22) + .25; return this; }
}
