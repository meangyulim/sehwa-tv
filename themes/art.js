/* What the works share: shapes drawn as outlines become fields of distance, so their edges stay sharp on any screen, and can be blurred, thickened or read as light */
/* draw(a): fills in white on black, in units of the picture's height with y upwards and the origin in the middle (x: ±.889, y: ±.5). Returns numbers 0–255: 128 at the edge, more inside; `far` is the distance at which they end */
function field(draw, w, h, far, box = [-8 / 9, -.5, 16 / 9, 1]) {
  const c = document.createElement("canvas"), a = c.getContext("2d"), INF = 1e9; c.width = w; c.height = h; a.fillStyle = "#000"; a.fillRect(0, 0, w, h); a.setTransform(w / box[2], 0, 0, -h / box[3], -box[0] * w / box[2], h + box[1] * h / box[3]); a.fillStyle = a.strokeStyle = "#fff"; a.lineCap = a.lineJoin = "round"; draw(a);
  const d = a.getImageData(0, 0, w, h).data, n = w * h, out = new Uint8Array(n), into = new Float32Array(n), away = new Float32Array(n), unit = box[3] / h;
  for (let i = 0; i < n; i++) { const v = d[i * 4] / 255; into[i] = v >= 1 ? 0 : v <= 0 ? INF : Math.pow(Math.max(0, .5 - v), 2); away[i] = v <= 0 ? 0 : v >= 1 ? INF : Math.pow(Math.max(0, v - .5), 2); }
  const m = Math.max(w, h), f = new Float32Array(m), v = new Uint16Array(m), z = new Float32Array(m + 1), line = (g, at, step, len) => {
    for (let q = 0; q < len; q++) f[q] = g[at + q * step]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < len; q++) { let s; do { const r = v[k]; s = (f[q] - f[r] + q * q - r * r) / (q - r) / 2; } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = INF; }
    for (let q = 0, k = 0; q < len; q++) { while (z[k + 1] < q) k++; const r = v[k]; g[at + q * step] = f[r] + (q - r) * (q - r); } };
  for (const g of [into, away]) { for (let x = 0; x < w; x++) line(g, x, w, h); for (let y = 0; y < h; y++) line(g, y * w, 1, w); }
  for (let i = 0; i < n; i++) out[i] = clamp(Math.round(128 + (Math.sqrt(away[i]) - Math.sqrt(into[i])) * unit / far * 127), 0, 255);
  return { data: out, w, h };
}
/* up to four fields in one picture for the graphics chip */
function fields(unit, ...list) {
  const { w, h } = list[0], d = new Uint8Array(w * h * 4); list.forEach((f, k) => { for (let i = 0; i < w * h; i++) d[i * 4 + k] = f.data[i]; });
  const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
  const up = new Uint8Array(d.length); for (let y = 0; y < h; y++) up.set(d.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, w, h, 0, g.RGBA, g.UNSIGNED_BYTE, up);
  for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t;
}
/* the emblem's figure in the same units: middle, radius */
const emblemPath = (a, x, y, r, ring) => { a.save(); a.translate(x, y); a.scale(r / EMBLEM.r, -r / EMBLEM.r); a.translate(-EMBLEM.x, -EMBLEM.y); if (ring) { a.lineWidth = ring; a.beginPath(); a.arc(EMBLEM.x, EMBLEM.y, 90, 0, TAU); a.stroke(); } a.beginPath(); a.arc(109.7, 57.6, 17.4, 0, TAU); a.fill(); a.fill(new Path2D(EMBLEM.book)); a.fill(new Path2D(EMBLEM.name)); a.restore(); };
/* the words come when the picture is there for them */
const words = on => document.body.classList.toggle("bare", !on); words(false);
