/* What the winter screens share: the friends from the rabbit's diner (newyear/table, drawn by the pen of newyear/zodiac/hand.js) as figures on any ground, and new things drawn by the same pen when the page opens.
   Lengths are pixels of a Full HD picture: x from the middle, y downwards. Needs common.js, hand.js and newyear/table/parts.js before it */
const FINE = Math.min(devicePixelRatio || 1, (TV ? 1080 : 2160) / innerHeight) * canvas.clientHeight > 1350 && g.getParameter(g.MAX_TEXTURE_SIZE) >= 4096, SHEET = SHEETS[FINE ? "table2" : "table"], PARTS = SHEET.parts, mix = (a, b, k) => a + (b - a) * k, W = (f, p = 0) => Math.sin(T * f + p), back = k => { k = clamp(k); return 1 + 2.7 * Math.pow(k - 1, 3) + 1.7 * Math.pow(k - 1, 2); }, chance = (x, y = 0) => { const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return s - Math.floor(s); }, wrap = (x, n) => ((x % n) + n) % n;
for (const n in PARTS) { const [box, px, [x, y, w, h]] = PARTS[n]; PARTS[n] = { box, px, u: x / SHEET.w, v: 1 - y / SHEET.h, w: w / SHEET.w, h: -h / SHEET.h, t: 0 }; }
/* the friends: how large each is drawn on the sheet, and the names of their faces */
const RADIUS = [84, 122, 112, 106, 118, 112, 124, 126, 108, 104, 112, 114], MOOD = { plain: 0, shut: 1, glad: 2, bite: 3, chew: 4, yum: 5, sleep: 6 }, EARS = [[-.3145, -.5551], [.2765, -.5930]];
const spriteP = program(`attribute vec2 at, to, how; attribute vec3 ink; uniform float wide; varying vec2 uv, q; varying vec3 c; void main() { uv = to; q = how; c = ink; gl_Position = vec4(at.x / (540. * wide), 1. - at.y / 540., 0., 1.); }`, "uniform sampler2D pic; uniform vec3 day; varying vec2 uv, q; varying vec3 c; void main() { vec4 p = texture2D(pic, uv); gl_FragColor = vec4(p.rgb * c * mix(day, vec3(1.), q.y), p.a) * q.x; }", ["at", "to", "how", "ink"]);

