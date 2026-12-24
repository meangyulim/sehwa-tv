/* Other ways to draw the rabbit of the school in dots: shorter, rounder, an ear that hangs, the book in its paws. Drafts to choose from, looked at with tv/out/dots_sheet.js; none of them is on a screen yet.
   Needs dots.js and people.js. step: 0–3, mood: "", "shut", "glad" */
const BOW2 = [".KK.....KK.", "KyyKK.KKyyK", "KyNyyoyyNyK", "KyyKK.KKyyK", ".KK.....KK."], bow2 = (q, x, y) => q.text(x, y, BOW2, { K, y: YL, N: NV, o: YL1 });
const BOW3 = [".KKKK.....KKKK..", "KyyNyKK.KKyNyyK.", "KyNyyyKKKyyyNyK.", "KyNyyyKoKyyyNyK.", "KyNyyyKoKyyyNyK.", "KyyNyKKKKKyNyyK.", ".KKKK.....KKKK.."], bow3 = (q, x, y) => q.text(x, y, BOW3, { K, y: YL, N: NV, o: YL1 });
/* larger eyes with a light in them */
const eyes = (q, x, y, gap, mood) => { for (const u of [x, x + gap]) { if (mood === "shut") q.rect(u - 1, y + 2, 4, 1, K); else if (mood === "glad") q.text(u - 1, y, [".##.", "#..#"], { "#": K }); else { q.rect(u, y, 3, 4, K); q.set(u, y, W0); q.set(u + 2, y + 3, "#7480b8"); } } };
const ear = (q, b, p, inner) => own(q, 0, b, q.w, q.h, K, d => { d.poly(p, W0); if (inner) d.poly(inner, PK); });
const upright = (x, y) => [[[x, y + 3], [x + 3, y], [x + 6, y + 2], [x + 7, y + 9], [x + 7, y + 17], [x, y + 17], [x - 1, y + 9]], [[x + 2, y + 5], [x + 4, y + 4], [x + 5, y + 9], [x + 4, y + 13], [x + 2, y + 12], [x + 1, y + 9]]];
/* a small body in the uniform: blazer with its yellow edge, skirt, two feet */
function uniform(q, X, Y, step, wide = 7, top = Y - 15) { const b = BOB[step], [ax, ay, bx, by] = FEET[step];
  own(q, 0, 0, q.w, q.h, K, d => d.ell(X - 5 + bx, Y - 1.5 + by, 3.4, 2.2, W1)); own(q, 0, 0, q.w, q.h, K, d => d.ell(X + 5 + ax, Y - 1.5 + ay, 3.6, 2.4, W0));
  own(q, 0, b, q.w, q.h, K, d => { d.poly([[X - wide, Y - 8], [X + wide, Y - 8], [X + wide + 3, Y - 2], [X - wide - 3, Y - 2]], BG); d.rect(X - wide - 3, Y - 3, wide * 2 + 6, 1, BG1, true); for (const u of [-3, 3]) d.line(X + u, Y - 7, X + u * 1.5, Y - 3, BG1, true); });
  own(q, 0, b, q.w, q.h, K, d => { d.poly([[X - wide + 1, top], [X + wide - 1, top], [X + wide + 1, Y - 7], [X - wide - 1, Y - 7]], NV); d.each((x, y, c) => c && x > X + wide - 3 ? NV1 : undefined); d.rect(X - wide - 1, Y - 8, wide * 2 + 2, 1, YL, true); d.path([[X - wide + 2, top + 2], [X - wide + 1, top + 4], [X - wide + 3, top + 5]], YL, true); }); return b; }
const paw = (q, b, x0, y0, x1, y1) => { own(q, 0, b, q.w, q.h, K, d => d.poly([[x0 - 1.5, y0], [x0 + 1.5, y0], [x1 + 1.5, y1], [x1 - 1.5, y1]], NV)); own(q, 0, b, q.w, q.h, K, d => d.ell(x1, y1 + 1, 1.9, 1.7, W0)); };
const head = (q, b, X, y, rx, ry) => own(q, 0, b, q.w, q.h, K, d => { d.ell(X, y, rx, ry, W1); d.ell(X - .7, y - .8, rx - .8, ry - .8, W0, true); });

