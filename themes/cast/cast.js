/* The rabbit of the school and the sheep of 2027, drawn anew in hands that have nothing in common, so that one of them can be chosen for the whole cast.
   What the well-loved characters share went into all of them: a head larger than the body, the face low on it, small eyes far apart, a mouth that is almost nothing, no point anywhere.
   Lengths are pixels; a figure stands on (0, 0) and grows upwards (y is negative). Needs zodiac/hand.js for the pen of the first hand */
const CAST = (() => {
  const TAU = Math.PI * 2, NAVY = "#2f4078", YELLOW = "#ffcb45", GOLD = "#e8a22e", PEACH = "#ffe4d8";
  const ring = (x, y, rx, ry = rx, rot = 0, n = 16) => [...Array(n)].map((_, i) => { const q = i / n * TAU, u = Math.cos(q) * rx, v = Math.sin(q) * ry; return [x + u * Math.cos(rot) - v * Math.sin(rot), y + u * Math.sin(rot) + v * Math.cos(rot)]; });
  /* wool: a round with soft bumps */
  const cloud = (x, y, R, amp, n, sy = 1, ph = .3, m = 120) => [...Array(m)].map((_, i) => { const q = i / m * TAU, r = R + amp * Math.abs(Math.sin(n * q / 2 + ph)); return [x + Math.cos(q) * r, y + Math.sin(q) * r * sy]; });
  const soft = (x, y, rx, ry, p = .8, n = 40) => [...Array(n)].map((_, i) => { const q = i / n * TAU, c = Math.cos(q), s = Math.sin(q); return [x + rx * Math.sign(c) * Math.pow(Math.abs(c), p), y + ry * Math.sign(s) * Math.pow(Math.abs(s), p)]; });
  const mirror = p => p.map(([x, y]) => [-x, y]).reverse();
  const path = (a, p) => { const n = p.length, mid = (i, j) => [(p[i][0] + p[j][0]) / 2, (p[i][1] + p[j][1]) / 2]; a.beginPath(); a.moveTo(...mid(n - 1, 0)); for (let i = 0; i < n; i++) a.quadraticCurveTo(p[i][0], p[i][1], ...mid(i, (i + 1) % n)); a.closePath(); };
  const darker = (c, k = .16) => { const v = [1, 3, 5].map(i => parseInt(c.substr(i, 2), 16)), to = [150, 120, 170]; return `rgb(${v.map((q, i) => Math.round(q + (to[i] - q) * k)).join()})`; };
  /* the hands. shape(a, points, fill, seed) lays one form down */
  const HANDS = {
    doodle: { name: "낙서", ink: "#4b4038", w: 5.4, eye: "dot", mouth: "w", blush: "scribble", white: "#fffdf7", wool: "#fff8e8",
      shape(a, p, fill, seed = 1) { pen(a, 1, p, { fill, ink: this.ink, w: this.w, wob: 1.5, seed }); }, flat(a, p, fill, seed = 1) { pen(a, 1, p, { fill, ink: null, seed }); } },
    clean: { name: "깔끔", ink: "#57507a", w: 4.6, eye: "oval", mouth: "v", blush: "oval", white: "#ffffff", wool: "#fffaf0",
      shape(a, p, fill) { path(a, p); a.fillStyle = fill; a.fill(); a.strokeStyle = this.ink; a.lineWidth = this.w; a.lineJoin = "round"; a.stroke(); }, flat(a, p, fill) { path(a, p); a.fillStyle = fill; a.fill(); } },
    mochi: { name: "말랑", ink: "#6b5450", w: 0, eye: "tiny", mouth: "v", blush: "soft", white: "#fffaf4", wool: "#fff6e6",
      shape(a, p, fill) { path(a, p); a.fillStyle = fill; a.fill(); a.save(); a.clip(); let y0 = 1e9, y1 = -1e9; for (const q of p) { y0 = Math.min(y0, q[1]); y1 = Math.max(y1, q[1]); } const g = a.createLinearGradient(0, y0, 0, y1); g.addColorStop(.40, "rgba(170,125,165,0)"); g.addColorStop(1, "rgba(170,125,165,.36)"); a.fillStyle = g; a.fillRect(-400, y0, 800, y1 - y0); a.restore(); path(a, p); a.strokeStyle = darker(fill, .36); a.lineWidth = 3; a.stroke(); }, flat(a, p, fill) { path(a, p); a.fillStyle = fill; a.fill(); } },
    spark: { name: "반짝", ink: "#4a4068", w: 5.2, eye: "sparkle", mouth: "open", blush: "oval", white: "#ffffff", wool: "#fffaf0",
      shape(a, p, fill) { path(a, p); a.fillStyle = fill; a.fill(); a.strokeStyle = this.ink; a.lineWidth = this.w; a.lineJoin = "round"; a.stroke(); }, flat(a, p, fill) { path(a, p); a.fillStyle = fill; a.fill(); } },
  };
  const disc = (a, x, y, rx, ry, c, rot = 0) => { a.fillStyle = c; a.beginPath(); a.ellipse(x, y, rx, ry, rot, 0, TAU); a.fill(); };
  const stroke = (a, c, w, f) => { a.strokeStyle = c; a.lineWidth = w; a.lineCap = a.lineJoin = "round"; a.beginPath(); f(); a.stroke(); };
  /* the face: x the middle, y the line of the eyes, wide: half the way between them */
  function face(a, S, x, y, wide, mood = "", k = 1) {
    const ink = S.ink, far = wide + (S.eye === "sparkle" ? 21 : 17) * k;
    if (S.blush === "scribble") for (const e of [-1, 1]) for (let i = -1; i <= 1; i++) stroke(a, "#ff9fae", 2.8, () => { a.moveTo(x + e * far + i * 5.5 - 2, y + 13 * k); a.lineTo(x + e * far + i * 5.5 + 2, y + 5 * k); });
    else if (S.blush === "oval") for (const e of [-1, 1]) disc(a, x + e * far, y + 11 * k, 11 * k, 6.4 * k, "rgba(255,160,180,.82)");
    else for (const e of [-1, 1]) { const g = a.createRadialGradient(x + e * far, y + 9 * k, 0, x + e * far, y + 9 * k, 17 * k); g.addColorStop(0, "rgba(255,140,165,.9)"); g.addColorStop(1, "rgba(255,150,170,0)"); a.fillStyle = g; a.fillRect(x + e * far - 20, y - 12, 40, 44); }
    for (const e of [-1, 1]) { const u = x + e * wide;
      if (mood === "glad") stroke(a, ink, (S.eye === "sparkle" ? 4.6 : 3.8) * k, () => a.arc(u, y + 3 * k, (S.eye === "sparkle" ? 9 : 6.4) * k, Math.PI * 1.12, Math.PI * 1.88));
      else if (S.eye === "dot") disc(a, u, y, 4.8 * k, 5.2 * k, ink); else if (S.eye === "tiny") disc(a, u, y, 4.6 * k, 5 * k, ink);
      else if (S.eye === "oval") { disc(a, u, y, 6.4 * k, 9 * k, ink); disc(a, u - 1.8 * k, y - 3.6 * k, 2.1 * k, 2.1 * k, "#fff"); }
      else { disc(a, u, y, 11.5 * k, 12.5 * k, "#3c3358"); disc(a, u - 3.6 * k, y - 4.6 * k, 4.4 * k, 4.4 * k, "#fff"); disc(a, u + 4 * k, y + 5 * k, 2.1 * k, 2.1 * k, "#fff"); } }
    const m = y + (S.eye === "sparkle" ? 13 : 10) * k;
    if (mood === "glad" || S.mouth === "open") { a.beginPath(); a.moveTo(x - 6 * k, m - 2 * k); a.quadraticCurveTo(x, m - 3 * k, x + 6 * k, m - 2 * k); a.quadraticCurveTo(x + 5 * k, m + 8 * k, x, m + 8 * k); a.quadraticCurveTo(x - 5 * k, m + 8 * k, x - 6 * k, m - 2 * k); a.fillStyle = "#f58a9c"; a.fill(); stroke(a, ink, 3 * k, () => { a.moveTo(x - 6 * k, m - 2 * k); a.quadraticCurveTo(x, m - 3 * k, x + 6 * k, m - 2 * k); a.quadraticCurveTo(x + 5 * k, m + 8 * k, x, m + 8 * k); a.quadraticCurveTo(x - 5 * k, m + 8 * k, x - 6 * k, m - 2 * k); }); }
    else if (S.mouth === "w") stroke(a, ink, 3.4 * k, () => { a.moveTo(x - 7 * k, m - 1); a.quadraticCurveTo(x - 3.5 * k, m + 6 * k, x, m - 1); a.quadraticCurveTo(x + 3.5 * k, m + 6 * k, x + 7 * k, m - 1); });
    else if (S.mouth === "v") stroke(a, ink, 3.2 * k, () => { a.moveTo(x - 4 * k, m); a.quadraticCurveTo(x, m + 5 * k, x + 4 * k, m); });
    else disc(a, x, m + 1, 2.6 * k, 2 * k, ink);
  }
  /* the bow of the uniform: yellow, a navy stripe on each side */
  function bow(a, S, x, y, k = 1) { a.save(); a.translate(x, y); a.scale(k, k); for (const e of [-1, 1]) { const w = [[e * 4, 0], [e * 24, -13], [e * 30, 0], [e * 24, 13]]; S.shape(a, e < 0 ? w : w.slice().reverse(), YELLOW, 21 + e); if (S.blush !== "soft") stroke(a, NAVY, 3.2, () => { a.moveTo(e * 19, -8); a.lineTo(e * 19, 8); }); } S.shape(a, ring(0, 0, 6.5, 7.5, 0, 8), GOLD, 25); a.restore(); }
  const ears = (a, S, list, pink = "#ffc4cf") => list.forEach(([x, y, rx, ry, rot], i) => { S.shape(a, ring(x, y, rx, ry, rot), S.white, 3 + i); S.flat(a, ring(x + Math.sin(rot) * ry * .12, y + ry * .10, rx * .46, ry * .66, rot), pink, 5 + i); });
  const shadow = (a, w) => { const g = a.createRadialGradient(0, 0, 0, 0, 0, w); g.addColorStop(0, "rgba(90,80,120,.20)"); g.addColorStop(1, "rgba(90,80,120,0)"); a.save(); a.translate(0, 4); a.scale(1, .16); a.fillStyle = g; a.beginPath(); a.arc(0, 0, w, 0, TAU); a.fill(); a.restore(); };

  const RABBIT = {
    /* one bean from the ears to the feet, drawn as with a soft pencil */
    doodle(a, S, mood) { shadow(a, 96); ears(a, S, [[-30, -226, 18, 52, -.12], [29, -232, 17, 54, .2]]); for (const e of [-1, 1]) S.shape(a, ring(e * 27, -7, 19, 10.5), S.white, 8 + e); for (const e of [-1, 1]) S.shape(a, ring(e * 79, -66, 9.5, 15, e * -.6), S.white, 11 + e);
      S.shape(a, ring(0, -100, 79, 98, 0, 18).map(([x, y]) => [x * (y > -100 ? 1.07 : 1), Math.min(y, -9)]), S.white, 2); face(a, S, 0, -124, 31, mood); bow(a, S, 0, -78, .82); },
    /* a large round head on a small uniform */
    clean(a, S, mood) { shadow(a, 92); ears(a, S, [[-29, -262, 21, 58, -.06], [31, -258, 21, 58, .24]]); for (const e of [-1, 1]) S.shape(a, ring(e * 21, -7, 18, 10.5), S.white);
      S.shape(a, [[-30, -104], [30, -104], [50, -24], [-50, -24]].flatMap((p, i, l) => { const n = l[(i + 1) % 4]; return [p, [(p[0] + n[0]) / 2, (p[1] + n[1]) / 2]]; }), NAVY); stroke(a, YELLOW, 4, () => { a.moveTo(-41, -36); a.lineTo(41, -36); }); for (const e of [-1, 1]) S.shape(a, ring(e * 46, -66, 11.5, 11.5), S.white);
      S.shape(a, ring(0, -162, 89, 73), S.white); face(a, S, 0, -150, 37, mood); bow(a, S, 0, -92, 1.22); },
    /* a rice cake: wider than it is high, the shortest ears, no line round it */
    mochi(a, S, mood) { shadow(a, 112); ears(a, S, [[-38, -148, 18, 32, -.22], [38, -148, 18, 32, .22]], "#ffcbd3"); for (const e of [-1, 1]) S.shape(a, ring(e * 32, -5, 17, 8.5), S.white);
      S.shape(a, soft(0, -70, 104, 66, .82).map(([x, y]) => [x, Math.min(y, -8)]), S.white); face(a, S, 0, -64, 30, mood); bow(a, S, 0, -30, .74); },
    /* ears that hang, eyes with stars in them */
    spark(a, S, mood) { shadow(a, 96); for (const e of [-1, 1]) S.shape(a, ring(e * 19, -6, 17, 10), S.white); S.shape(a, ring(0, -46, 43, 43), S.white); for (const e of [-1, 1]) S.shape(a, ring(e * 42, -54, 11.5, 16, e * -.45), S.white);
      const ear = [[48, -202], [80, -206], [104, -180], [112, -124], [104, -72], [86, -64], [74, -84], [78, -130], [66, -172]]; S.shape(a, mirror(ear), S.white); S.shape(a, ear.slice().reverse(), S.white); for (const e of [-1, 1]) S.flat(a, ring(e * 94, -106, 8.5, 27, e * -.06), "#ffc4cf");
      S.shape(a, ring(0, -142, 85, 71), S.white); S.shape(a, ring(0, -214, 9, 11), S.white); S.flat(a, ring(0, -206, 7.5, 9), S.white); face(a, S, 0, -132, 35, mood); bow(a, S, 0, -78, 1.05); },
  };
  const horn = (a, S, x, y, r) => { S.shape(a, ring(x, y, r, r * .92), YELLOW); if (S.w) stroke(a, GOLD, 2.6, () => a.arc(x, y, r * .45, 0, TAU * .7)); };
  const SHEEP = {
    doodle(a, S, mood) { shadow(a, 92); for (const e of [-1, 1]) stroke(a, S.ink, S.w, () => { a.moveTo(e * 20, -22); a.lineTo(e * 21, -1); }); S.shape(a, cloud(0, -104, 74, 15, 9, 1.1, .5), S.wool, 4); for (const e of [-1, 1]) S.shape(a, ring(e * 52, -116, 12.5, 7.5, e * .5), PEACH, 6 + e);
      S.shape(a, ring(0, -112, 44, 35), PEACH, 9); S.shape(a, cloud(0, -150, 19, 7, 5, .8), S.wool, 12); face(a, S, 0, -108, 18, mood); },
    clean(a, S, mood) { shadow(a, 92); for (const e of [-1, 1]) S.shape(a, ring(e * 19, -6, 13, 9), "#dbb39e"); S.shape(a, cloud(0, -52, 44, 9, 9), S.wool); S.shape(a, cloud(0, -158, 79, 11, 12), S.wool); for (const e of [-1, 1]) { S.shape(a, ring(e * 70, -150, 19, 11.5, e * .4), PEACH); S.flat(a, ring(e * 71, -149, 10, 5.5, e * .4), "#ffc4cf"); }
      S.shape(a, ring(0, -146, 55, 45), PEACH); S.shape(a, cloud(0, -190, 27, 7, 6), S.wool); S.flat(a, ring(0, -184, 25, 12), S.wool); for (const e of [-1, 1]) horn(a, S, e * 58, -200, 17); face(a, S, 0, -138, 25, mood); bow(a, S, 0, -92, 1.1); },
    mochi(a, S, mood) { shadow(a, 108); for (const e of [-1, 1]) S.shape(a, ring(e * 28, -5, 14, 8), "#e6c2ae"); S.shape(a, cloud(0, -78, 86, 9, 10, .84).map(([x, y]) => [x, Math.min(y, -8)]), S.wool); for (const e of [-1, 1]) S.shape(a, ring(e * 45, -78, 13, 8, e * .4), PEACH);
      S.shape(a, ring(0, -72, 38, 30), PEACH); S.shape(a, cloud(0, -108, 20, 6, 5, .7), S.wool); face(a, S, 0, -68, 15, mood, .92); },
    spark(a, S, mood) { shadow(a, 92); for (const e of [-1, 1]) S.shape(a, ring(e * 19, -6, 13, 9), "#dbb39e"); S.shape(a, cloud(0, -48, 43, 9, 9), S.wool); S.shape(a, cloud(0, -148, 81, 12, 12), S.wool); for (const e of [-1, 1]) { S.shape(a, ring(e * 74, -128, 21, 11.5, e * .62), PEACH); S.flat(a, ring(e * 75, -127, 11, 5.5, e * .62), "#ffc4cf"); }
      S.shape(a, ring(0, -136, 58, 47), PEACH); S.shape(a, cloud(0, -184, 26, 7, 6), S.wool); S.flat(a, ring(0, -178, 24, 12), S.wool); for (const e of [-1, 1]) horn(a, S, e * 46, -198, 12); face(a, S, 0, -128, 27, mood); bow(a, S, 0, -84, 1); },
  };
  return { HANDS, RABBIT, SHEEP, draw(a, who, hand, x, y, mood = "", k = 1) { a.save(); a.translate(x, y); a.scale(k, k); (who === "sheep" ? SHEEP : RABBIT)[hand](a, HANDS[hand], mood); a.restore(); } };
})();
