/* A cast that lives by its line. What was read before drawing it, and what it became here:
   · what is grasped at once is liked (processing fluency): one plain outline each, strong against its ground, nothing that has to be deciphered
   · curves please more than corners, and the serpentine line is the liveliest of them (Hogarth): ears, horns and rays are S-curves, no corner anywhere
   · few lines and few colours leave room for the one who looks (Bruna): two dots and a small mark for a face; a tilt of the head and the lids say the rest
   · large, middle, small (shape language): head, body and limbs stand to each other about as 1 : .62 : .38
   · the familiar with one new thing (MAYA): a rabbit, a sheep, a book, a sun, and each carries the round sun of the emblem somewhere
   · a hand that is not quite even is warmer than a ruler: the line swells where the form turns from the light and thins where it meets it
   Lengths are pixels; a figure stands on (0, 0) and grows upwards. Needs trace() of zodiac/hand.js. mood: "", "glad", "sleepy", "shy" */
const LINED = (() => {
  const TAU = Math.PI * 2, INK = "#353f6e", CREAM = "#fffdf7", WOOL = "#fff7e6", PEACH = "#ffe7dc", PINK = "#ffc3cf", YELLOW = "#ffd257", GOLD = "#e9a63a", BLUE = "#aebfee", LIGHT = [.5, .866];
  const ring = (x, y, rx, ry = rx, rot = 0, n = 14, p = 1) => [...Array(n)].map((_, i) => { const q = i / n * TAU, c = Math.cos(q), s = Math.sin(q), u = rx * Math.sign(c) * Math.pow(Math.abs(c), p), v = ry * Math.sign(s) * Math.pow(Math.abs(s), p); return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });
  const cloud = (x, y, R, amp, n, sy = 1, ph = .3, m = 64) => [...Array(m)].map((_, i) => { const q = i / m * TAU, r = R + amp * Math.abs(Math.sin(n * q / 2 + ph)); return [x + Math.cos(q) * r, y + Math.sin(q) * r * sy]; });
  const mirror = p => p.map(([x, y]) => [-x, y]).reverse(), tone = c => { const v = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), to = [196, 170, 200]; return `rgb(${v.map((q, i) => Math.round(q + (to[i] - q) * .30)).join()})`; };
  /* a form: filled, a soft shade where it turns from the light, and a line round it that swells there too. o: fill, w, ink (null: none), seed, shade (false: none) */
  function form(a, P, o = {}) { const line = trace(P, true, o.seed || 1, o.wob === undefined ? .55 : o.wob, 1), n = line.length, w = o.w || 6, lay = () => { a.beginPath(); line.forEach(([x, y], i) => a[i ? "lineTo" : "moveTo"](x, y)); a.closePath(); };
    if (o.fill) { lay(); a.fillStyle = o.fill; a.fill(); if (o.shade !== false) { a.save(); lay(); a.clip(); a.fillStyle = tone(o.fill); a.fillRect(-900, -900, 1800, 1800); a.translate(-w * 1.25, -w * 1.5); lay(); a.fillStyle = o.fill; a.fill(); a.restore(); } }
    if (o.ink === null) return line; let area = 0; for (let i = 0; i < n; i++) { const p = line[i], q = line[(i + 1) % n]; area += p[0] * q[1] - q[0] * p[1]; } const sign = area > 0 ? 1 : -1; a.fillStyle = o.ink || INK;
    for (let i = 0; i < n; i++) { const p = line[i], q = line[(i + 2) % n], r = line[(i - 2 + n) % n], tx = q[0] - r[0], ty = q[1] - r[1], l = Math.hypot(tx, ty) || 1, d = sign * (ty * LIGHT[0] - tx * LIGHT[1]) / l, k = .62 + .55 * Math.max(0, d) + .10 * Math.sin(i * .045 + (o.seed || 1)); a.beginPath(); a.arc(p[0], p[1], w / 2 * k, 0, TAU); a.fill(); } return line; }
  /* a stroke of the brush: thin where it sets down and lifts, full between */
  function stroke(a, P, o = {}) { const line = trace(P, false, o.seed || 1, o.wob === undefined ? .5 : o.wob, 1), n = line.length, w = o.w || 5; a.fillStyle = o.ink || INK; for (let i = 0; i < n; i++) { const t = i / (n - 1), k = .34 + .66 * Math.pow(Math.sin(Math.PI * t), .6); a.beginPath(); a.arc(line[i][0], line[i][1], w / 2 * k, 0, TAU); a.fill(); } }
  const dot = (a, x, y, rx, ry, c) => { a.fillStyle = c; a.beginPath(); a.ellipse(x, y, rx, ry, 0, 0, TAU); a.fill(); };
  /* the face: two dots and a small mark. x the middle, y the line of the eyes, half: half the way between them */
  function face(a, x, y, half, mood = "", k = 1) { const shy = mood === "shy" ? 1 : 0; for (const e of [-1, 1]) dot(a, x + e * (half + 21 * k), y + 15 * k, (shy ? 15 : 12) * k, (shy ? 9.5 : 8) * k, PINK);
    for (const e of [-1, 1]) { const u = x + e * half + shy * 3 * k, v = y + shy * 2 * k; if (mood === "glad") stroke(a, [[u - 8 * k, v + 3 * k], [u, v - 5 * k], [u + 8 * k, v + 3 * k]], { w: 5 * k, wob: 0 }); else if (mood === "sleepy") stroke(a, [[u - 8 * k, v], [u, v + 3.5 * k], [u + 8 * k, v]], { w: 5 * k, wob: 0 }); else { dot(a, u, v, 6 * k, 8.4 * k, INK); dot(a, u - 1.8 * k, v - 3.2 * k, 1.9 * k, 1.9 * k, "#fff"); } }
    const m = y + 13 * k; if (mood === "glad") { a.beginPath(); a.moveTo(x - 6 * k, m - 1); a.quadraticCurveTo(x, m + 11 * k, x + 6 * k, m - 1); a.closePath(); a.fillStyle = "#f58fa2"; a.fill(); stroke(a, [[x - 6.5 * k, m - 1], [x, m + 9 * k], [x + 6.5 * k, m - 1]], { w: 3.6 * k, wob: 0 }); }
    else if (mood === "sleepy") dot(a, x, m + 3 * k, 2.6 * k, 3 * k, INK); else if (!shy) stroke(a, [[x - 4.5 * k, m], [x, m + 4.5 * k], [x + 4.5 * k, m]], { w: 3.8 * k, wob: 0 }); else stroke(a, [[x - 3 * k + 3 * k, m + 2 * k], [x + 3 * k + 3 * k, m + 2 * k]], { w: 3.8 * k, wob: 0 }); }
  const shadow = (a, w) => { const g = a.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, "rgba(70,80,130,.17)"); g.addColorStop(1, "rgba(70,80,130,0)"); a.save(); a.translate(0, 4); a.scale(1, .13); a.fillStyle = g; a.beginPath(); a.arc(0, 0, w, 0, TAU); a.fill(); a.restore(); };
  const turned = (a, x, y, t, f) => { a.save(); a.translate(x, y); a.rotate(t); a.translate(-x, -y); f(); a.restore(); };
  const WHO = {
    /* the ears are its lines of beauty, one upright, one leaning away; its tail is the sun of the emblem */
    rabbit(a, mood) { shadow(a, 84); const up = mood === "glad" ? 1 : 0, low = mood === "shy" || mood === "sleepy" ? 1 : 0; form(a, ring(58, -26, 14, 14, 0, 10), { fill: YELLOW, w: 5, seed: 9 });
      for (const e of [-1, 1]) form(a, ring(e * 25, -6, 19, 9.5, 0, 10), { fill: CREAM, w: 5.4, seed: 4 + e, shade: false });
      for (const e of [-1, 1]) form(a, ring(e * 50, up ? -76 : -52, 10, 15, e * (up ? -.7 : .75), 10), { fill: CREAM, w: 5.4, seed: 6 + e, shade: false });
      form(a, [[0, -100], [30, -94], [47, -64], [52, -34], [40, -13], [0, -8], [-40, -13], [-52, -34], [-47, -64], [-30, -94]], { fill: CREAM, seed: 2 });
      turned(a, 0, -110, -.06 + low * .05, () => { const L = low ? [[-50, -208], [-72, -236], [-92, -262], [-98, -290], [-82, -298], [-58, -270], [-26, -216]] : [[-52, -210], [-62, -250], [-58, -294], [-42, -322], [-24, -302], [-24, -258], [-20, -214]], R = low ? [[26, -216], [58, -270], [82, -298], [98, -290], [92, -262], [72, -236], [50, -208]] : [[20, -216], [30, -258], [48, -294], [72, -314], [88, -300], [82, -266], [66, -238], [50, -210]];
        form(a, L, { fill: CREAM, seed: 11 }); form(a, R, { fill: CREAM, seed: 13 }); const inner = (P, k = .52) => { const cx = P.reduce((q, p) => q + p[0], 0) / P.length, cy = P.reduce((q, p) => q + p[1], 0) / P.length; return P.map(([x, y]) => [cx + (x - cx) * k, cy + (y - cy) * (k + .18) + 4]); }; form(a, inner(L), { fill: PINK, ink: null, shade: false }); form(a, inner(R), { fill: PINK, ink: null, shade: false });
        form(a, ring(0, -156, 94, 76, 0, 16, .92), { fill: CREAM, seed: 3, w: 6.4 }); face(a, 0, -142, 35, mood); });
      for (const e of [-1, 1]) form(a, [[e * 4, -90], [e * 26, -104], [e * 33, -90], [e * 26, -76]], { fill: YELLOW, seed: 15 + e, w: 4.6, shade: false }); form(a, ring(0, -90, 7, 8, 0, 8), { fill: GOLD, w: 4.4, seed: 17, shade: false }); },
    /* a cloud on four small strokes; the horns are yellow spirals */
    sheep(a, mood) { shadow(a, 96); for (const x of [-34, -12, 14, 36]) stroke(a, [[x, -34], [x + 1, -16], [x, -1]], { w: 6.4, seed: 5 + x }); turned(a, 0, -90, .04, () => { form(a, cloud(0, -100, 82, 13, 10, .9), { fill: WOOL, seed: 2, w: 6.4 });
        for (const [x, y, e] of [[-52, -72, 1], [44, -62, -1], [10, -40, 1], [-22, -150, -1], [50, -128, 1]]) stroke(a, [[x - e * 8, y - 6], [x + e * 4, y - 8], [x + e * 8, y + 1], [x, y + 6]], { w: 3.6, ink: "#d9c8b4", seed: x });
        for (const e of [-1, 1]) { form(a, [[e * 40, -104], [e * 62, -118], [e * 80, -104], [e * 62, -92]], { fill: PEACH, seed: 7 + e, w: 5 }); }
        form(a, ring(0, -94, 46, 37, 0, 14, .95), { fill: PEACH, seed: 9 }); form(a, cloud(0, -128, 23, 7, 5, .66, 0, 40), { fill: WOOL, seed: 11, w: 5, shade: false });
        for (const e of [-1, 1]) { form(a, ring(e * 40, -150, 13, 12.5, 0, 10), { fill: YELLOW, seed: 13 + e, w: 5, shade: false }); stroke(a, [[e * 40 + e * 6, -150], [e * 40, -156], [e * 40 - e * 5, -150], [e * 40, -146]], { w: 3, ink: GOLD, wob: 0 }); }
        face(a, 0, -94, 18, mood, .9); }); },
    /* the open book of the emblem, its pages two leaves; the bookmark is its tail */
    book(a, mood) { shadow(a, 88); for (const x of [-20, 20]) stroke(a, [[x, -30], [x, -14], [x + (x > 0 ? 5 : -5), -2]], { w: 6, seed: 3 + x }); turned(a, 0, -70, -.03, () => { const P = [[-84, -112], [-46, -126], [-10, -116], [0, -108], [10, -116], [46, -126], [84, -112], [88, -70], [84, -30], [46, -42], [10, -34], [0, -26], [-10, -34], [-46, -42], [-84, -30], [-88, -70]];
        form(a, P.map(([x, y]) => [x * 1.08, y * .9 + 5]), { fill: BLUE, seed: 4, shade: false }); form(a, P, { fill: CREAM, seed: 2, w: 6.2 }); stroke(a, [[0, -106], [1, -66], [0, -30]], { w: 4.6, seed: 6 });
        for (const e of [-1, 1]) for (const y of [-106, -97]) stroke(a, [[e * 24, y - 3], [e * 44, y - 6], [e * (y === -106 ? 62 : 54), y - 3]], { w: 3.2, ink: "#dccdb6", seed: 8 + y });
        form(a, [[50, -42], [62, -40], [63, -12], [56.5, -19], [50, -12]], { fill: YELLOW, seed: 10, w: 4.4, shade: false }); face(a, 0, -80, 31, mood, .92); }); },
    /* the sun of the emblem: the smallest; its rays are strokes of the brush */
    sun(a, mood) { shadow(a, 58); for (const x of [-14, 14]) stroke(a, [[x, -16], [x, -6], [x + (x > 0 ? 4 : -4), -1]], { w: 5.4, seed: 3 + x }); for (let i = 0; i < 9; i++) { const q = -Math.PI * 1.12 + i / 8 * Math.PI * 1.24, c = Math.cos(q), s = Math.sin(q), r0 = 58, r1 = 74 + (i % 2) * 7; stroke(a, [[c * r0, -54 + s * r0], [c * (r0 + r1) / 2 + s * 3, -54 + s * (r0 + r1) / 2 - c * 3], [c * r1, -54 + s * r1]], { w: 5.6, ink: GOLD, seed: i }); }
      form(a, ring(0, -54, 46, 44, 0, 14), { fill: "#ffe48a", seed: 2 }); face(a, 0, -58, 17, mood, .86); },
  };
  return { WHO, INK, draw(a, who, x, y, mood = "", k = 1) { a.save(); a.translate(x, y); a.scale(k, k); WHO[who](a, mood); a.restore(); }, form, stroke, ring };
})();
