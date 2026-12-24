/* ───────────── Santa and the letters ─────────────
   Whatever he flies through is made of letters, so the letters give way: those of the tree, the wood, the moon, the snow and
   the listing alike.
   They are pushed aside, tossed in the wake, and settle back in place. Only the emblem and the name hold still. */
const PASSES = [[26, 0, 1], [56, 1, .6]], hsh = n => { const v = Math.sin(n * 12.9898 + 4.1) * 43758.5453; return v - Math.floor(v); };
const passOn = () => tv && P.two && draft !== 6;
let gate = null;                                       // cells Santa may use
function flightAt(t) {
  if (!passOn()) return null;
  const W = canvas.width, H = canvas.height, q = PASSES.find(f => t > f[0] && t < f[0] + 13 + 8);
  if (!q) return null;
  const u = U * .076 * q[2], speed = (W + (TEAM + 10) * u) / 13;
  const nose = -u + speed * (t - q[0]), passing = (TEAM + .6) * u / speed;
  const route = q[1] ? k => .45 + .03 * Math.sin(k * 9.5 + .6) : k => .305 + .018 * Math.sin(k * 9) - .14 * smooth((k - .42) / .3);      // low through both trees · high past the moon and the listing
  return { t, W, H, size: q[2], mild: q[2] < 1, back: q[2] < 1 ? 3.2 : 4.4, u, speed, nose, passing, low: q[1], path: x => H * route(x / W) };
}
/* where a letter at x, y has got to: [dx, dy, turn, light of the sleigh], or null while nothing touches it. a, b are its own two dice, -1 … 1 */
function disturb(x, y, a, b, s) {
  const { u, speed, mild } = s, since = (s.nose + u * 3.2 - x) / speed, wake = since - (TEAM + 2.2) * u / speed; if (since <= 0 || wake > s.back) return null;
  const open = u * (mild ? .95 : 1.3), off = y - s.path(x) + u * .45, far = Math.abs(off), reach = open * 3.2; if (far > reach) return null;
  const edge = 1 - smooth(far / reach), hold = smooth(since / (3.2 * u / speed)) * (1 - calm((wake - .5 * far / reach - .15 * (b + 1)) / (s.back - .8)));      // they give way before he comes, all in one movement, and drift home from the outside in
  const R = open * hold * (1 + .2 * b), push = (Math.sqrt(far * far + R * R) - far) * edge, swell = wake > 0 ? u * .13 * edge * smooth(wake / .9) * (1 - smooth(wake / s.back)) * Math.sin(wake * 1.5 - far / u * 1.2) : 0;
  return [u * edge * hold * (.3 + .1 * a), (off < 0 ? -1 : 1) * push + swell, edge * hold * a * .22, edge * hold * Math.exp(-Math.pow((x - s.nose + 6.3 * u) / (3 * u), 2))];
}
const calm = k => { k = clamp(k); return k * k * k * (k * (k * 6 - 15) + 10); };
/* lift the touched letters off the grid; they are drawn one by one, turned and out of line */
let stillM = null, stillL, stillG, loose = [], lifted = [];
function keepStill() {
  const n = cols * rows; stillM = new Uint8Array(n); stillL = new Uint8Array(n); stillG = new Uint8Array(n);
  for (let i = 0; i < n; i++) if (Z[i] < 1e8) { stillM[i] = M[i]; stillL[i] = clamp(Math.round(B[i] * (LEVELS - 1)), 0, LEVELS - 1); stillG[i] = letterOf(i); }
}
const letterOf = i => G[i] || 1 + Math.round(clamp(Math.pow(B[i], .75) * (.12 + .88 * (1 - Math.exp(-A[i] * densityK))) * 1.08) * (RAMP.length - 2));
function loosen(s) {
  loose.length = lifted.length = 0; if (!s) return;
  const c0 = Math.max(0, Math.floor((s.nose - s.u * (TEAM - .5) - s.speed * s.back) / cw)), c1 = Math.min(cols, Math.ceil((s.nose + s.u * 3.2) / cw));
  for (let c = c0; c < c1; c++) {
    const x = (c + .5) * cw, mid = s.path(x), r0 = Math.max(0, Math.floor((mid - s.u * 4.8) / ch)), r1 = Math.min(rows, Math.ceil((mid + s.u * 4.8) / ch));
    for (let r = r0; r < r1; r++) {
      const i = r * cols + c, here = Z[i] < 1e8; if (!here && !stillG[i]) continue;
      const y = (r + .5) * ch; if (hush(x, y)) continue;
      const h = cellH[i], a = h * 2 - 1, b = (h * 57 % 1) * 2 - 1, q = disturb(x, y, a, b, s); if (!q || Math.abs(q[0]) + Math.abs(q[1]) < cw * .4) continue;
      const X = x + q[0], Y = y + q[1], lit = Math.round(q[3] * 5), seen = !hush(X, Y);
      if (stillG[i]) { lifted.push(i); if (seen && !here) loose.push(stillG[i], stillM[i] * LEVELS + Math.min(LEVELS - 1, stillL[i] + lit), X, Y, q[2]); }
      if (here) { if (seen) { const l = clamp(Math.round(B[i] * (LEVELS - 1)), 0, LEVELS - 1); loose.push(letterOf(i), M[i] * LEVELS + Math.min(LEVELS - 1, l + lit), X, Y, q[2]); } Z[i] = 1e9; A[i] = 0; G[i] = 0; if (shownG) shownG[i] = 0; }
    }
  }
  swayLights(s);
}
function swayLights(s) {
  for (const [list, n] of [[glows, 4], [flares, 5]]) for (let i = 0; i < list.length; i += n) { const q = disturb(list[i], list[i + 1], 0, 0, s); if (q) { list[i] += q[0]; list[i + 1] += q[1]; } }      // the lights sway with their branches
}
function drawPass(t) {
  const s = flightAt(t); mini.cols = 0; pen = null; if (!lean) loosen(s); else if (s) swayLights(s); if (!s || s.nose > s.W + (TEAM + 9) * s.u) return;
  gate = (c, r) => !inside((c + .5) * cw, (r + .5) * ch, 1.02);                        // behind the emblem, never across it
  if (s.size < 1) mini.on(s.size); else if (lean) whole.on();
  const nx = Math.floor(s.nose / cw) * cw; glideX = glOn ? s.nose - nx : Math.round(s.nose - nx);              // drawn on whole cells, then shifted by the rest, so that he glides
  const mid = s.path(nx - s.u * 4), my = Math.round(mid / ch) * ch; glideY = glOn ? mid - my : Math.round(mid - my);
  const g0 = glows.length, f0 = flares.length; drawSanta(t, nx, s.W, s.u, x => s.path(x) - glideY, 0, -3); gate = null; if (s.size < 1) mini.off(); else if (lean) whole.off();
  for (let i = g0; i < glows.length; i += 4) { glows[i] += glideX; glows[i + 1] += glideY; }
  for (let i = f0; i < flares.length; i += 5) { flares[i] += glideX; flares[i + 1] += glideY; }
  for (let i = g0; i < glows.length; i += 4) if (inside(glows[i], glows[i + 1], 1.05)) glows[i + 2] = 0;
  for (let i = f0; i < flares.length; i += 5) if (inside(flares[i], flares[i + 1], 1.05)) flares[i + 3] = 0;
}
/* what must stay readable: the emblem and the name get a dark, quiet ground */
let NAME = [0, 0, 0, 0];
const hush = (x, y) => underClock(x, y) || inside(x, y, .97) || face && Math.pow(Math.abs(x - NAME[0]) / NAME[2] / 1.08, 4) + Math.pow(Math.abs(y - NAME[1]) / NAME[3], 2) < .75 + .5 * hsh(Math.floor(x / cw) * 3.1 + Math.floor(y / ch) * 57.7) && veiled(x, y);
function quietGround() {
  if (!P.two || draft === 6) return;
  for (let r = Math.max(0, (EY - ER) / ch | 0); r < Math.min(rows, (NAME[1] + NAME[3]) / ch); r++) for (let c = (EX - Math.max(ER, NAME[2])) / cw | 0; c < (EX + Math.max(ER, NAME[2])) / cw; c++) if (hush((c + .5) * cw, (r + .5) * ch)) { const i = r * cols + c; Z[i] = 1e9; A[i] = 0; G[i] = 0; }
  eachUnder(i => { Z[i] = 1e9; A[i] = 0; G[i] = 0; });
  for (let i = 0; i < glows.length; i += 4) if (hush(glows[i], glows[i + 1])) glows[i + 2] = 0;
  for (let i = 0; i < flares.length; i += 5) if (hush(flares[i], flares[i + 1])) flares[i + 3] = 0;
}
/* light programmes for the fairy lights, each about eleven seconds: twinkle, double helix, rising rings, falling stars */
function lightShow(l, t) {                             // returns brightness, and a colour when the programme wants one
  const a = Math.atan2(l.z, l.x), LP = 11, n = Math.floor(Math.max(0, t - 12) / LP), k = smooth((Math.max(0, t - 12) % LP) / 1.4);
  const base = .4 + .4 * Math.sin(l.w * t + l.phase), show = q => {
    q %= 4;
    if (q === 0) return [base + .7 * Math.pow(.5 + .5 * Math.sin(a * 2 + l.y * 2.6 - t * 2.3), 5), 0];
    if (q === 1) { const h = a * 2 + l.y * 3 - t * 2.6, b = Math.pow(.5 + .5 * Math.sin(h), 2.2); return [.14 + 1.05 * b, b > .45 ? (Math.sin(h / 2) > 0 ? WHITE : 19) : 0]; }
    if (q === 2) { const b = Math.pow(.5 + .5 * Math.sin(l.y * 4.4 - t * 3.2), 3); return [.16 + 1.05 * b, b > .7 ? WHITE : b > .3 ? GOLD : 0]; }
    const lane = Math.floor((a + Math.PI) / TAU * 14), f = (l.y / 4.2 + t * .42 + hsh(lane)) % 1; return [.14 + 1.1 * Math.pow(f, 4), f > .82 ? WHITE : f > .5 ? 19 : 0];
  }, now = show(n), was = n ? show(n - 1) : now;
  return [clamp(was[0] + (now[0] - was[0]) * k), k > .5 ? now[1] : was[1]];
}