/* 가: two heads high. A large round head, a small uniform */
function rabbitB(step = 0, mood = "") { const q = new Dots(46, 54), X = 22, Y = 52, b = uniform(q, X, Y, step); paw(q, b, X - 7, Y - 13, X - 9, Y - 8); paw(q, b, X + 7, Y - 13, X + 9, Y - 8);
  for (const x of [X - 10, X + 3]) ear(q, b, ...upright(x, 1)); head(q, b, X, 26, 15.5, 11.5); q.rect(X - 9, 16 + b, 6, 2, W0).rect(X + 4, 16 + b, 6, 2, W0);
  eyes(q, X + 1, 23 + b, 9, mood); q.rect(X - 4, 28 + b, 3, 2, PK).rect(X + 14, 28 + b, 2, 2, PK); q.text(X + 4, 28 + b, mood === "glad" ? ["#####", "#rrr#", ".###."] : ["#.#.#", ".#.#."], { "#": K, r: PK2 }); bow2(q, X - 5, 35 + b); return q; }
/* 나: soft as a rice cake, like the friends beside it; only the bow of the uniform */
function rabbitC(step = 0, mood = "") { const q = new Dots(40, 50), X = 19, Y = 47, b = BOB[step]; for (const x of [X - 9, X + 2]) ear(q, b, ...upright(x, 6)); cake(q, 27, 23, W0, W1, step, X, Y).body();
  LID = mood; eye(q, X + 1, 30 + b); eye(q, X + 9, 30 + b); LID = ""; q.rect(X - 3, 34 + b, 3, 2, PK).rect(X + 12, 34 + b, 2, 2, PK); q.text(X + 4, 34 + b, ["#.#.#", ".#.#."], { "#": K }); bow2(q, X - 3, 38 + b); return q; }
/* 다: one ear hangs. Three heads high, large eyes */
function rabbitD(step = 0, mood = "") { const q = new Dots(50, 60), X = 22, Y = 58, b = uniform(q, X, Y, step, 8, Y - 20); paw(q, b, X - 8, Y - 17, X - 11, Y - 10); paw(q, b, X + 8, Y - 17, X + 11, Y - 10);
  ear(q, b, ...upright(X - 10, 2)); ear(q, b, [[X + 3, 20], [X + 3, 9], [X + 6, 5], [X + 12, 5], [X + 18, 9], [X + 20, 15], [X + 17, 17], [X + 13, 12], [X + 10, 12], [X + 10, 20]], [[X + 12, 8], [X + 15, 10], [X + 17, 14], [X + 15, 13], [X + 12, 10]]);
  head(q, b, X, 27, 15.5, 11.5); q.rect(X - 9, 17 + b, 6, 2, W0).rect(X + 4, 17 + b, 6, 2, W0); eyes(q, X + 1, 24 + b, 9, mood); q.rect(X - 4, 29 + b, 3, 2, PK).rect(X + 14, 29 + b, 2, 2, PK); q.text(X + 5, 29 + b, mood === "glad" ? ["###", "#r#", ".#."] : ["#.#", ".#."], { "#": K, r: PK2 }); bow3(q, X - 8, 36 + b); return q; }
/* 라: as on the badge of the school: the blue book with the emblem in its paws */
function rabbitE(step = 0, mood = "") { const q = new Dots(46, 54), X = 22, Y = 52, b = uniform(q, X, Y, step); for (const x of [X - 10, X + 3]) ear(q, b, ...upright(x, 1)); head(q, b, X, 26, 15.5, 11.5); q.rect(X - 9, 16 + b, 6, 2, W0).rect(X + 4, 16 + b, 6, 2, W0);
  eyes(q, X + 1, 23 + b, 9, mood === "" ? "glad" : mood); q.rect(X - 4, 28 + b, 3, 2, PK).rect(X + 14, 28 + b, 2, 2, PK); q.text(X + 4, 28 + b, ["#.#.#", ".#.#."], { "#": K });
  own(q, 0, b, q.w, q.h, K, d => { d.poly([[X - 9, 36], [X, 38], [X + 9, 36], [X + 9, 46], [X, 48], [X - 9, 46]], "#2f5599"); d.rect(X, 38, 1, 10, "#22407a", true); d.ell(X - 4.5, 41.5, 2.6, 2.6, W0, true); d.set(X - 5, 41, "#2f5599").set(X - 4, 42, "#2f5599"); }); for (const e of [-1, 1]) own(q, 0, b, q.w, q.h, K, d => d.ell(X + e * 9.5, 43, 2, 2, W0)); return q; }

