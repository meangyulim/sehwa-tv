/* Small, timid friends, drawn tidily: a head that is the whole body, hands held together before it, eyes with a light in them under worried brows, a mouth that is almost nothing.
   A rabbit, the sheep of 2027, and two that come out of the emblem of the school: its open book, and the round sun above the book.
   Lengths are pixels; a figure stands on (0, 0) and grows upwards. mood: "" shy, "glad", "teary", "sleepy" */
const TINY = (() => {
  const TAU = Math.PI * 2, LINE = "#6b5448", EYE = "#3b2f2d", LW = 5, WHITE = "#fffdf9", PEACH = "#ffe6da", PINK = "#ffc6d0", YELLOW = "#ffd35c", GOLD = "#eaa53a";
  const ring = (x, y, rx, ry = rx, rot = 0, n = 16) => [...Array(n)].map((_, i) => { const q = i / n * TAU, u = Math.cos(q) * rx, v = Math.sin(q) * ry; return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });
  const cloud = (x, y, R, amp, n, sy = 1, ph = .3, m = 140) => [...Array(m)].map((_, i) => { const q = i / m * TAU, r = R + amp * Math.abs(Math.sin(n * q / 2 + ph)); return [x + Math.cos(q) * r, y + Math.sin(q) * r * sy]; });
  const path = (a, p) => { const n = p.length, mid = (i, j) => [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2]; a.beginPath(); a.moveTo(...mid(n - 1, 0)); for (let i = 0; i < n; i++) a.quadraticCurveTo(p[i][0], p[i][1], ...mid(i, (i + 1) % n)); a.closePath(); };
  const shape = (a, p, fill, w = LW) => { path(a, p); a.fillStyle = fill; a.fill(); if (w) { a.strokeStyle = LINE; a.lineWidth = w; a.lineJoin = "round"; a.stroke(); } };
  const disc = (a, x, y, rx, ry, c, rot = 0) => { a.fillStyle = c; a.beginPath(); a.ellipse(x, y, rx, ry, rot, 0, TAU); a.fill(); };
  const stroke = (a, c, w, f) => { a.strokeStyle = c; a.lineWidth = w; a.lineCap = a.lineJoin = "round"; a.beginPath(); f(); a.stroke(); };
  /* a body like a rice ball: broad below, round above. w: half its width, h: its height */
  const ball = (w, h, low = .34) => { const p = []; for (let i = 0; i < 28; i++) { const q = i / 28 * TAU - Math.PI / 2, c = Math.cos(q), s = Math.sin(q), wide = 1 + low * Math.max(0, s) * .5 - .06 * Math.max(0, -s); p.push([c * w * wide * (Math.abs(s) > .93 && s > 0 ? .98 : 1), -h / 2 + s * h / 2 * (s > 0 ? .98 : 1)]); } return p.map(([x, y]) => [x, Math.min(y, -1)]); };
  function face(a, x, y, half, mood = "", r = 11) {
    for (const e of [-1, 1]) { const bx = x + e * (half + r * 1.5), by = y + r * 1.75; disc(a, bx, by, r * 1.12, r * .62, "rgba(255,150,172,.78)"); for (const i of [-1, 1]) stroke(a, "#f3829c", 2.2, () => { a.moveTo(bx + i * 4 - 1.6, by + 3.2); a.lineTo(bx + i * 4 + 1.6, by - 3.2); }); }
    for (const e of [-1, 1]) { const u = x + e * half;
      if (mood === "glad") stroke(a, EYE, 4.4, () => a.arc(u, y + r * .45, r * .82, Math.PI * 1.14, Math.PI * 1.86));
      else if (mood === "sleepy") { a.beginPath(); a.moveTo(u - r, y + 1); a.quadraticCurveTo(u, y + r * 1.25, u + r, y + 1); a.closePath(); a.fillStyle = EYE; a.fill(); stroke(a, EYE, 3.6, () => { a.moveTo(u - r - 1, y + 1); a.lineTo(u + r + 1, y + 1); }); }
      else { disc(a, u, y, r, r * 1.07, EYE); disc(a, u - r * .30, y - r * .36, r * .42, r * .42, "#fff"); disc(a, u + r * .38, y + r * .42, r * .19, r * .19, "#fff"); if (mood === "teary") { disc(a, u - r * .05, y + r * .62, r * .5, r * .2, "rgba(255,255,255,.75)"); a.fillStyle = "#9bd3f6"; a.beginPath(); a.ellipse(u + e * r * 1.05, y + r * .95, r * .36, r * .5, 0, 0, TAU); a.fill(); stroke(a, "#6bb4e6", 1.6, () => a.ellipse(u + e * r * 1.05, y + r * .95, r * .36, r * .5, 0, 0, TAU)); } }
      if (mood === "" || mood === "teary") stroke(a, LINE, 3.2, () => { a.moveTo(u + e * r * 1.05, y - r * 1.55); a.lineTo(u - e * r * .35, y - r * 2.05 - (mood === "teary" ? 2 : 0)); }); }
    const m = y + r * 1.42;
    if (mood === "glad") { a.beginPath(); a.moveTo(x - 7, m - 2); a.quadraticCurveTo(x, m - 3.5, x + 7, m - 2); a.quadraticCurveTo(x + 6, m + 8, x, m + 8); a.quadraticCurveTo(x - 6, m + 8, x - 7, m - 2); a.fillStyle = "#f58a9c"; a.fill(); a.strokeStyle = LINE; a.lineWidth = 3; a.stroke(); }
    else if (mood === "teary") stroke(a, LINE, 3, () => { a.moveTo(x - 8, m + 2); a.quadraticCurveTo(x - 5.4, m - 3, x - 2.7, m + 2); a.quadraticCurveTo(x, m + 6, x + 2.7, m + 2); a.quadraticCurveTo(x + 5.4, m - 3, x + 8, m + 2); });
    else if (mood === "sleepy") { disc(a, x, m + 2, 3.6, 4.2, "#f58a9c"); stroke(a, LINE, 2.6, () => a.ellipse(x, m + 2, 3.6, 4.2, 0, 0, TAU)); }
    else { a.beginPath(); a.moveTo(x - 4.5, m - 1); a.lineTo(x + 4.5, m - 1); a.quadraticCurveTo(x + 3.5, m + 5.5, x, m + 5.5); a.quadraticCurveTo(x - 3.5, m + 5.5, x - 4.5, m - 1); a.closePath(); a.fillStyle = "#f58a9c"; a.fill(); a.strokeStyle = LINE; a.lineWidth = 2.8; a.lineJoin = "round"; a.stroke(); }
  }
  /* short arms that come out at the sides, held a little away from the body */
  const arms = (a, x, y, c, r = 9.5, up = 0) => { for (const e of [-1, 1]) shape(a, ring(e * x, y - up * 10, r, r * 1.5, e * (.95 - up * 1.5), 10), c, 4.4); };
  const feet = (a, x, c, rx = 16, ry = 8.5) => { for (const e of [-1, 1]) shape(a, ring(e * x, -3, rx, ry, 0, 10), c, 4.2); };
  const shadow = (a, w) => { const g = a.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, "rgba(120,95,110,.20)"); g.addColorStop(1, "rgba(120,95,110,0)"); a.save(); a.translate(0, 5); a.scale(1, .15); a.fillStyle = g; a.beginPath(); a.arc(0, 0, w, 0, TAU); a.fill(); a.restore(); };
  const bow = (a, x, y, k, rot = 0) => { a.save(); a.translate(x, y); a.rotate(rot); a.scale(k, k); for (const e of [-1, 1]) shape(a, [[e * 3, 0], [e * 20, -12], [e * 27, 0], [e * 20, 12]].flatMap((p, i, l) => [p, [(p[0] + l[(i + 1) % 4][0]) / 2, (p[1] + l[(i + 1) % 4][1]) / 2]]), YELLOW, 4.4); shape(a, ring(0, 0, 6, 7, 0, 8), GOLD, 4.4); a.restore(); };
  const marks = (a, mood, w, h) => { if (mood === "teary") for (const e of [-1, 1]) for (const i of [0, 1]) stroke(a, "#c9b3ab", 3, () => { const x = e * (w + 12 + i * 9), y = -h * (.34 + i * .16); a.moveTo(x, y - 9); a.quadraticCurveTo(x + e * 4, y, x, y + 9); });
    if (mood === "glad") for (const [x, y, k] of [[-w - 14, -h * .86, 1], [w + 12, -h * .98, .7]]) { a.save(); a.translate(x, y); a.scale(k, k); a.fillStyle = "#ffd35c"; a.beginPath(); for (let i = 0; i < 8; i++) { const q = i / 8 * TAU, r = i % 2 ? 3.4 : 11; a.lineTo(Math.cos(q) * r, Math.sin(q) * r); } a.fill(); a.restore(); }
    if (mood === "sleepy") { a.fillStyle = "#9aa6cf"; a.font = "700 22px sans-serif"; a.textAlign = "center"; a.fillText("z", w + 8, -h * .9); a.font = "700 15px sans-serif"; a.fillText("z", w + 24, -h * 1.02); } };
  const WHO = {
    rabbit(a, mood) { shadow(a, 92); for (const [x, rot] of [[-33, -.2], [33, .16]]) { shape(a, ring(x, -168, 15.5, 40, rot), WHITE); shape(a, ring(x + Math.sin(rot) * 5, -164, 6.4, 25, rot), PINK, 0); } feet(a, 27, WHITE); arms(a, 79, -52, WHITE, 9.5, mood === "glad" ? 1 : 0); shape(a, ball(74, 150), WHITE); face(a, 0, -90, 25, mood); bow(a, 47, -140, .62, .5); marks(a, mood, 78, 150); },
    sheep(a, mood) { shadow(a, 96); feet(a, 26, "#dcb39f", 13, 8); arms(a, 82, -50, PEACH, 9, mood === "glad" ? 1 : 0); shape(a, cloud(0, -80, 76, 10, 12, 1.0), "#fff8ea"); for (const e of [-1, 1]) { shape(a, ring(e * 55, -92, 15.5, 8.8, e * .38, 12), PEACH, 4.4); shape(a, ring(e * 56, -91, 8, 4.2, e * .38, 10), PINK, 0); }
      shape(a, ring(0, -88, 47, 39), PEACH); shape(a, cloud(0, -128, 25, 7, 6, .62, 0), "#fff8ea"); for (const e of [-1, 1]) shape(a, ring(e * 38, -146, 8.5, 8, 0, 10), YELLOW, 4.2); face(a, 0, -86, 21, mood, 10); marks(a, mood, 84, 160); },
    /* the book of the emblem, open as it is there: an eye on either page */
    book(a, mood) { shadow(a, 92); feet(a, 24, "#9fb3e6", 13, 8); a.save(); a.translate(0, 19); arms(a, 84, -62, "#9fb3e6", 8.5, mood === "glad" ? 1 : 0);
      const pages = [[-80, -112], [-44, -124], [-8, -114], [0, -108], [8, -114], [44, -124], [80, -112], [84, -70], [80, -30], [44, -40], [10, -32], [0, -26], [-10, -32], [-44, -40], [-80, -30], [-84, -70]];
      shape(a, pages.map(([x, y]) => [x * 1.07, y * .92 + 2]), "#9fb3e6"); shape(a, pages, "#fffaf0"); stroke(a, LINE, 3.4, () => { a.moveTo(0, -106); a.lineTo(0, -29); });
      for (const e of [-1, 1]) for (const [y, w] of [[-104, 30], [-96, 22]]) stroke(a, "#e7d9c2", 3, () => { a.moveTo(e * 22, y - (y === -104 ? 4 : 3)); a.lineTo(e * (22 + w), y - (y === -104 ? 5 : 3.4)); });
      shape(a, [[47, -40], [58, -38], [58, -14], [52.5, -20], [47, -14]], YELLOW, 3.4);
      face(a, 0, -78, 30, mood, 9.5); a.restore(); marks(a, mood, 90, 110); },
    /* the round sun over the book: the smallest of them, a leaf of light on its head */
    sun(a, mood) { shadow(a, 60); feet(a, 17, "#ffe9a6", 11, 7); arms(a, 52, -40, "#fff3c4", 8, mood === "glad" ? 1 : 0); stroke(a, LINE, 4, () => { a.moveTo(0, -96); a.quadraticCurveTo(2, -108, 9, -114); }); shape(a, [[9, -114], [20, -126], [32, -122], [26, -110], [14, -106]], "#ffe07a", 4); shape(a, ring(0, -50, 50, 48), "#fff3c4"); face(a, 0, -54, 17, mood, 9); marks(a, mood, 54, 104); },
  };
  return { WHO, draw(a, who, x, y, mood = "", k = 1) { a.save(); a.translate(x, y); a.scale(k, k); WHO[who](a, mood); a.restore(); } };
})();
