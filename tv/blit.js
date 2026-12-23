/* ───────────── putting the letters down ─────────────
   The picture is assembled in memory, letter by letter, and handed to the screen in one piece. That is fast enough
   to stay at the full resolution of the screen, always. */
let atlasPx = null, backPx = null, cellImg = null, cellPx;
const pixels = c => new Uint32Array(c.getContext("2d").getImageData(0, 0, c.width, c.height).data.buffer);
/* copy one letter. over: lay it on top of what is there, otherwise it replaces it. mask: how much of each pixel lies inside the outline */
function put(dst, dw, dh, src, sw, sx, sy, w, h, x, y, over, mask) {
  const w1 = Math.min(w, dw - x), h1 = Math.min(h, dh - y), c0 = x < 0 ? -x : 0;
  for (let r = y < 0 ? -y : 0; r < h1; r++) {
    let s = (sy + r) * sw + sx + c0, d = (y + r) * dw + x + c0;
    for (let c = c0; c < w1; c++, s++, d++) {
      let p = src[s], a = p >>> 24;
      if (!over) { dst[d] = p; continue; }
      if (mask) { a = a * mask[d] / 255 | 0; p = (p & 0xffffff | a << 24) >>> 0; }
      if (!a) continue;
      const q = dst[d], b = q >>> 24;
      if (a === 255 || !b) { dst[d] = p; continue; }
      const k = b * (255 - a) / 255, o = a + k;
      dst[d] = (((p & 255) * a + (q & 255) * k) / o | ((p >> 8 & 255) * a + (q >> 8 & 255) * k) / o << 8 | ((p >> 16 & 255) * a + (q >> 16 & 255) * k) / o << 16 | o << 24) >>> 0;
    }
  }
}
/* Every cell keeps its letter for a moment before it takes the next one, and brightens and dims gradually: the tree turns without flickering */
let shownG = null, shownM, shownL, shownT, lastT = 0, glideX = 0, glideY = 0;
const HOLD = .3;
/* g: character, k: colour (material × LEVELS + level), x, y: upper left corner */
function lay(g, k, x, y, over) {
  if (glOn) letter(0, g, inkMain[k], x + cw / 2, y + ch / 2, 0);
  else put(cellPx, canvas.width, canvas.height, atlasPx, atlas.width, g * cw, k * ch, cw, ch, Math.round(x), Math.round(y), over);
}
let below = null;                                          // what takes the place of the standing wood in a cell: 0 nothing, -1 emptiness, otherwise a letter
function instead(i, g, k) { if (glOn) below[i] = g ? g << 12 | k : -1; else lay(g, k, i % cols * cw, (i / cols | 0) * ch, false); }
/* a second, finer grid for the small Santa */
const mini = { cols: 0, k: 0, on(k) {
  this.keep = [cw, ch, cols, rows, Z, M, B, A, G];
  if (glOn) { if (!this.b || this.of !== canvas.width + canvas.height * 9999) { this.of = canvas.width + canvas.height * 9999; const n = Math.ceil(canvas.width / this.w) * Math.ceil(canvas.height / this.h); this.b = [new Float32Array(n), new Uint8Array(n), new Float32Array(n), new Float32Array(n), new Uint8Array(n)]; } }
  else if (this.k !== k || !this.px) {
    this.k = k; this.w = Math.max(3, Math.round(cw * k)); this.h = Math.max(5, Math.round(ch * k)); const c = document.createElement("canvas"), W = this.w, H = this.h; c.width = W * SIGNS.length; c.height = H * PALETTE.length * LEVELS;
    const a = c.getContext("2d"); a.font = `700 ${H * 1.04}px ${getComputedStyle(document.body).fontFamily}`; a.textAlign = "center"; a.textBaseline = "middle";
    PALETTE.forEach((q, m) => { for (let l = 0; l < LEVELS; l++) { const v = .2 + .8 * l / (LEVELS - 1), hot = Math.max(0, v - .86) * 1.6; a.fillStyle = `rgb(${q.map(n => Math.round(n * v + (255 - n * v) * hot)).join()})`;
      for (let g = 1; g < SIGNS.length; g++) { a.save(); a.beginPath(); a.rect(g * W, (m * LEVELS + l) * H, W, H); a.clip(); a.fillText(SIGNS[g], (g + .5) * W, (m * LEVELS + l + .54) * H); a.restore(); } } });
    this.px = pixels(c); this.sw = c.width; const n = Math.ceil(canvas.width / W) * Math.ceil(canvas.height / H); this.b = [new Float32Array(n), new Uint8Array(n), new Float32Array(n), new Float32Array(n), new Uint8Array(n)];
  }
  cw = this.w; ch = this.h; cols = this.cols = Math.ceil(canvas.width / cw); rows = Math.ceil(canvas.height / ch); [Z, M, B, A, G] = this.b; Z.fill(1e9); A.fill(0); G.fill(0);
}, off() { [cw, ch, cols, rows, Z, M, B, A, G] = this.keep; },
paint(W, H) {
  const [z, m, bri, , g] = this.b;
  for (let i = 0; i < z.length; i++) if (z[i] < 1e8) {
    const l = clamp(Math.round(bri[i] * (LEVELS - 1)), 0, LEVELS - 1), s = g[i] || 1 + Math.round(clamp(Math.pow(clamp(bri[i]), .75) * 1.08) * (RAMP.length - 2));
    if (glOn) { const x = (i % this.cols + .5) * this.w + glideX, y = ((i / this.cols | 0) + .5) * this.h + glideY; letter(1, SIGNS.length, BLOCK, x, y, 0); letter(1, s, inkMain[m[i] * LEVELS + l], x, y, 0); continue; }
    put(cellPx, W, H, this.px, this.sw, s * this.w, (m[i] * LEVELS + l) * this.h, this.w, this.h, i % this.cols * this.w + glideX, (i / this.cols | 0) * this.h + glideY, false);
  }
} };
/* snow falls freely, between the cells */
function paintSnow(W, H) {
  for (let n = 0; n < flakeCount; n++) {
    const f = flakes[n], x = (f.x + f.sway * Math.sin(TAU * f.cyc * snowT / SNOW_LOOP + f.ph) + 1) % 1 * W, y = (f.y + f.wraps * snowT / SNOW_LOOP) % 1 * H;
    const c = x / cw | 0, r = y / ch | 0, i = r * cols + c; if (c >= cols || r >= rows || Z[i] < f.z || hush(x, y)) continue;
    const near = (2.2 - f.z) / 4.4, l = Math.min(LEVELS - 1, Math.round((.42 + .55 * near) * (LEVELS - 1) + beatOf(f.ph) * 5));
    lay(near > .45 ? 6 : 1, FLAKE * LEVELS + l, x - (cw >> 1), y - (ch >> 1), true);
  }
}
/* behind the emblem and the name the wood is taken away, letter by letter: only the night is left */
function clearGround(W, H) {
  eachUnder(i => instead(i, 0, 0)); if (veil < .02) return;
  const R = Math.max(ER, NAME[2] * 1.2), r1 = Math.min(rows, Math.ceil((NAME[1] + NAME[3] * 1.2) / ch)), c1 = Math.min(cols, Math.ceil((EX + R) / cw));
  for (let r = Math.max(0, (EY - ER) / ch | 0); r < r1; r++) for (let c = Math.max(0, (EX - R) / cw | 0); c < c1; c++) if (hush((c + .5) * cw, (r + .5) * ch)) instead(r * cols + c, 0, 0);
}
function paintFrame() {
  const W = canvas.width, H = canvas.height; let chars = 0;
  if (glOn && fontsStale) drawFonts();
  if (!backPx) {
    const n = cols * rows; shownG = new Uint8Array(n); shownM = new Uint8Array(n); shownL = new Float32Array(n); shownT = new Float32Array(n); lastT = -9; below = new Int32Array(n);
    if (glOn) backPx = true; else { atlasPx = pixels(atlas); backPx = pixels(backdrop); cellImg = new ImageData(W, H); cellPx = new Uint32Array(cellImg.data.buffer); }
  }
  if (glOn) below.fill(0); else cellPx.set(backPx);
  const jump = nowT < lastT || nowT > lastT + .5, soft = 1 - Math.exp(-(nowT - lastT) / .12), santa = []; lastT = nowT;
  drawWood((g, k, i) => instead(i, g, k));
  for (const i of lifted) instead(i, 0, 0);
  if (P.two) clearGround(W, H);
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    if (Z[i] <= -2.6) { santa.push(i); shownG[i] = 0; continue; }
    const here = Z[i] < 1e8; if (!here && !shownG[i]) { if (glOn) standing(i, c * cw, r * ch); continue; }
    const g = here ? letterOf(i) : 0, l = here ? clamp(B[i]) * (LEVELS - 1) : 0;
    if (jump || !shownG[i] || nowT - shownT[i] > HOLD * (.6 + .8 * cellH[i]) && (g !== shownG[i] || M[i] !== shownM[i])) {
      shownL[i] = jump ? l : shownG[i] ? shownL[i] + (l - shownL[i]) * soft : l * .5; shownG[i] = g; shownM[i] = M[i]; shownT[i] = nowT; if (!g) { if (glOn) standing(i, c * cw, r * ch); continue; }
    } else shownL[i] += (l - shownL[i]) * soft;
    if (!covered[i]) chars++;
    lay(shownG[i], twinkle(i, shownM[i], Math.round(shownL[i])), c * cw, r * ch, !covered[i]);
  }
  paintSnow(W, H);
  for (const i of santa) lay(letterOf(i), M[i] * LEVELS + clamp(Math.round(B[i] * (LEVELS - 1)), 0, LEVELS - 1), i % cols * cw + glideX, (i / cols | 0) * ch + glideY, !covered[i]);
  if (mini.cols) mini.paint(W, H);
  for (let n = 0; n < loose.length; n += 5) if (glOn) letter(0, loose[n], inkMain[loose[n + 1]], loose[n + 2], loose[n + 3], loose[n + 4]); else putTurned(cellPx, W, H, loose[n], loose[n + 1], loose[n + 2], loose[n + 3], loose[n + 4]);
  if (!glOn) ctx.putImageData(cellImg, 0, 0);
  return chars;
}
/* the wood that always stands there */
function standing(i, x, y) { const q = below[i]; if (q < 0) return; if (q) lay(q >> 12, q & 4095, x, y); else if (stillG[i]) lay(stillG[i], stillM[i] * LEVELS + stillL[i], x, y); }
/* a letter in flight, turned about its middle. Each character is turned once into each of 48 directions and then kept */
const TURNS = 48; let turned = [], inkOf = [], turnR = 0;
function turnedLetter(g, n) {
  const a = n * TAU / TURNS, c = Math.cos(a), s = Math.sin(a), R = turnR, S = R * 2, sw = atlas.width, base = 3 * LEVELS * ch * sw + g * cw, o = new Uint8Array(S * S);
  const at = (x, y) => x < 0 || y < 0 || x >= cw || y >= ch ? 0 : atlasPx[base + y * sw + x] >>> 24;
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const ox = x + .5 - R, oy = y + .5 - R, u = ox * c + oy * s + cw / 2 - .5, v = oy * c - ox * s + ch / 2 - .5, iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv;
    o[y * S + x] = (at(iu, iv) * (1 - fu) + at(iu + 1, iv) * fu) * (1 - fv) + (at(iu, iv + 1) * (1 - fu) + at(iu + 1, iv + 1) * fu) * fv;
  }
  return o;
}
function putTurned(dst, dw, dh, g, k, x, y, turn) {
  if (!turnR) turnR = Math.ceil(Math.hypot(cw, ch) / 2);
  const n = ((Math.round(turn / TAU * TURNS) % TURNS) + TURNS) % TURNS, key = g * TURNS + n, m = turned[key] || (turned[key] = turnedLetter(g, n)), S = turnR * 2, X = Math.round(x) - turnR, Y = Math.round(y) - turnR;
  if (inkOf[k] === undefined) { let ink = 0, best = -1; for (let r = 0; r < ch; r++) for (let q = 0; q < cw; q++) { const p = atlasPx[(k * ch + r) * atlas.width + HASH * cw + q]; if (p >>> 24 > best) { best = p >>> 24; ink = p & 0xffffff; } } inkOf[k] = ink; }      // every row of the sheet is of one colour
  const ink = inkOf[k], r0 = ink & 255, g0 = ink >> 8 & 255, b0 = ink >> 16 & 255;
  for (let r = Math.max(0, -Y), r1 = Math.min(S, dh - Y), c0 = Math.max(0, -X), c1 = Math.min(S, dw - X); r < r1; r++) for (let c = c0, i = r * S + c0, d = (Y + r) * dw + X + c0; c < c1; c++, i++, d++) {
    const a = m[i]; if (a < 8) continue;
    const q = dst[d], b = q >>> 24; if (!b || a > 250) { dst[d] = (ink | a << 24) >>> 0; continue; }
    const f = b * (255 - a) / 255, o = a + f;
    dst[d] = ((r0 * a + (q & 255) * f) / o | (g0 * a + (q >> 8 & 255) * f) / o << 8 | (b0 * a + (q >> 16 & 255) * f) / o << 16 | o << 24) >>> 0;
  }
}
/* the emblem and the name have a sheet of their own */
const emblemSheet = document.createElement("canvas"); let flying = [], emblemImg = null, emblemPx, emblemX, emblemY;
function sizeSheet() {
  const x0 = emblemX = Math.max(0, Math.floor(Math.min(EX - ER * 1.02, NAME[0] - NAME[2]))), y0 = emblemY = Math.max(0, Math.floor(EY - ER * 1.02));
  emblemSheet.width = Math.ceil(Math.max(EX + ER * 1.02, NAME[0] + NAME[2])) - x0; emblemSheet.height = Math.min(canvas.height, Math.ceil(face ? NAME[1] + NAME[3] : EY + ER * 1.02)) - y0;
  emblemImg = new ImageData(emblemSheet.width, emblemSheet.height); emblemPx = new Uint32Array(emblemImg.data.buffer);
}
const BEAT = TAU / 5.6, LAG = [0, 0, .3, .15, .45];                       // one rise and fall takes about thirteen seconds
const drift = part => canvas.height * .0095 * smooth((nowT - 6) / 5) * Math.sin((nowT - 6) * BEAT - (glOn ? LAG[part] : 0));
const afloat = n => smooth((nowT - 7) / 5) * (canvas.height * .0055 * Math.sin((nowT - 6) * BEAT - 1.1) + nameSize * .09 * Math.sin(nowT * 1.5 - n * .55));      // and a slow swell runs from S to A
function paintEmblem() {
  if (glOn) {
    for (let k = 0; k < flying.length; k += 5) { const s = flying[k], x = flying[k + 3]; let y = flying[k + 4]; if (s === 2 && y > nameTop && y < NAME[1] + NAME[3]) { let n = 0; while (n < 4 && x > nameCuts[n]) n++; y += afloat(n); } const q = grids[s]; letter(2 + s, flying[k + 1], inkEmblem[flying[k + 2]], Math.round(x - q.fw / 2) + q.fw / 2, y, 0); emblemChars++; }
    return;
  }
  const w = emblemSheet.width, h = emblemSheet.height; emblemPx.fill(0);
  for (let k = 0; k < flying.length; k += 5) {                                         // each at its exact place
    useGrid(flying[k]); const px = grids[gridNow].px || (grids[gridNow].px = pixels(sheet)), x = Math.round(flying[k + 3] - fw / 2) - emblemX, y = Math.round(flying[k + 4] - fh / 2) - emblemY; emblemChars++;
    if (x >= 0 && y >= 0 && x + fw <= w && y + fh <= h) put(emblemPx, w, h, px, sheet.width, flying[k + 1] * fw, flying[k + 2] * fh, fw, fh, x, y, true);
    else ctx.drawImage(sheet, flying[k + 1] * fw, flying[k + 2] * fh, fw, fh, x + emblemX, y + emblemY, fw, fh);
  }
  emblemSheet.getContext("2d").putImageData(emblemImg, 0, 0); 
  if (!face || !P.two) { ctx.drawImage(emblemSheet, emblemX, emblemY); return; }
  const top = nameTop - emblemY; ctx.drawImage(emblemSheet, 0, 0, w, top, emblemX, emblemY + drift(0), w, top);
  for (let n = 0, x = 0; n < 5; n++) { const x1 = n < 4 ? Math.round(nameCuts[n]) - emblemX : w; ctx.drawImage(emblemSheet, x, top, x1 - x, h - top, emblemX + x, nameTop + afloat(n), x1 - x, h - top); x = x1; }
}