/* ── second round, after looking at what makes the well-loved ones lovely: a head larger than the body, the face low on it, the eyes small and far apart, a mouth of three dots, nothing pointed. They look at you ── */
const INK2 = "#3f4474", SH = "#e6e3f3", BL = "#ffb8c4";
const dot2 = (q, x, y, mood) => { if (mood === "shut") q.rect(x - 1, y + 1, 4, 1, INK2); else if (mood === "glad") q.text(x - 1, y, [".##.", "#..#"], { "#": INK2 }); else q.rect(x, y, 2, 3, INK2); };
/* the face: x the middle, y the line of the eyes, wide: half the way between them */
const face2 = (q, x, y, wide, mood) => { dot2(q, x - wide - 1, y, mood); dot2(q, x + wide - 1, y, mood); q.rect(x - wide - 6, y + 3, 4, 2, BL).rect(x + wide + 2, y + 3, 4, 2, BL); if (mood === "glad") q.text(x - 2, y + 2, ["####", "#rr#", ".##."], { "#": INK2, r: PK2 }); else q.text(x - 1, y + 2, ["#.#", ".#."], { "#": INK2 }); };
const round2 = (q, b, x, y, rx, ry, c = W0, s = SH) => own(q, 0, b, q.w, q.h, INK2, d => { d.ell(x, y, rx, ry, s); d.ell(x - .8, y - .9, rx - .9, ry - .9, c, true); });
const ear2 = (q, b, x, y, rx, ry, pink = true) => own(q, 0, b, q.w, q.h, INK2, d => { d.ell(x, y, rx, ry, W0); if (pink) { const h = Math.round(ry * 2 - 6); d.rect(Math.round(x) - 1, Math.round(y - ry) + 3, 2, h, BL, true); d.rect(Math.round(x) - 1, Math.round(y - ry) + 3, 1, 1, W0, true); } });
const foot2 = (q, x, y, step) => { const [ax, ay, bx, by] = FEET[step]; own(q, 0, 0, q.w, q.h, INK2, d => d.ell(x - 5 + bx * .6, y - 1.2 + by, 3.2, 2, SH)); own(q, 0, 0, q.w, q.h, INK2, d => d.ell(x + 5 + ax * .6, y - 1.2 + ay, 3.2, 2, W0)); };
const ribbon = (q, x, y) => own(q, x - 6, y - 1, 13, 7, INK2, d => { d.text(1, 1, ["yy.....yy", "yyyy.yyyy", "yNyyoyyNy", "yyyy.yyyy", "yy.....yy"], { y: YL, N: NV, o: YL1 }); });
/* ㄱ: a rice cake with ears. One round shape, no neck, the smallest ears */
function rabbit1(step = 0, mood = "") { const q = new Dots(44, 42), X = 22, Y = 40, b = BOB[step]; foot2(q, X - 1, Y, step); ear2(q, b, X - 8, 9, 3.6, 6.6); ear2(q, b, X + 8, 9, 3.6, 6.6);
  own(q, 0, b, q.w, q.h, INK2, d => { d.ell(X, 23, 14.4, 10.6, SH).ell(X, 28.5, 17.2, 9.6, SH); d.ell(X - .8, 22.2, 13.6, 9.8, W0, true).ell(X - .8, 27.6, 16.2, 8.6, W0, true); }); face2(q, X, 25 + b, 8, mood); ribbon(q, X, 32 + b); return q; }
/* ㄴ: a round head on a small uniform; upright ears, close together */
function rabbit2(step = 0, mood = "") { const q = new Dots(44, 54), X = 22, Y = 52, b = BOB[step]; foot2(q, X - 1, Y, step);
  own(q, 0, b, q.w, q.h, INK2, d => { d.poly([[X - 6, 37], [X + 6, 37], [X + 9, 49], [X - 9, 49]], NV); d.rect(X - 9, 47, 18, 1, YL, true); d.each((x, y, c) => c === NV && x > X + 5 ? NV1 : undefined); }); for (const e of [-1, 1]) own(q, 0, b, q.w, q.h, INK2, d => d.ell(X + e * 9.5, 43, 2.3, 2.3, W0));
  ear2(q, b, X - 6, 9, 3.8, 8.6); ear2(q, b, X + 6, 9, 3.8, 8.6); round2(q, b, X, 26, 16.4, 12.4); q.rect(X - 8, 15 + b, 5, 2, W0).rect(X + 4, 15 + b, 5, 2, W0); face2(q, X, 28 + b, 8, mood); ribbon(q, X, 37 + b); return q; }
