/* the time of day and the month in the sky, facing the listing: the figures are made of characters like the emblem, the month is plain text */
let now = () => new Date();                                                 // the clock of the computer; the checks put their own time here
const SITE = { x: .0145, y: .104, size: .08, text: .0174 };                  // left edge and middle of the clock and month, height of the figures and of the text, all in parts of the screen
const oval = (x0, y0, x1, y1, a = 1) => { const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, k = .55, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2; return [
  [0, "S", [[cx, y0], [cx - rx * k, y0], [x0, cy - ry * k], [x0, cy]]], [a, "S", [[x0, cy], [x0, cy + ry * k], [cx - rx * k, y1], [cx, y1]]],
  [a, "S", [[cx, y1], [cx + rx * k, y1], [x1, cy + ry * k], [x1, cy]]], [0, "S", [[x1, cy], [x1, cy - ry * k], [cx + rx * k, y0], [cx, y0]]]]; };
const FIGURES = [
  [[0, "S", [[.5, 0], [.24, 0], [.1, .12], [.1, .32]]], [1, "L", [[.1, .32], [.1, .68]]], [0, "S", [[.1, .68], [.1, .88], [.24, 1], [.5, 1]]], [0, "S", [[.5, 1], [.76, 1], [.9, .88], [.9, .68]]], [1, "L", [[.9, .68], [.9, .32]]], [0, "S", [[.9, .32], [.9, .12], [.76, 0], [.5, 0]]]],
  [[1, "L", [[.56, 0], [.56, 1]]], [0, "L", [[.2, .2], [.56, 0]]]],
  [[0, "S", [[.1, .26], [.12, .08], [.28, 0], [.5, 0]]], [1, "S", [[.5, 0], [.76, 0], [.9, .12], [.9, .29]]], [0, "S", [[.9, .29], [.9, .5], [.5, .66], [.1, 1]]], [0, "L", [[.1, 1], [.94, 1]]]],
  [[0, "S", [[.1, .16], [.18, .05], [.3, 0], [.48, 0]]], [1, "S", [[.48, 0], [.74, 0], [.86, .1], [.86, .25]]], [0, "S", [[.86, .25], [.86, .4], [.72, .48], [.4, .48]]], [1, "S", [[.44, .48], [.76, .48], [.92, .58], [.92, .74]]], [0, "S", [[.92, .74], [.92, .92], [.74, 1], [.48, 1]]], [0, "S", [[.48, 1], [.28, 1], [.14, .94], [.06, .82]]]],
  [[1, "L", [[.72, 0], [.72, 1]]], [0, "L", [[.72, 0], [.06, .7]]], [0, "L", [[.06, .7], [.98, .7]]]],
  [[0, "L", [[.86, 0], [.18, 0]]], [1, "L", [[.18, 0], [.18, .44]]], [0, "S", [[.18, .44], [.3, .37], [.4, .36], [.52, .36]]], [1, "S", [[.52, .36], [.78, .36], [.92, .48], [.92, .67]]], [0, "S", [[.92, .67], [.92, .88], [.74, 1], [.48, 1]]], [0, "S", [[.48, 1], [.28, 1], [.14, .94], [.06, .83]]]],
  [[0, "S", [[.84, .1], [.76, .03], [.66, 0], [.54, 0]]], [1, "S", [[.54, 0], [.24, 0], [.1, .22], [.1, .64]]], ...oval(.1, .4, .92, 1)],
  [[0, "L", [[.06, 0], [.92, 0]]], [1, "L", [[.92, 0], [.38, 1]]]],
  [...oval(.16, 0, .84, .46), ...oval(.08, .46, .92, 1)],
  [[0, "S", [[.16, .9], [.24, .97], [.34, 1], [.46, 1]]], [1, "S", [[.46, 1], [.76, 1], [.9, .78], [.9, .36]]], ...oval(.08, 0, .9, .6)]];
