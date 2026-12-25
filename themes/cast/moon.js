/* The moon as a cradle for the rabbit of the school (cast/rabbit.js). On the badge of Sehwa the rabbit stands before a moon with its book, and every child here knows that a rabbit lives up there: so it sits in the crescent, where the lower horn is broadest, and reads.
   Drawn as the friends in space are (cast/more.js): no line, light on deep blue. Lengths are pixels at size 1, where the moon is 380 across. A draft: no screen uses it yet */
const MOON_RABBIT = (() => {
  const TAU = Math.PI * 2, DEEP = "#3a3f73";
  const dot = (a, x, y, rx, ry, c, rot = 0) => { a.fillStyle = c; a.beginPath(); a.ellipse(x, y, rx, ry, rot, 0, TAU); a.fill(); };
  const curve = (a, p, w, c) => { a.strokeStyle = c; a.lineWidth = w; a.lineCap = a.lineJoin = "round"; a.beginPath(); a.moveTo(p[0][0], p[0][1]); for (let i = 1; i + 1 < p.length; i += 2) a.quadraticCurveTo(p[i][0], p[i][1], p[i + 1][0], p[i + 1][1]); a.stroke(); };
  const light = (a, x, y, r, c0, c1) => { const g = a.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, c0); g.addColorStop(1, c1); return g; };
  const halo = (a, x, y, r, c) => { const g = a.createRadialGradient(x, y, r * .25, x, y, r); g.addColorStop(0, c); g.addColorStop(1, c.replace(/[\d.]+\)$/, "0)")); a.fillStyle = g; a.beginPath(); a.arc(x, y, r, 0, TAU); a.fill(); };
  /* a moon with a bite out of it: what is left of a round when another round is taken away */
  const crescent = (cx, cy, R, dx, dy, r, n = 160) => { const A = [...Array(n)].map((_, i) => { const q = i / n * TAU, x = cx + Math.cos(q) * R, y = cy + Math.sin(q) * R; return [x, y, Math.hypot(x - cx - dx, y - cy - dy) >= r]; }), out = [], s = A.findIndex((p, i) => p[2] && !A[(i - 1 + n) % n][2]); for (let i = 0; i < n; i++) { const p = A[(s + i) % n]; if (!p[2]) break; out.push([p[0], p[1]]); }
    const B = [...Array(n)].map((_, i) => { const q = i / n * TAU, x = cx + dx + Math.cos(q) * r, y = cy + dy + Math.sin(q) * r; return [x, y, Math.hypot(x - cx, y - cy) <= R]; }), t = B.findIndex((p, i) => p[2] && !B[(i - 1 + n) % n][2]), run = []; for (let i = 0; i < n; i++) { const p = B[(t + i) % n]; if (!p[2]) break; run.push([p[0], p[1]]); } const last = out[out.length - 1], near = p => Math.hypot(p[0] - last[0], p[1] - last[1]); if (near(run[0]) > near(run[run.length - 1])) run.reverse(); return out.concat(run); };
  /* (x, y): the middle of the moon; k: its size; o: what the rabbit does (pose "sit" unless it says otherwise) */
  function cradle(a, x, y, k, o) { a.save(); a.translate(x, y); a.scale(k, k); halo(a, -10, 0, 330, "rgba(255,232,160,.26)"); const p = crescent(0, 0, 190, 80, -44, 168); a.beginPath(); p.forEach(([u, v], i) => a[i ? "lineTo" : "moveTo"](u, v)); a.closePath(); a.fillStyle = light(a, -50, 0, 220, "#fffbe0", "#ffdf86"); a.fill();
    for (const [u, v, r] of [[-120, 60, 13], [-150, -20, 8], [-96, 118, 7], [-60, 150, 10]]) dot(a, u, v, r, r * .9, "rgba(240,190,90,.28)"); for (const e of [-1, 1]) curve(a, [[-128 + e * 15 - 7, -62], [-128 + e * 15, -56], [-128 + e * 15 + 7, -62]], 4, DEEP); dot(a, -128, -44, 3, 3.4, DEEP); for (const e of [-1, 1]) dot(a, -128 + e * 30, -46, 11, 6.5, "rgba(255,150,140,.55)");
    dot(a, 76, 126, 46, 9, "rgba(214,156,60,.30)"); SEHWA_RABBIT.draw(a, 74, 138, 1, Object.assign({ pose: "sit", book: true }, o)); a.restore(); }
  return { cradle };
})();