/* ㄷ: ears that hang. A round head, a small white body, the collar of the uniform */
function rabbit3(step = 0, mood = "") { const q = new Dots(52, 48), X = 26, Y = 46, b = BOB[step]; foot2(q, X - 1, Y, step); round2(q, b, X, 38, 9.4, 7.4);
  for (const e of [-1, 1]) own(q, 0, b, q.w, q.h, INK2, d => { d.poly([[X + e * 8, 12], [X + e * 14, 12], [X + e * 19, 17], [X + e * 21, 26], [X + e * 19, 33], [X + e * 15, 33], [X + e * 13, 27], [X + e * 12, 19]], W0); d.ell(X + e * 17, 26.5, 1.7, 4.2, BL); });
  round2(q, b, X, 23, 15, 11.6); q.rect(X - 13, 13 + b, 5, 3, W0).rect(X + 9, 13 + b, 5, 3, W0); q.rect(X - 1, 10 + b, 2, 2, W0).set(X - 2, 11 + b, INK2).set(X + 1, 11 + b, INK2).rect(X - 1, 9 + b, 2, 1, INK2); face2(q, X, 25 + b, 7, mood); ribbon(q, X, 34 + b); return q; }
/* ㄹ: the colours of the school as a hooded cape; the ears come through */
function rabbit4(step = 0, mood = "") { const q = new Dots(46, 52), X = 23, Y = 50, b = BOB[step]; foot2(q, X - 1, Y, step);
  own(q, 0, b, q.w, q.h, INK2, d => { d.poly([[X - 9, 35], [X + 9, 35], [X + 12, 47], [X - 12, 47]], NV); d.rect(X - 12, 45, 24, 1, YL, true); d.each((x, y, c) => c === NV && x > X + 7 ? NV1 : undefined); }); for (const e of [-1, 1]) own(q, 0, b, q.w, q.h, INK2, d => d.ell(X + e * 5.5, 42.5, 2.1, 2, W0));
  ear2(q, b, X - 6, 8, 3.6, 7.6); ear2(q, b, X + 6, 8, 3.6, 7.6);
  own(q, 0, b, q.w, q.h, INK2, d => { d.ell(X, 24, 17, 13.4, NV1); d.ell(X - .8, 23.2, 16, 12.4, NV, true); }); q.rect(X - 8, 13 + b, 5, 2, NV).rect(X + 4, 13 + b, 5, 2, NV);
  own(q, 0, b, q.w, q.h, YL, d => { d.ell(X, 26.5, 12.4, 9.4, SH); d.ell(X - .6, 25.8, 11.6, 8.6, W0, true); }); face2(q, X, 26 + b, 6, mood); ribbon(q, X, 36 + b); return q; }
/* the sheep in the same way: it looks at you, the face low in its wool */
function sheep2(step = 0, mood = "") { const q = new Dots(48, 46), X = 24, Y = 44, b = BOB[step], C = "#fffaf0", D = "#e8e1ee", F = "#ffe6da", F2 = "#f6cfc4", [ax, ay, bx, by] = FEET[step];
  for (const [x, dx, dy] of [[X - 6, bx, by], [X + 6, ax, ay]]) own(q, 0, 0, q.w, q.h, INK2, d => d.rect(x - 2 + Math.round(dx * .6), Y - 4 + dy, 4, 4, "#d9b09a"));
  const wool = (list, cx, cy, rx, ry) => own(q, 0, b, q.w, q.h, INK2, d => { list.forEach(([x, y, r]) => d.ell(x, y, r, r, D)); d.ell(cx, cy, rx, ry, D); list.forEach(([x, y, r]) => d.ell(x - .7, y - .8, r - .9, r - .9, C, true)); d.ell(cx - .5, cy - .6, rx - .6, ry - .6, C, true); });
  wool([[X - 10, 33, 6], [X + 10, 33, 6], [X - 5, 37, 5.5], [X + 5, 37, 5.5]], X, 33, 10, 7); wool([[X - 14, 19, 6], [X - 10, 11, 6.4], [X, 8, 7], [X + 10, 11, 6.4], [X + 14, 19, 6], [X - 12, 26, 5.5], [X + 12, 26, 5.5]], X, 18, 13, 11);
  for (const e of [-1, 1]) own(q, 0, b, q.w, q.h, INK2, d => d.ell(X + e * 16.5, 22, 4, 2.6, F)); own(q, 0, b, q.w, q.h, INK2, d => { d.ell(X, 23, 11.4, 8.6, F2); d.ell(X - .6, 22.4, 10.8, 8, F, true); });
  for (const e of [-1, 1]) own(q, 0, b, q.w, q.h, INK2, d => d.ell(X + e * 13, 12.5, 2.2, 2.2, YL)); face2(q, X, 21 + b, 5, mood); return q; }