const month = document.createElement("pre"), day = document.createElement("pre"); month.id = "month"; day.id = "day"; $("hud").after(day, month);
const WEEK = ["SU", "MO", "TU", "WE", "TH", "FR", "SA"], MONTHS = "JAN FEB MAR APR MAY JUN JUL AUG SEP OCT NOV DEC".split(" "), FEAST = { "11-25": 1, "0-1": 1 };
let figures = [], slots = [], written = "", dated = "", CLOCK = null;
/* the dark, quiet ground under it, with an uneven edge */
const underClock = (x, y) => CLOCK && Math.max(0, Math.abs(x - CLOCK[0]) - CLOCK[2]) / CLOCK[4] + Math.max(0, Math.abs(y - CLOCK[1]) - CLOCK[3]) / CLOCK[5] < .04 + .96 * hsh(Math.floor(x / cw) * 5.3 + Math.floor(y / ch) * 31.9);
function eachUnder(put) {
  if (!CLOCK) return; const [x, y, w, h, mx, my] = CLOCK;
  for (let r = Math.max(0, (y - h - my) / ch | 0); r < Math.min(rows, (y + h + my) / ch); r++) for (let c = Math.max(0, (x - w - mx) / cw | 0); c < Math.min(cols, (x + w + mx) / cw); c++) if (underClock((c + .5) * cw, (r + .5) * ch)) put(r * cols + c);
}
function setClock() {
  const W = canvas.width, H = canvas.height, px = H / parseFloat($("stage").style.height), keep = gridNow; useGrid(1);
  const tall = H * SITE.size, wide = tall * .6, step = tall * .84, colon = tall * .42, letters = H * SITE.text, em = letters * .602, line = letters * 1.32;
  const whole = step * 4 + colon - (step - wide), monthW = em * 28, gap = letters * 1.7, all = whole + gap + monthW, left = W * SITE.x, mid = H * SITE.y;
  const pen = tall * .128, m = pen, put = f => (x, y) => f.push({ x: x - m, y: y - m, h: rnd(), k: rnd() });      // whole characters in even rows, like the two characters in the emblem
  figures = FIGURES.map(q => { const f = []; strokes(g => { g.lineWidth = pen; g.lineCap = g.lineJoin = "round"; g.translate(m, m); for (const [, kind, v] of q) { const at = v.map(([a, b]) => [pen / 2 + a * (wide - pen), pen / 2 + b * (tall - pen)]); g.beginPath(); g.moveTo(...at[0]); if (kind === "L") g.lineTo(...at[1]); else g.bezierCurveTo(...at[1], ...at[2], ...at[3]); g.stroke(); } }, 0, 0, wide + m * 2, tall + m * 2, .42, 0, put(f)); return f; });
  figures[10] = []; for (const v of [.3, .72]) for (const a of [-.5, .5]) for (const b of [-1, 0, 1]) figures[10].push({ x: colon * .3 + b * fw, y: tall * v + a * fh, h: rnd(), k: rnd() });
  const top = mid - line * 2.75; slots = [0, 1, 2, 3, 4].map(n => ({ x: left + n * step - (n > 2 ? step - colon : 0), y: top, n: -1, was: -1, at: -9e9 })); written = dated = "";
  for (const [e, x, y] of [[day, left, top + tall + line * .62], [month, left + whole + gap, mid - line * 3.5]]) { e.style.left = x / px + "px"; e.style.top = y / px + "px"; e.style.fontSize = letters * (e === day ? 1.22 : 1) / px + "px"; e.style.lineHeight = line * (e === day ? 1.22 : 1) / px + "px"; }
  day.style.width = whole / px + "px";
  CLOCK = [left + all / 2, mid, all / 2 + letters * .6, line * 3.5, letters * 5, line * .8]; useGrid(keep);
}
function writeMonth(d) {
  const y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate(), today = d.getDate();
  let s = WEEK.map((q, i) => `<i class="${i ? "" : "red"}"> ${q} </i>`).join("");
  for (let c = 0; c < first + last; c++) {
    if (c % 7 === 0) s += "\n"; const n = c - first + 1; if (n < 1) { s += "    "; continue; }
    const feast = FEAST[m + "-" + n], w = String(n).padStart(2), k = [c % 7 === 0 || feast ? "red" : "", n === today ? "today" : n < today ? "gone" : ""].join(" ");
    s += `<b class="${k}">${n === today ? `[${w}]` : feast ? ` ${w}*` : ` ${w} `}</b>`;
  }
  month.innerHTML = s; day.textContent = `${["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][d.getDay()]} ${today} ${MONTHS[m]} ${y}`;
}
function drawClock(t) {
  if (!CLOCK) return; const d = now(), at = performance.now(), text = String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"), date = d.toDateString(), H = canvas.height;
  if (text !== written) { [...text].forEach((q, i) => { const s = slots[i], n = q === ":" ? 10 : +q; if (s.n === n) return; s.was = s.n; s.n = n; s.at = written ? at : -9e9; }); written = text; }
  if (date !== dated) { dated = date; writeMonth(d); }
  for (const s of slots) { const k = (at - s.at) / 2600; for (const [n, coming] of k < 1 ? [[s.was, false], [s.n, true]] : [[s.n, true]]) for (const p of figures[n] || []) {      // a new minute: the old figure goes out letter by letter while the new one lights up
    const show = k >= 1 ? 1 : coming ? smooth((k - .3 - .4 * p.h) / .3) : 1 - smooth((k - .4 * p.h) / .3); if (show < .04) continue;
    const x = s.x + p.x, y = s.y + p.y, turn = t * (1.1 + .5 * p.k) + p.h * 211 + s.x, flash = Math.pow(Math.max(0, Math.cos(turn)), 190), wave = .5 + .5 * Math.sin(x / H * 9 - t * .9);
    let level = .8 + .16 * wave + .08 * (p.h - .5), ink = E_CHAMP; if (n === 10) level *= .62 + .38 * Math.cos(d.getSeconds() * Math.PI); if (flash > .3) { ink = E_WHITE; level = 1; }
    flying.push(1, 10 + Math.round(clamp(.35 + .4 * wave + .5 * (p.h - .5)) * 3), (ink * 2 + 1) * LV + Math.round(clamp(level * show) * (LV - 1)), x, y);
    if (flash > .06 && p.h * 7 % 1 < .4) flare(x, y, H * (.024 + .018 * p.k), flash * show, p.k < .6 ? 2 : 3);
  } }
}
