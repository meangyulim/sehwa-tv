/* The rabbit of Sehwa: the one figure that every season keeps, while the friends around it change.
   As on the badge of the school: a white rabbit in the navy blazer with the yellow bow and the pleated skirt, and the book that carries the emblem.
   No outline: light on forms. Every part is one closed curve, lit from the upper left; its shadow is a soft crescent laid over the far side (crescent), never a glow from the middle of the part.
   Painted once into a picture of its own for every pose and size (picture), which a screen then sets down where it wants it (draw): nothing here is worked out again in a frame.
   Lengths are pixels at size 1; the rabbit stands on (0, 0) and is 316 high with its ears.
   o: pose "stand" | "neat" (paws together) | "wave" | "read" | "sit" (on an edge at the hem of its skirt, legs hanging; sit: true does the same for any pose), tilt (of its head, in radians), book (in its paws; "read" has it anyway), mood "" | "glad" | "sleepy", pale (a soft shadow around the whole of it, for a light ground) */
const SEHWA_RABBIT = (() => {
  const TAU = Math.PI * 2, P = d => new Path2D(d), E = (x, y, rx, ry, rot) => { const p = new Path2D(); p.ellipse(x, y, rx, ry, rot || 0, 0, TAU); return p; }, W = 400, H = 440, OX = 200, OY = 345;
  const rr = (x, y, w, h, r) => P("M" + (x + r) + "," + y + "H" + (x + w - r) + "Q" + (x + w) + "," + y + " " + (x + w) + "," + (y + r) + "V" + (y + h - r) + "Q" + (x + w) + "," + (y + h) + " " + (x + w - r) + "," + (y + h) + "H" + (x + r) + "Q" + x + "," + (y + h) + " " + x + "," + (y + h - r) + "V" + (y + r) + "Q" + x + "," + y + " " + (x + r) + "," + y + "Z");
  const HEAD = P("M0,-212C46,-212 80,-188 80,-142C80,-110 46,-94 0,-94C-46,-94 -80,-110 -80,-142C-80,-188 -46,-212 0,-212Z"),
    EAR = P("M-11,6C-27,-30 -21,-104 0,-104C21,-104 27,-30 11,6Z"), INNER = P("M-4,-8C-15,-34 -12,-90 0,-90C12,-90 15,-34 4,-8Z"),
    TORSO = P("M-21,-108C-32,-94 -39,-68 -38,-45C-20,-41 20,-41 38,-45C39,-68 32,-94 21,-108Z"),
    SKIRT = P("M-34,-49C-20,-46 20,-46 34,-49C41,-40 47,-30 50,-20C30,-12 -30,-12 -50,-20C-47,-30 -41,-40 -34,-49Z"),
    FOOT = P("M-14,-3C-14,-13 14,-13 14,-3C14,1.5 9,2 0,2C-9,2 -14,1.5 -14,-3Z"),
    LOOP = P("M-2,-1C-9,-13 -27,-15 -30,-4C-32,4 -27,12 -20,11C-13,10 -7,6 -2,2Z"), FOLD = P("M-2,-1C-6,-7 -11,-8 -14,-5C-11,-2 -7,0 -2,2Z"), END = P("M-5,3C-8,9 -11,15 -13,21L-7,17L-3,22C-2,15 -1,9 0,4Z"),
    NOSE = P("M-4.4,-130.4C-2.6,-132.4 2.6,-132.4 4.4,-130.4C4.6,-127.4 2.2,-124.6 0,-124.6C-2.2,-124.6 -4.6,-127.4 -4.4,-130.4Z");
  const INK = "#2a2757", YELLOW = "#ffd966", FUR = "rgba(140,147,222,.50)", tmp = document.createElement("canvas"), t = tmp.getContext("2d"); let S = 1;
  /* a soft crescent of colour over the far side of a form: the form filled, and its own copy, moved towards the light, taken out of it again */
  function crescent(q, p, col, dx, dy, blur) { const m = q.getTransform(); t.setTransform(1, 0, 0, 1, 0, 0); t.globalCompositeOperation = "source-over"; t.shadowBlur = 0; t.shadowColor = "rgba(0,0,0,0)"; t.clearRect(0, 0, tmp.width, tmp.height);
    t.setTransform(m.a, m.b, m.c, m.d, m.e, m.f); t.fillStyle = col; t.fill(p); t.globalCompositeOperation = "destination-out"; t.shadowColor = "#000"; t.shadowBlur = blur * S; t.setTransform(m.a, m.b, m.c, m.d, m.e + dx * S, m.f + dy * S); t.fillStyle = "#000"; t.fill(p);
    q.save(); q.setTransform(1, 0, 0, 1, 0, 0); q.drawImage(tmp, 0, 0); q.restore(); }
  const rim = (q, p, col, w) => { q.save(); q.clip(p); q.strokeStyle = col; q.lineWidth = w; q.stroke(p); q.restore(); };
  /* the emblem of the school, as common.js keeps it; a ring with a reader in it where that is not at hand */
  function mark(q, x, y, r) { q.save(); q.translate(x, y); if (typeof EMBLEM === "undefined") { q.lineWidth = r * .16; q.beginPath(); q.arc(0, 0, r * .9, 0, TAU); q.stroke(); q.beginPath(); q.arc(0, -r * .5, r * .18, 0, TAU); q.fill(); q.fillRect(-r * .55, -r * .2, r * .5, r * .45); q.fillRect(r * .05, -r * .2, r * .5, r * .45); }
    else { q.scale(r / EMBLEM.r, r / EMBLEM.r); q.translate(-EMBLEM.x, -EMBLEM.y); q.lineWidth = 8; q.beginPath(); q.arc(EMBLEM.x, EMBLEM.y, 90, 0, TAU); q.stroke(); q.beginPath(); q.arc(109.7, 57.6, 17.4, 0, TAU); q.fill(); q.fill(new Path2D(EMBLEM.book)); q.fill(new Path2D(EMBLEM.name)); } q.restore(); }
  function paint(q, o) { const mood = o.mood || "", pose = o.pose || "stand", sit = pose === "sit" || o.sit, book = pose === "read" || o.book, lean = f => { q.save(); q.translate(0, -100); q.rotate(o.tilt || 0); q.translate(0, 100); f(); q.restore(); };
    const fur = (p, dx, dy, blur) => { q.fillStyle = "#fcfcff"; q.fill(p); crescent(q, p, FUR, dx, dy, blur); rim(q, p, "rgba(126,130,206,.26)", 2.6); }, round = (x, y, r) => { q.beginPath(); q.arc(x, y, r, 0, TAU); q.fill(); };
    q.lineCap = q.lineJoin = "round";
    /* ears, behind the head: hollow, so their inside is dark on the side of the light */
    lean(() => { for (const [x, r] of [[-35, -.15], [37, .22]]) { q.save(); q.translate(x, -197); q.rotate(r); fur(EAR, -6, -4, 7); const g = q.createLinearGradient(0, -90, 0, -8); g.addColorStop(0, "#ffd3dc"); g.addColorStop(1, "#ff9db6"); q.fillStyle = g; q.fill(INNER); crescent(q, INNER, "rgba(232,96,140,.34)", 4, 4, 5);
      const d = q.createLinearGradient(0, 6, 0, -36); d.addColorStop(0, "rgba(140,147,222,.6)"); d.addColorStop(1, "rgba(140,147,222,0)"); q.save(); q.clip(EAR); q.fillStyle = d; q.fillRect(-30, -40, 60, 50); q.restore(); q.restore(); } });
    fur(E(41, -31, 12, 12), -4, -4, 5);
    /* legs and feet */
    for (const e of [-1, 1]) if (sit) { fur(P("M" + (e * 15 - 7.5) + ",-24L" + (e * 16 - 7.5) + ",0A7.5,7.5 0 0 0 " + (e * 16 + 7.5) + ",0L" + (e * 15 + 7.5) + ",-24Z"), -3, -2, 4); fur(E(e * 17.5, 7, 10.6, 12.6, e * .12), -3, -3, 4); }
      else { fur(rr(e * 16 - 6.5, -28, 13, 24, 5), -3, -2, 4); q.save(); q.translate(e * 17, -1); q.rotate(e * .05); fur(FOOT, -3, -3, 4); q.restore(); }
    /* the skirt and its pleats */
    { const g = q.createLinearGradient(0, -50, 0, -12); g.addColorStop(0, "#f1dcb4"); g.addColorStop(1, "#fbf0d8"); q.fillStyle = g; q.fill(SKIRT); const top = [-34, -20, -7, 7, 20, 34], hem = [-52, -31, -10, 10, 31, 52]; q.save(); q.clip(SKIRT);
      for (let i = 1; i < 5; i += 2) { q.fillStyle = "rgba(214,176,116,.42)"; q.beginPath(); q.moveTo(top[i], -50); q.lineTo(top[i + 1], -50); q.lineTo(hem[i + 1], -10); q.lineTo(hem[i], -10); q.closePath(); q.fill(); } q.strokeStyle = "rgba(192,152,92,.7)"; q.lineWidth = 1.5; for (let i = 1; i < 5; i++) { q.beginPath(); q.moveTo(top[i], -49); q.lineTo(hem[i], -11); q.stroke(); } q.restore(); crescent(q, SKIRT, "rgba(186,138,74,.42)", -7, -5, 6); }
    /* the blazer */
    { const g = q.createLinearGradient(0, -108, 0, -44); g.addColorStop(0, "#8295ec"); g.addColorStop(1, "#6176d6"); q.fillStyle = g; q.fill(TORSO); q.strokeStyle = "rgba(36,46,128,.5)"; q.lineWidth = 1.5; q.beginPath(); q.moveTo(0, -84); q.lineTo(0, -45); q.stroke();
      for (const y of [-70, -58]) { q.fillStyle = "#f2b63e"; round(5.8, y + .6, 2.7); q.fillStyle = YELLOW; round(5.5, y, 2.6); } crescent(q, TORSO, "rgba(30,40,130,.46)", -8, -6, 8);
      const d = q.createLinearGradient(0, -108, 0, -80); d.addColorStop(0, "rgba(24,32,108,.6)"); d.addColorStop(1, "rgba(24,32,108,0)"); q.save(); q.clip(TORSO); q.fillStyle = d; q.fillRect(-45, -110, 90, 34); q.restore(); rim(q, TORSO, "rgba(172,186,255,.5)", 2.4);
      q.strokeStyle = YELLOW; q.lineWidth = 3.4; q.stroke(P("M-37,-46.6C-20,-42.6 20,-42.6 37,-46.6")); }
    /* an arm: the sleeve from the shoulder to the cuff, bent by (bx, by), and the paw that looks out of it */
    const paw = (x, y, rot) => fur(E(x, y, 6.9, 7.7, rot), -2.5, -2.5, 3.5), limb = (sx, sy, hx, hy, bx, by, bare) => { const cx = (sx + hx) / 2 + bx, cy = (sy + hy) / 2 + by, d = Math.hypot(hx - cx, hy - cy) || 1, ux = (hx - cx) / d, uy = (hy - cy) / d;
      if (!bare) paw(hx + ux * 2.9, hy + uy * 2.9, Math.atan2(uy, ux) + TAU / 4); q.lineCap = "butt"; const tube = (col, w, ox, oy) => { q.strokeStyle = col; q.lineWidth = w; q.beginPath(); q.moveTo(sx + ox, sy + oy); q.quadraticCurveTo(cx + ox, cy + oy, hx + ox, hy + oy); q.stroke(); q.fillStyle = col; round(sx + ox, sy + oy, w / 2); };
      tube("#4658b8", 16.5, 0, 0); tube("#7488e4", 14.2, -1.3, -1.1); q.lineCap = "round"; q.strokeStyle = YELLOW; q.lineWidth = 3.2; q.beginPath(); q.moveTo(hx - ux * 1.6 - uy * 6.2, hy - uy * 1.6 + ux * 6.2); q.lineTo(hx - ux * 1.6 + uy * 6.2, hy - uy * 1.6 - ux * 6.2); q.stroke(); };
    if (book) { limb(-24, -98, -25, -66, -9, 2, 1); limb(24, -98, 25, -66, 9, 2, 1); } else if (pose === "neat") { limb(-24, -98, -9, -57, -13, 4); limb(24, -98, 9, -57, 13, 4); } else { limb(-24, -98, -40, -64, -5, 0); if (pose !== "wave") limb(24, -98, 40, -64, 5, 0); }
    if (book) { q.save(); q.translate(0, -63); q.fillStyle = "#fff6dc"; q.fill(rr(-24, -17, 54, 40, 5)); q.strokeStyle = "rgba(206,176,116,.8)"; q.lineWidth = .9; for (const u of [1, 2.2]) { q.beginPath(); q.moveTo(-20, 19 + u); q.lineTo(27, 19 + u); q.stroke(); }
      const c = rr(-28, -21, 54, 40, 5), g = q.createLinearGradient(0, -21, 0, 19); g.addColorStop(0, "#3d50b2"); g.addColorStop(1, "#2a3889"); q.fillStyle = g; q.fill(c); q.save(); q.clip(c); q.fillStyle = "rgba(14,22,88,.5)"; q.fillRect(-28, -21, 6.5, 40); q.restore();
      q.strokeStyle = q.fillStyle = YELLOW; q.lineWidth = 1.3; q.stroke(rr(-18.5, -17.5, 41, 33, 3)); mark(q, 2, -1, 11.5); crescent(q, c, "rgba(10,16,80,.42)", -6, -5, 6); rim(q, c, "rgba(150,168,255,.5)", 2); q.restore(); paw(-27, -57, -.25); paw(27, -57, .25); }
    /* the head */
    lean(() => { fur(HEAD, -13, -11, 14);
    for (const e of [-1, 1]) { q.save(); q.translate(e * 54, -121); q.scale(1, .6); const g = q.createRadialGradient(0, 0, 0, 0, 0, 17); g.addColorStop(0, "rgba(255,124,158,.66)"); g.addColorStop(.55, "rgba(255,124,158,.36)"); g.addColorStop(1, "rgba(255,124,158,0)"); q.fillStyle = g; round(0, 0, 17); q.restore(); }
    for (const e of [-1, 1]) { const x = e * 34, y = -138; q.strokeStyle = INK; q.lineWidth = 4.2; if (mood === "glad") { q.beginPath(); q.moveTo(x - 8.5, y + 3); q.quadraticCurveTo(x, y - 8.5, x + 8.5, y + 3); q.stroke(); } else if (mood === "sleepy") { q.beginPath(); q.moveTo(x - 8.5, y - 1); q.quadraticCurveTo(x, y + 6.5, x + 8.5, y - 1); q.stroke(); }
      else { const p = E(x, y, 9.4, 11.4), g = q.createLinearGradient(0, y - 11, 0, y + 11); g.addColorStop(0, "#1c1a45"); g.addColorStop(1, "#45418c"); q.fillStyle = g; q.fill(p); q.save(); q.clip(p); q.fillStyle = "rgba(146,158,255,.5)"; q.beginPath(); q.ellipse(x, y + 9, 7, 5, 0, 0, TAU); q.fill(); q.restore(); q.fillStyle = "#fff"; round(x - 3.1, y - 4.4, 3.7); q.fillStyle = "rgba(255,255,255,.9)"; round(x + 3.4, y + 3.6, 1.7); } }
    if (mood === "glad") { q.fillStyle = "#ff8fa6"; q.fill(P("M-4.8,-117.6Q0,-107.6 4.8,-117.6Z")); } q.fillStyle = "#ff8dab"; q.fill(NOSE); q.fillStyle = "rgba(255,255,255,.7)"; q.fill(E(-1.3, -130, 1.4, .9)); q.strokeStyle = "#544d8c"; q.lineWidth = 2.5; q.stroke(P("M0,-124.6L0,-121.6M-6.4,-116.6Q-1.6,-117 0,-121.6Q1.6,-117 6.4,-116.6")); });
    /* the bow under its chin */
    q.fillStyle = "rgba(24,32,108,.28)"; q.fill(E(2, -82, 25, 6)); q.save(); q.translate(0, -91); q.scale(1.08, 1.08); for (const e of [-1, 1]) { q.save(); q.scale(e, 1); q.fillStyle = "#f2b63e"; q.fill(END); q.restore(); }
    for (const e of [-1, 1]) { q.save(); q.scale(e, 1); const g = q.createLinearGradient(-30, -12, -4, 10); g.addColorStop(0, "#ffe488"); g.addColorStop(1, "#ffd050"); q.fillStyle = g; q.fill(LOOP); q.save(); q.clip(LOOP); q.strokeStyle = "#4254ac"; q.lineWidth = 2; q.beginPath(); q.moveTo(-17, -14); q.bezierCurveTo(-20.5, -5, -20.5, 5, -17, 14); q.stroke(); q.restore(); q.fillStyle = "rgba(224,134,24,.5)"; q.fill(FOLD); crescent(q, LOOP, "rgba(224,134,24,.5)", -3.5, -3.5, 4); q.restore(); }
    { const k = E(0, .5, 5.2, 6.3); q.fillStyle = "#ffd050"; q.fill(k); crescent(q, k, "rgba(224,134,24,.6)", -2, -2, 2.5); } q.restore();
    if (pose === "wave") limb(27, -97, 92, -141, 13, 13); }
  const cache = {};
  function picture(o, s) { const key = JSON.stringify([o.pose, o.mood, o.book, o.tilt, o.sit, s]); if (cache[key]) return cache[key]; const c = document.createElement("canvas"), q = c.getContext("2d"); c.width = tmp.width = Math.ceil(W * s); c.height = tmp.height = Math.ceil(H * s); S = s; q.setTransform(s, 0, 0, s, OX * s, OY * s); paint(q, o); return cache[key] = c; }
  /* (x, y): where it stands; k: its size */
  function draw(a, x, y, k, o) { o = o || {}; const m = a.getTransform(), c = picture(o, Math.round(Math.sqrt(Math.abs(m.a * m.d - m.b * m.c)) * k * 50) / 50); a.save(); if (o.pale) { a.shadowColor = "rgba(70,60,120,.30)"; a.shadowBlur = 14 * k; a.shadowOffsetY = 3 * k; } a.drawImage(c, x - OX * k, y - OY * k, W * k, H * k); a.restore(); }
  return { draw, picture };
})();
