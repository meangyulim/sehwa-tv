/* The game on the snow. The rabbit of Sehwa reads a storybook on its cloud; out of the book hop the animals of the last years and float down into a hollow, others roll in from the sides. Two of a kind that touch become the animal of the next year: mouse, ox, tiger, rabbit, dragon, snake, horse, and at last the sheep, which rises and sits down beside the rabbit.
   Soft balls: positions are solved in small steps, the overlap that is left under a load is drawn as a squeeze. Lengths in pixels of a Full HD picture, x from the middle, y downwards; seconds */
const SIZES = [34, 45, 57, 70, 86, 104, 125, 152], LAST = SIZES.length - 1;
/* where they are on the cloud: the head of the rabbit, its book, the sheep beside it. The hop out of the book, the speed of floating, the size out there; how long someone peeks out before it hops, how long a new sheep rises */
const HEAD_AT = { x: -22, y: 190 }, BOOK = { x: 26, y: 298 }, PAL = { x: 208, y: 372 }, RISE = 300, FLOAT = 455, SMALL = 25, PEEK = 1.25, RIDE = 4.4;
/* the line of the snow: two slopes and the hollow between them, sampled every four pixels */
const LINE = (() => { const P = [[0, 1050], [94, 1036], [158, 988], [204, 916], [236, 860], [272, 835], [330, 836], [440, 826], [640, 798], [960, 744], [1500, 690], [3400, 640]], raw = [], n = 750, at = x => { const a = Math.abs(x); let i = 1; while (P[i][0] < a) i++; const [x0, y0] = P[i - 1], [x1, y1] = P[i], k = (a - x0) / (x1 - x0); return y0 + (y1 - y0) * k + (a > 330 ? 5 * Math.sin(x * .0075 + 1) * Math.min(1, (a - 330) / 200) : 0); };
  for (let i = -n - 12; i <= n + 12; i++) raw.push(at(i * 4)); const out = new Float32Array(2 * n + 1); for (let i = 0; i <= 2 * n; i++) { let s = 0, w = 0; for (let j = -12; j <= 12; j++) { const q = Math.exp(-j * j / 24); s += raw[i + 12 + j] * q; w += q; } out[i] = s / w; } return { y: out, n }; })();
const snowAt = x => { const f = Math.min(2 * LINE.n - 1.001, Math.max(0, x / 4 + LINE.n)), i = Math.floor(f); return LINE.y[i] + (LINE.y[i + 1] - LINE.y[i]) * (f - i); };

