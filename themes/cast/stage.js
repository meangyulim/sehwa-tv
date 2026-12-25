/* A stage for the casts (cast/*.js). What they draw with the 2D pen is set on one sheet when the page opens; from then on every figure in a frame is a piece of that sheet, moved, turned and tinted by the graphics chip.
   Lengths are pixels of a Full HD picture: x from the middle, y downwards. Needs common.js before it */
function Stage() {
  const P = program("attribute vec2 at, to, how; attribute vec3 ink; uniform float wide; varying vec2 uv, q; varying vec3 c; void main() { uv = to; q = how; c = ink; gl_Position = vec4(at.x / (540. * wide), 1. - at.y / 540., 0., 1.); }",
    "uniform sampler2D pic; varying vec2 uv, q; varying vec3 c; void main() { vec4 p = texture2D(pic, uv); gl_FragColor = vec4(p.rgb * c, p.a * (1. - q.y)) * q.x; }", ["at", "to", "how", "ink"]);
  const SPACE = 1200, STEP = 54, data = new Float32Array(SPACE * STEP), quads = g.createBuffer(), PARTS = {}, WHITE = [1, 1, 1], NONE = {}, K = { n: 0, wide: 1.78 }; let sheet = null;
  g.bindBuffer(g.ARRAY_BUFFER, quads); g.bufferData(g.ARRAY_BUFFER, data.byteLength, g.DYNAMIC_DRAW);
  /* list: [name, [x, y, w, h]: the box round the figure, seen from its own origin, f(a): draws it there, size: the largest it will be shown]. Call it again when the window has changed, or a figure has */
  K.set = list => { const S = Math.max(.5, Math.min(2, canvas.height / 1080)), WD = 2048, cells = list.map(([n, box, f, size]) => ({ n, box, f, w: Math.ceil(box[2] * S * (size || 1)), h: Math.ceil(box[3] * S * (size || 1)) })).sort((a, b) => b.h - a.h); let x = 0, y = 0, row = 0;
    for (const c of cells) { if (x + c.w + 4 > WD) { x = 0; y += row; row = 0; } c.x = x + 2; c.y = y + 2; x += c.w + 4; row = Math.max(row, c.h + 4); }
    const H = Math.ceil((y + row) / 8) * 8, cv = document.createElement("canvas"), a = cv.getContext("2d"); cv.width = WD; cv.height = H;
    for (const c of cells) { a.save(); a.beginPath(); a.rect(c.x - 1, c.y - 1, c.w + 2, c.h + 2); a.clip(); a.translate(c.x, c.y); a.scale(c.w / c.box[2], c.h / c.box[3]); a.translate(-c.box[0], -c.box[1]); c.f(a); a.restore(); PARTS[c.n] = { box: c.box, u: c.x / WD, v: 1 - c.y / H, w: c.w / WD, h: -c.h / H }; }
    if (sheet) g.deleteTexture(sheet); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); sheet = texture(cv, 0, false, g.RGBA); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); };
  K.flush = () => { if (!K.n) return; const u = use(P, quads, [2, 2, 2, 3]); g.bufferSubData(g.ARRAY_BUFFER, 0, data.subarray(0, K.n * STEP)); g.uniform1i(u.pic, 0); g.uniform1f(u.wide, K.wide); g.drawArrays(g.TRIANGLES, 0, K.n * 6); K.n = 0; };
  const corner = (i, x, y, u, v, a, l, c) => { data[i] = x; data[i + 1] = y; data[i + 2] = u; data[i + 3] = v; data[i + 4] = a; data[i + 5] = l; data[i + 6] = c[0]; data[i + 7] = c[1]; data[i + 8] = c[2]; };
  /* o: k size, kx, ky, turn, a (how solid), l (1: light, added to what lies under it), c (colour) */
  K.put = (name, x, y, o = NONE) => { const p = PARTS[name], a = o.a === undefined ? 1 : o.a; if (!p || a <= .004) return; if (K.n >= SPACE) K.flush(); const k = o.k === undefined ? 1 : o.k, kx = k * (o.kx === undefined ? 1 : o.kx), ky = k * (o.ky === undefined ? 1 : o.ky), t = o.turn || 0, c = Math.cos(t), s = Math.sin(t), l = o.l || 0, col = o.c || WHITE;
    const u0 = p.box[0] * kx, u1 = u0 + p.box[2] * kx, v0 = p.box[1] * ky, v1 = v0 + p.box[3] * ky, at = K.n * STEP, ur = p.u + p.w, vb = p.v + p.h;
    corner(at, x + u0 * c - v0 * s, y + u0 * s + v0 * c, p.u, p.v, a, l, col); corner(at + 9, x + u1 * c - v0 * s, y + u1 * s + v0 * c, ur, p.v, a, l, col); corner(at + 18, x + u0 * c - v1 * s, y + u0 * s + v1 * c, p.u, vb, a, l, col); data.copyWithin(at + 27, at + 9, at + 27); corner(at + 45, x + u1 * c - v1 * s, y + u1 * s + v1 * c, ur, vb, a, l, col); K.n++; };
  return K;
}