function Kit(sheet) {
  const SPACE = 2600, STEP = 54, data = new Float32Array(SPACE * STEP), quads = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, quads); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW);
  const K = { n: 0, wide: 1.78, day: [1, 1, 1], unit: 0, size: 0 }, WHITE = [1, 1, 1], NONE = {};
  /* the sheet, no finer than the window needs */
  K.load = () => { const k = canvas.height / 1080 * 1.15 / (FINE ? 1.9 : 1.2), f = k > .85 ? 1 : Math.ceil(k * 10) / 10; if (f === K.size) return; K.size = f; let pic = sheet; if (f < 1) { pic = document.createElement("canvas"); pic.width = Math.round(SHEET.w * f); pic.height = Math.round(SHEET.h * f); const a = pic.getContext("2d"); a.imageSmoothingQuality = "high"; a.drawImage(sheet, 0, 0, pic.width, pic.height); } g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); texture(pic, 0, false, g.RGBA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
  K.flush = () => { if (!K.n) return; const u = use(spriteP, quads, [2, 2, 2, 3]); g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, K.n * STEP)); g.uniform1i(u.pic, K.unit); g.uniform3fv(u.day, K.day); g.uniform1f(u.wide, K.wide); g.drawArrays(g.TRIANGLES, 0, K.n * 6); K.n = 0; };
  const corner = (i, x, y, u, v, a, l, c) => { data[i] = x; data[i + 1] = y; data[i + 2] = u; data[i + 3] = v; data[i + 4] = a; data[i + 5] = l; data[i + 6] = c[0]; data[i + 7] = c[1]; data[i + 8] = c[2]; };
  /* o: k size, kx, ky, turn, ox, oy (moved, in units of the part), a (alpha), l (0: in the light of the day, 1: its own colours), c (colour) */
  K.put = (name, x, y, o = NONE) => { const P = PARTS[name], a = o.a === undefined ? 1 : o.a; if (!P || a <= .004) return; if (P.t !== K.unit || K.n >= SPACE) { K.flush(); K.unit = P.t; } const k = (o.k === undefined ? 1 : o.k) * P.px, kx = k * (o.kx === undefined ? 1 : o.kx), ky = k * (o.ky === undefined ? 1 : o.ky), t = o.turn || 0, c = Math.cos(t), s = Math.sin(t), l = o.l || 0, col = o.c || WHITE;
    const u0 = (P.box[0] + (o.ox || 0)) * kx, u1 = u0 + P.box[2] * kx, v0 = (P.box[1] + (o.oy || 0)) * ky, v1 = v0 + P.box[3] * ky, at = K.n * STEP, ur = P.u + P.w, vb = P.v + P.h;
    corner(at, x + u0 * c - v0 * s, y + u0 * s + v0 * c, P.u, P.v, a, l, col); corner(at + 9, x + u1 * c - v0 * s, y + u1 * s + v0 * c, ur, P.v, a, l, col); corner(at + 18, x + u0 * c - v1 * s, y + u0 * s + v1 * c, P.u, vb, a, l, col); data.copyWithin(at + 27, at + 9, at + 27); corner(at + 45, x + u1 * c - v1 * s, y + u1 * s + v1 * c, ur, vb, a, l, col); K.n++; };
  /* a line from here to there, as thick as w */
  K.line = (x0, y0, x1, y1, w, c, a = 1, l = 0) => { const d = Math.hypot(x1 - x0, y1 - y0); if (d < .01) return; K.put("dot", (x0 + x1) / 2, (y0 + y1) / 2, { turn: Math.atan2(y1 - y0, x1 - x0), kx: (d + w * .6) / 17.5, ky: w / 17.5, c, a, l }); };
  K.glow = (c, f) => { K.flush(); g.blendFunc(g.ONE, g.ONE); f(); const d = K.day; K.day = c; K.flush(); K.day = d; g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); };
  /* a friend. y: where it stands. o: R (how large), mood, turn, kx, ky, gx, gy (where it looks, -1…1), a, shade (0: none) */
  K.friend = (i, x, y, o = NONE) => { const R = o.R || 80, k = R / RADIUS[i], t = o.turn || 0, kx = o.kx === undefined ? 1 : o.kx, ky = o.ky === undefined ? 1 : o.ky, cy = y - R * .96 * ky, cx = x + Math.sin(t) * R * .9, a = o.a;
    K.put("g" + i, cx, cy, { k, kx, ky, turn: t, a, l: o.l }); K.put("e" + i + (MOOD[o.mood] || 0), cx, cy, { k, kx, ky, turn: t, ox: (o.gx || 0) * .075, oy: (o.gy || 0) * .06, a, l: o.l }); return [cx, cy]; };
  /* the rabbit of Sehwa, in its uniform. y: where it stands; k: how large; o: mood 0…4, turn, gx, gy, ear, hat */
  K.rabbit = (x, y, k, o = NONE) => { const t = o.turn || 0, hy = y - 252 * k, hx = x + t * 60 * k, c = Math.cos(t), s = Math.sin(t), ear = o.ear || 0, gx = o.gx || 0, gy = o.gy || 0;
    for (const e of [-1, 1]) K.put("foot", x + e * 30 * k, y - 4 * k, { k, kx: e }); K.put("rbody", x, y - 252 * k, { k }); EARS.forEach(([u, v], i) => K.put(i ? "rearr" : "rearl", hx + (u * c - v * s) * 100 * k, hy + (u * s + v * c) * 100 * k, { k, turn: t + (i ? 1 : -1) * ear * .10 + ear * .04 }));
    K.put("rhead", hx, hy, { k, turn: t }); K.put("rface" + (o.mood || 0), hx, hy, { k, turn: t, ox: gx * .055, oy: gy * .045 }); K.put("rbow", x + 8 * k + gx * 2, y - 172 * k, { k: k * .96, turn: -.03 }); return [hx, hy]; };
  /* new drawings. list: [name, box in units, pixels of a unit, f(a, px)]; they come onto a sheet of their own */
  K.draw = list => { const S = Math.max(.5, Math.min(2.1, canvas.height / 1080 * 1.1)), cells = list.map(([n, box, px, f]) => ({ n, box, px, f, w: Math.ceil(box[2] * px * S), h: Math.ceil(box[3] * px * S) })).sort((a, b) => b.h - a.h); let x = 0, y = 0, row = 0; const WD = 2048; for (const c of cells) { if (x + c.w + 4 > WD) { x = 0; y += row; row = 0; } c.x = x + 2; c.y = y + 2; x += c.w + 4; row = Math.max(row, c.h + 4); }
    const H = Math.ceil((y + row) / 8) * 8, cv = document.createElement("canvas"), a = cv.getContext("2d"); cv.width = WD; cv.height = H; BROAD = S / 1.25; for (const c of cells) { a.save(); a.beginPath(); a.rect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); a.clip(); a.translate(c.x, c.y); a.scale(c.w / c.box[2], c.h / c.box[3]); a.translate(-c.box[0], -c.box[1]); c.f(a, c.px * S); a.restore(); PARTS[c.n] = { box: c.box, px: c.px, u: c.x / WD, v: 1 - c.y / H, w: c.w / WD, h: -c.h / H, t: 5 }; }
    g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); texture(cv, 5, false, g.RGBA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
  return K;
}
/* things both screens need */
const COMMON = [
  ["foot", [-.26, -.16, .52, .32], 100, (a, px) => pen(a, px, round(0, 0, .21, .11, 0, 8), { fill: "#fffdf8", w: 3.6, seed: 5 })],
  ["shade", [-1, -.3, 2, .6], 60, a => { const q = a.createRadialGradient(0, 0, 0, 0, 0, 1); q.addColorStop(0, "rgba(40,70,120,.34)"); q.addColorStop(.6, "rgba(40,70,120,.20)"); q.addColorStop(1, "rgba(40,70,120,0)"); a.save(); a.scale(1, .3); a.fillStyle = q; a.beginPath(); a.arc(0, 0, 1, 0, 7); a.fill(); a.restore(); }],
];