function Play(seed = 5, half = 960) {
  const GRAVITY = 1150, SUB = 6, STEP = 1 / 60, H = STEP / SUB, SOFT = .040, GRIP = .32, balls = [], said = []; let s = seed % 2147483646 + 1, id = 0, t = 0, falling = 0; const rand = () => (s = s * 16807 % 2147483647) / 2147483647, lerp = (a, b) => a + (b - a) * rand(), clip = (x, a, b) => Math.min(b, Math.max(a, x));
  /* every one of them has all its fields from the start: the machine reads them faster so */
  const make = (k, x, y, o) => { const b = { id: id++, k, R: SIZES[k], r: SIZES[k], im: .1, give: .1, x, y, px: x, py: y, vx: 0, vy: 0, ox: 0, oy: 0, a: 0, w: 0, up: 1, born: t - 9, from: 0, grow: 0, float: 0, side: 0, p: 0, q: 0, vp: 0, vq: 0, tp: 0, tq: 0, load: 0, hit: 0, push: 0, same: 0, quiet: 0, hop: lerp(.6, 1.6), air: 0, floor: -9, rest: -9, happy: -9, mark: rand(), join: null, mate: null, gx: 0, gy: 0, low: -1 }; for (const f in o) b[f] = o[f]; balls.push(b); return b; };
  /* the book on the cloud. first: the ones that tumble out as soon as it is opened. What the rabbit and the sheep up there look at (gx, gy: from -1 to 1), and how they take it. bye: sheep that have gone */
  const book = { k: -1, to: 0, state: "wait", since: -9, next: 2.3, let: -9, last: null, many: 0 }, first = [[6, -60], [4, 120], [5, -20], [2, 110], [3, -120], [0, 60], [1, -40]], rabbit = { mood: 4, gx: 0, gy: .5, tilt: 0, ear: 0, ve: 0, wave: 0, twitch: 5 }, pal = { mood: 0, gx: -.6, gy: 0, in: -9 }, bye = [];
  const tell = (what, o) => said.push(Object.assign({ what, t }, o)), top = () => balls.reduce((m, b) => b.air > .3 || Math.abs(b.x) > 300 ? m : Math.min(m, b.y - b.r), 1050);

  /* where something let go at x would touch first */
  const fall = (x, r) => { let y = 1e9, on = null; for (const b of balls) { if (b.float) continue; const d = Math.abs(b.x - x), R = r + b.r; if (d < R) { const h = b.y - Math.sqrt(R * R - d * d); if (h < y) { y = h; on = b; } } } for (let q = -r; q <= r; q += 6) { const h = snowAt(x + q) - Math.sqrt(r * r - q * q); if (h < y) { y = h; on = null; } } return { y, on }; };
  const aim = k => { const r = SIZES[k]; let best = null; for (let x = -204; x <= 204; x += 8) { const f = fall(x, r), same = f.on && f.on.k === k && !f.on.join ? 1 : 0; let v = same * 900 + f.y * .9 - Math.abs(x) * .10; if (same) { v -= Math.abs(f.on.x - x) * .8; let q = k + 1; const o = f.on; for (const b of balls) if (b !== o && b.k === q && Math.hypot(b.x - o.x, b.y - o.y) < b.r + SIZES[q] + 26) { v += 160; q++; } } else if (f.on) v += f.on.k === k + 1 ? 60 : f.on.k < k ? -70 : 0; if (!best || v > best.v) best = { v, x, same, y: f.y, k }; } return best; };
  const choose = () => { const all = [0, 1, 2, 3].map(aim), hits = all.filter(q => q.same).sort((a, b) => b.v - a.v), crowd = clip(.55 + (balls.length - 9) * .07 + (690 - top()) / 160, .55, 1); if (hits.length && rand() < crowd) return hits[0]; const u = rand(); return all[u < .16 ? 0 : u < .41 ? 1 : u < .73 ? 2 : 3]; };

  /* a hop out of the book and a slow way down: small at first, for the book is far behind the hollow. How fast it has to go sideways to come down at x is found by flying it once */
  const toss = (k, x) => { const y1 = fall(x, SIZES[k]).y; let y = BOOK.y - 18, v = -RISE, d = 0, f = 1; for (let i = 0; i < 1200 && y < y1; i++) { v += (GRAVITY - (v > 0 ? GRAVITY * v * v / (FLOAT * FLOAT) : 0)) * H; v *= 1 - .10 * H; f *= 1 - .10 * H; y += v * H; d += f * H; }
    const b = make(k, BOOK.x, BOOK.y - 18, { born: t, from: SMALL / SIZES[k], grow: 1.05, float: 1, vx: (x - BOOK.x) / Math.max(.5, d), vy: -RISE, w: lerp(-1.6, 1.6), up: .6 }); b.r = SMALL; b.side = Math.sign(x - BOOK.x); book.last = b; book.let = t; rabbit.ve += 5.5; tell("toss", { k, b }); return b; };

  /* the snow under one of them: the nearest point to the left and to the right of its middle */
  function ground(a, solve) {
    const c = Math.round(a.x / 4) + LN, reach = Math.ceil(a.r / 4), jump = a.r > 60 ? 3 : 1; let fx = 0, fy = 0, fd = 1e9; if (a.y > snowAt(a.x)) { a.y = snowAt(a.x) - a.r * .8; return; }
    for (let side = 0; side < 2; side++) { let m = 1e9, at = c, from = Math.max(1, side ? c + 1 : c - reach), to = Math.min(2 * LN - 1, side ? c + reach : c); for (let i = from; i <= to; i += jump) { const dx = a.x - (i - LN) * 4, dy = a.y - LY[i], d = dx * dx + dy * dy; if (d < m) { m = d; at = i; } } if (jump > 1) for (let i = Math.max(from, at - 2), e = Math.min(to, at + 2); i <= e; i++) { const dx = a.x - (i - LN) * 4, dy = a.y - LY[i], d = dx * dx + dy * dy; if (d < m) { m = d; at = i; } }
      let bx = 0, by = 0, bd = 1e9; for (let p = at - 1; p <= at; p++) { const x0 = (p - LN) * 4, y0 = LY[p], ey = LY[p + 1] - y0, k = clip(((a.x - x0) * 4 + (a.y - y0) * ey) / (16 + ey * ey), 0, 1), dx = a.x - x0 - 4 * k, dy = a.y - y0 - ey * k, d = Math.sqrt(dx * dx + dy * dy); if (d < bd) { bd = d; bx = dx; by = dy; } }
      if (bd < a.r && bd > 0) { const nx = bx / bd, ny = by / bd; if (!side || fx * nx + fy * ny < .9) solve(a, null, nx, ny, a.r - bd); else if (bd < fd) solve(a, null, nx, ny, a.r - bd); fx = nx; fy = ny; fd = bd; } }
  }
  /* one small step of the soft balls */
  const touch = []; let many = 0; const LN = LINE.n, LY = LINE.y;
  function small() {
    for (const b of balls) { b.vy += (GRAVITY - (b.float && b.vy > 0 ? GRAVITY * b.vy * b.vy / (FLOAT * FLOAT) : 0)) * H; const d = 1 - .10 * H; b.vx *= d; b.vy *= d; b.px = b.x; b.py = b.y; b.x += b.vx * H; b.y += b.vy * H; b.w += (-(24 * Math.sin(b.a) + 2.6 * b.w) * b.up - .25 * b.w) * H; b.a += b.w * H; b.im = 1 / (b.r * b.r); b.give = SOFT / (GRAVITY * b.r); b.tp = b.tq = 0; }
    many = 0; const solve = (a, b, nx, ny, C) => { const lim = .13 * (b ? Math.min(a.r, b.r) : a.r), h = C / lim, k = 1 / (1 + h * h * h), ga = a.give * k, gb = b ? b.give * k : 0, l = C / (a.im + (b ? b.im : 0) + (ga + gb) / (H * H)); a.x += nx * l * a.im; a.y += ny * l * a.im; if (b) { b.x -= nx * l * b.im; b.y -= ny * l * b.im; }
      const left = C - l * (a.im + (b ? b.im : 0)), sa = b ? left * ga / (ga + gb) : left, e = sa / a.r / 2, cc = nx * nx - ny * ny, ss = 2 * nx * ny; a.tp -= e * cc; a.tq -= e * ss; if (b) { const f = (left - sa) / b.r / 2; b.tp -= f * cc; b.tq -= f * ss; } const c = touch[many] || (touch[many] = {}); many++; c.a = a; c.b = b; c.nx = nx; c.ny = ny; c.l = l; };
    for (let i = 0; i < balls.length; i++) { const a = balls[i]; for (let j = i + 1; j < balls.length; j++) { const b = balls[j], dx = a.x - b.x, dy = a.y - b.y, R = a.r + b.r; if (dx > R || dx < -R || dy > R || dy < -R || a.join && a.join === b.join || a.float && b.float) continue; const d2 = dx * dx + dy * dy; if (d2 >= R * R) continue; const d = Math.sqrt(d2) || 1; if (a.k === b.k && a.k < LAST && !a.join && !b.join && t - a.born > .34 && t - b.born > .34) { a.same += H; b.same += H; a.mate = b; b.mate = a; } solve(a, b, dx / d, dy / d, R - d); }
      if (a.y + a.r > Math.min(snowAt(a.x - a.r), snowAt(a.x), snowAt(a.x + a.r)) - 4) ground(a, solve); }
    for (const b of balls) { b.ox = b.vx; b.oy = b.vy; b.vx = (b.x - b.px) / H; b.vy = (b.y - b.py) / H; const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy), most = b.vy < 0 ? 430 : 820; if (v > most) { b.vx *= most / v; b.vy *= most / v; } }
    for (let i = 0; i < many; i++) { const { a, b, nx, ny, l } = touch[i], ib = b ? b.im : 0, m = a.im + ib, rx = a.vx - (b ? b.vx : 0), ry = a.vy - (b ? b.vy : 0), vn = rx * nx + ry * ny, soft = -vn * Math.min(1, 13 * H) / m; a.vx += nx * soft * a.im; a.vy += ny * soft * a.im; if (b) { b.vx -= nx * soft * ib; b.vy -= ny * soft * ib; }
      const tx = -ny, ty = nx, vt = rx * tx + ry * ty - a.w * a.r - (b ? b.w * b.r : 0), most = GRIP * l / H, j = clip(-vt / (3 * m), -most, most); a.vx += tx * j * a.im; a.vy += ty * j * a.im; a.w -= 2 * j * a.im / a.r; if (b) { b.vx -= tx * j * ib; b.vy -= ty * j * ib; b.w -= 2 * j * ib / b.r; }
      const hard = l * a.im / H, force = l / H; a.air = a.float = 0; if (b) b.air = b.float = 0; a.push = Math.max(a.push || 0, hard); if (b) b.push = Math.max(b.push || 0, l * b.im / H); if (!b) a.floor = t; else if (force > 0) { if (ny < -.3) a.rest = t; if (ny > .3) b.rest = t; } }
  }

  function step() {
    t += STEP; for (const b of balls) { const age = t - b.born; const grow = b.grow || .24 + b.k * .045, from = b.from || .72; b.r = b.R * (age < grow ? from + (1 - from) * (.5 - .5 * Math.cos(age / grow * Math.PI)) : 1); b.air += STEP; b.push = 0; b.same = Math.max(0, b.same - STEP * .2); }
    for (let i = 0; i < SUB; i++) small();
    for (const b of balls) {
      /* the squeeze follows the load like jelly */
      const lim = .24, m = Math.sqrt(b.tp * b.tp + b.tq * b.tq) || 1, c = Math.min(1, lim / m), W = 25; b.vp += (W * W * (b.tp * c - b.p) - 7.5 * b.vp) * STEP; b.vq += (W * W * (b.tq * c - b.q) - 7.5 * b.vq) * STEP; b.p += b.vp * STEP; b.q += b.vq * STEP;
      const v = Math.sqrt(b.vx * b.vx + b.vy * b.vy); b.up += ((v < 95 && b.air < .1 ? 1 : 0) - b.up) * STEP * (v < 95 ? 2.6 : 7); b.load = m; if (b.push > 170) { b.hit = t; } b.quiet = v > 45 || b.push > 60 ? 0 : b.quiet + STEP;
      /* whoever sits outside the hollow hops towards it */
      const out = Math.abs(b.x) - 262; if (out > 0 && b.air < .05 && v < 130 && b.floor > t - .1 && !b.join) { b.hop -= STEP; if (b.hop < 0) { const near = balls.some(o => o !== b && Math.hypot(o.x - b.x, o.y - b.y) < o.r + b.r + 8 && (o.x - b.x) * b.x < 0); b.vx = -Math.sign(b.x) * lerp(120, 190) * (near ? .45 : 1); b.vy = -lerp(250, 345) * (near ? .55 : 1); b.up = 1; b.w += -Math.sign(b.x) * lerp(-.4, .8); b.hop = near ? lerp(3.5, 8) : lerp(.35, .85); b.vp = -1.6; } }
      if (b.y > 1300 || !(b.x > -4000)) { b.x = 0; b.y = -200; b.vx = b.vy = b.w = 0; }
    }
    /* two of a kind */
    for (const b of balls) if (!b.join && b.same > .10 && b.mate && !b.mate.join && balls.includes(b.mate) && b.mate.k === b.k) { const o = b.mate, j = { t, x: (b.x + o.x) / 2, y: (b.y + o.y) / 2 }; b.join = o.join = j; tell("meet", { k: b.k, x: j.x, y: j.y }); }
    for (let i = 0; i < balls.length; i++) { const b = balls[i]; if (!b.join) continue; const o = balls.find(q => q !== b && q.join === b.join), age = t - b.join.t; if (!o) { b.join = null; b.same = 0; continue; } const mx = (b.x + o.x) / 2, my = (b.y + o.y) / 2; for (const q of [b, o]) { q.vx += ((mx - q.x) * 15 - q.vx) * .35; q.vy += ((my - q.y) * 15 - q.vy) * .35; }
      if (age > .17) { const k = b.k + 1, vx = (b.vx + o.vx) / 2, a = Math.abs(b.a % 6.283) < Math.abs(o.a % 6.283) ? b.a : o.a; balls.splice(balls.indexOf(o), 1); balls.splice(balls.indexOf(b), 1); const n = make(k, mx, my, { born: t, vx: vx * .4, vy: -70 - k * 9, a: Math.sin(a) * .5, w: lerp(-1.2, 1.2), happy: t }); n.r = n.R * .72; n.y = Math.min(n.y, my); tell("born", { k, x: mx, y: my, b: n }); for (const q of balls) if (q !== n && Math.hypot(q.x - mx, q.y - my) < q.r + n.R + 40) q.happy = t; if (k === LAST) birth(n); i = -1; } }
    /* the book */
    const c = book; if (first.length) { if (t > c.next) { toss(...first.shift()); c.next = t + (first.length ? .38 : 2.6); } }
    else if (c.state === "go") { if (t - c.since > PEEK) { toss(c.k, clip(aim(c.k).x, -200, 200)); c.state = "wait"; /* after every fifth it reads on for a while */ c.next = t + (++c.many % 5 ? lerp(.8, 1.4) : lerp(5, 7)); } } else if (!feast && t > c.next) { const q = choose(); c.k = q.k; c.to = clip(q.x, -200, 200); c.state = "go"; c.since = t; }
    mind();
    /* the feast of the sheep: joy, then it rises and becomes the next cloud */
    if (feast) { const a = t - feast.t, b = feast.b; if (!feast.up && a < 7.4) { if (t > feast.hop) { feast.hop = t + lerp(.10, .24); const q = balls[Math.floor(rand() * balls.length)]; if (q && q !== b && q.air < .1 && q.k < 6) { q.vy -= lerp(170, 270); q.w += lerp(-2, 2); q.happy = t; } } b.happy = t; } if (!feast.up && a > 7.6) { feast.up = { t, x: b.x, y: b.y, a: Math.sin(b.a) }; balls.splice(balls.indexOf(b), 1); bye.push({ t, x: PAL.x, y: PAL.y, side: 1 }); pal.in = 1e9; tell("rise", { x: b.x, y: b.y }); }
      if (feast.up && t - feast.up.t > RIDE) { pal.in = t; c.next = t + 1.6; feast = null; come = t + .4; tell("crown", PAL); } }
    while (bye.length && t - bye[0].t > 9) bye.shift(); while (said.length && t - said[0].t > 12) said.shift();
    /* friends from both sides */
    if (t > come && !feast && balls.length < 18) { let l = 0, r = 0; for (const b of balls) if (b.x < -300) l++; else if (b.x > 300) r++; const side = l > r ? 1 : r > l ? -1 : rand() < .5 ? -1 : 1; if (Math.min(l, r) > 1) { come = t + 2; return; } const k = [0, 0, 1, 1, 2, 2, 3][Math.floor(rand() * 7)], x = side * (half + 90), hopper = k === 3 || rand() < .3; make(k, x, snowAt(x) - SIZES[k] - 2, hopper ? { hop: 0 } : { vx: -side * lerp(150, 230), w: -side * 5, up: 0 }); come = t + (balls.length < 8 ? lerp(1.6, 3.2) : lerp(4.5, 8)); }
  }
  let feast = null, come = 8; const birth = b => { if (!feast) feast = { t, b, hop: t + .5, up: null }; rabbit.ve += 9; tell("sheep", { x: b.x, y: b.y, b }); };
  /* the way of a new sheep up to the cloud */
  const ride = () => { const u = feast.up, k = clip((t - u.t) / RIDE, 0, 1), e = k * k * (3 - 2 * k); return { k, x: u.x + (PAL.x - u.x) * e + 120 * Math.sin(k * Math.PI) * (1 - k * .5), y: u.y + (PAL.y - u.y) * Math.pow(e, 1.15), a: u.a * (1 - e) }; };
  /* what the two on the cloud look at, and how they take it. rabbit.mood: 0 plain, 1 shut, 2 glad, 3 surprised, 4 reading */
  function mind() {
    const r = rabbit, p = pal, last = book.last, fly = last && last.float && t - last.born < 2.3 ? last : null, seen = said.filter(q => q.what === "born" && q.k > 3 && t - q.t < 1.3).pop(); let see = null, mood = 0, tame = 0, gx = .15, gy = .6, hx = -.75, hy = .25, wave = 0;
    if (feast) { const a = t - feast.t; see = feast.up ? ride() : feast.b; mood = a < .9 ? 3 : 2; tame = a < .9 ? 4 : 2; wave = a > 1.2 && a < 7.2 ? 1 : 0; } else if (fly) { const a = t - fly.born; see = fly; mood = a < .35 ? 3 : a < 1.3 ? 2 : 0; tame = a < 1.1 ? 2 : 0; } else if (book.state === "go" && !first.length) { gx = .5; gy = .9; hx = -.95; hy = .1; mood = t - book.since < .62 ? 4 : 0; } else if (seen) { see = seen; mood = 2; tame = 2; }
    else { /* reading: now and then with its eyes almost shut, now and then it looks up at us and smiles */ const a = t - book.let; if (a > 2.6 && a < 5.2) { gx = gy = 0; mood = a > 3.3 && a < 4.7 ? 2 : 0; hx = 0; hy = .1; } else if (a > 1.6) mood = t % 7 < 2.4 ? 4 : 0; }
    if (t - p.in < 1.8 && t > 5) tame = 2; if (see) { let dx = see.x - HEAD_AT.x, dy = see.y - HEAD_AT.y, d = Math.hypot(dx, dy) + 90; gx = dx / d; gy = dy / d; dx = see.x - PAL.x; dy = see.y - PAL.y; d = Math.hypot(dx, dy) + 90; hx = dx / d; hy = dy / d; }
    r.mood = mood; p.mood = tame; r.gx += (gx - r.gx) * .085; r.gy += (gy - r.gy) * .085; p.gx += (hx - p.gx) * .075; p.gy += (hy - p.gy) * .075; r.wave += (wave - r.wave) * .07; r.tilt += (r.gx * .07 - r.tilt) * .06; if (t > r.twitch) { r.ve += lerp(2.4, 4); r.twitch = t + lerp(4, 9); } r.ve += (-120 * r.ear - 6.5 * r.ve) * STEP; r.ear += r.ve * STEP;
  }
  return { balls, said, book, rabbit, pal, bye, step, top, ride, get t() { return t; }, get feast() { return feast; } };
}
if (typeof module === "object") module.exports = { Play, snowAt, SIZES };
