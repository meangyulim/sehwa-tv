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
