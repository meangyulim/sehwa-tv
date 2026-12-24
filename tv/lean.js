/* ───────────── television sets ─────────────
   The processor of a television is many times slower than that of a computer, so the work is shared out differently here.
   The tree, the wood and the aurora are worked out piece by piece, a few thousandths of a second in every picture, and each
   letter passes to its next state at a moment of its own. What moves all the time (snow, twinkling, the letters that make
   way for Santa) is left to the graphics chip, through its oldest and simplest interface (WebGL 1). The scene is the same. */
let lean = null, pen = null;                               // pen: takes the characters instead of the grid
const goneAt = t => 1 - Math.pow(1 - clamp((t - FADE) / (LOOP - FADE - .05)), tv ? 3 : 1), veilAt = t => smooth((t - .2) / 2.4) * (1 - smooth((t - LOOP + 2) / 1.9));
function aim(t) { const rot = t / 30 % 1 * TAU; cosR = Math.cos(rot); sinR = Math.sin(rot); midX = canvas.width * (tv ? P.tx : .5); midY = canvas.height * (tv ? P.cy : .49); return rot; }

const HEAD_V = `precision highp float; precision highp int; attribute vec2 corner; uniform vec2 view, tex; varying vec2 uv; varying vec4 colour;
vec4 onScreen(vec2 p) { return vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.); } const vec4 AWAY = vec4(2., 2., 2., 1.);
float smo(float k) { k = clamp(k, 0., 1.); return k * k * (3. - 2. * k); }
`, HEAD_F = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
varying vec2 uv; varying vec4 colour;
`, INK_F = "uniform sampler2D font; void main() { float a = texture2D(font, uv).r * colour.a; gl_FragColor = vec4(colour.rgb * a, a); }";
/* mask, one point per cell: when the quiet ground takes the cell, and how near the letter in it stands */
const NIGHT = `uniform sampler2D mask, inks; uniform float T, veil; uniform vec4 sheet; const float LAST = ${LEVELS - 1}.;
bool taken(float q) { return q < .002 || q < .998 && (veil > .98 || veil > .02 && veil > q); }
float beatOf(float h) { return pow(max(0., sin(T * (1.1 + 2.6 * fract(h * 31.)) + h * 300.)), 8.); }
vec4 inkOf(float m, float l) { return vec4(texture2DLod(inks, vec2((clamp(l, 0., LAST) + .5) / ${LEVELS}., (m + .5) / ${PALETTE.length}.), 0.).rgb, 1.); }
vec2 sheetAt(float g, vec2 s) { return (vec2(g * sheet.w, sheet.z) + corner * s) / tex; }
`;
const SHADERS = {
  cells: [["corner", "place", "was", "will"], `attribute vec4 place, was, will; uniform vec2 cell; uniform float blend; uniform vec4 ride, ride2;
float calm(float k) { k = clamp(k, 0., 1.); return k * k * k * (k * (k * 6. - 15.) + 10.); }
float route(float k) { return ride2.w > .5 ? .45 + .03 * sin(k * 9.5 + .6) : .305 + .018 * sin(k * 9.) - .14 * smo((k - .42) / .3); }
vec4 wake(vec2 p, float a, float b) {                        // the same as disturb()
  float nose = ride.x, u = ride.y, speed = ride.z, back = ride2.x, since = (nose + u * 3.2 - p.x) / speed, w = since - ${(8.4 + 2.2).toFixed(1)} * u / speed; if (since <= 0. || w > back) return vec4(0.);
  float open = u * ride2.y, off = p.y - view.y * route(p.x / view.x) + u * .45, far = abs(off), reach = open * 3.2; if (far > reach) return vec4(0.);
  float edge = 1. - smo(far / reach), hold = smo(since / (3.2 * u / speed)) * (1. - calm((w - .5 * far / reach - .15 * (b + 1.)) / (back - .8)));
  float R = open * hold * (1. + .2 * b), push = (sqrt(far * far + R * R) - far) * edge, swell = w > 0. ? u * .13 * edge * smo(w / .9) * (1. - smo(w / back)) * sin(w * 1.5 - far / u * 1.2) : 0., z = (p.x - nose + 6.3 * u) / (3. * u);
  return vec4(u * edge * hold * (.3 + .1 * a), (off < 0. ? -1. : 1.) * push + swell, edge * hold * a * .22, edge * hold * exp(-z * z));
}
void main() {
  float h = place.z; bool over = blend >= h; vec4 q = over ? will : was; gl_Position = AWAY; uv = vec2(0.); colour = vec4(0.);
  if (q.x < .5 || taken(place.w)) return;
  float l = (was.x < .5 || will.x < .5 ? q.z * (was.x < .5 ? .5 + .5 * smo((blend - h) / .3) : 1.) : mix(was.z, will.z, blend)) / 255. * LAST, m = q.y, g = q.x, b = q.w > .5 && q.w < 1.5 ? 0. : beatOf(h);
  if (q.w > 1.5) { if (b < .25) b = 0.; else { l += 1.; g = b > .4 && m == ${DRIFT}. ? 7. + (fract(h * 71.) < .4 ? 1. : 0.) : max(4., g); } }
  if (m == ${HAZE}. || m == ${FLAKE}. || b < .22) l += b * 6.;
  else {
    float c = fract(h * 977.); l += 2. + b * 5.;
    if (b > .4) {
      if (m >= 2. && m <= 4. || m == ${FAR}. || m == ${MIDWAY}.) m = c < .3 ? ${WARM}. : c < .5 ? ${SNOW}. : c < .62 ? 19. : 3.;
      else if (m == ${DRIFT}.) m = c < .55 ? ${WHITE}. : c < .8 ? 19. : ${MOON}.;
      else if (m == ${MOON}. || m == ${GOLD}.) m = c < .5 ? ${WHITE}. : ${WARM}.;
      else if (m == ${RED}.) m = c < .3 ? ${GOLD}. : ${RED}.;
    }
  }
  vec2 at = place.xy, s = sheet.xy + 2., p = (corner - .5) * s;
  if (ride.z > 0. && !(q.y > 17.5 && q.y < 18.5 || q.y > 19.5 && q.y < 21.5)) {                 // the aurora is far behind him
    vec4 d = wake(at, h * 2. - 1., fract(h * 57.) * 2. - 1.);
    if (abs(d.x) + abs(d.y) >= cell.x * .4) { at += d.xy; if (taken(texture2DLod(mask, at / view, 0.).r)) return; l += d.w * 5.; float c = cos(d.z), n = sin(d.z); p = vec2(p.x * c - p.y * n, p.x * n + p.y * c); }
  }
  uv = sheetAt(g, s); colour = inkOf(m, l); gl_Position = onScreen(at + p);
}`, INK_F, NIGHT],
  flakes: [["corner", "one", "two"], `attribute vec4 one; attribute vec3 two; uniform float fall;
void main() {
  vec2 at = vec2(fract(one.x + one.z * sin(${TAU} * two.x * fall + one.w) + 1.), fract(one.y + two.y * fall)); vec4 k = texture2DLod(mask, at, 0.); gl_Position = AWAY; uv = vec2(0.); colour = vec4(0.);
  if (taken(k.r) || k.a * 6. - 3. < two.z) return;
  float near = (2.2 - two.z) / 4.4; vec2 s = sheet.xy + 2.; uv = sheetAt(near > .45 ? 6. : 1., s); colour = inkOf(${FLAKE}., (.42 + .55 * near) * LAST + beatOf(one.w) * 5.); gl_Position = onScreen(at * view + (corner - .5) * s);
}`, INK_F, NIGHT],
  letters: [["corner", "at", "turn", "mark", "ink"], `attribute vec2 at; attribute float turn; attribute vec4 mark, ink; uniform vec4 sheet[8]; uniform vec2 solid;
void main() {
  colour = ink; if (mark.y > 14.5) { uv = solid / tex; gl_Position = onScreen(at + (corner - .5) * vec2(floor(turn), fract(turn) * 4096.)); return; }
  vec4 q = sheet[int(mark.y + .5)]; vec2 s = q.xy + 2., p = (corner - .5) * s; float c = cos(turn), n = sin(turn);
  uv = (vec2(mark.x * q.w, q.z) + corner * s) / tex; gl_Position = onScreen(at + vec2(p.x * c - p.y * n, p.x * n + p.y * c));
}`, INK_F, ""],
  lights: [["corner", "at", "kind"], `attribute vec4 at; attribute float kind; void main() { uv = vec2((kind + corner.x) / ${1 + FLARES.length}., corner.y); colour = vec4(at.w); gl_Position = onScreen(at.xy + (corner - .5) * at.z); }`,
    "uniform sampler2D shapes; void main() { gl_FragColor = vec4(texture2D(shapes, uv).rgb * colour.a, 0.); }", ""],
  shrink: [["corner"], "void main() { uv = corner; colour = vec4(0.); gl_Position = vec4(corner * 2. - 1., 0., 1.); }",
    "uniform sampler2D scene; uniform vec2 dot1; void main() { gl_FragColor = .25 * (texture2D(scene, uv + dot1) + texture2D(scene, uv - dot1) + texture2D(scene, uv + vec2(dot1.x, -dot1.y)) + texture2D(scene, uv + vec2(-dot1.x, dot1.y))); }", ""],
  finish: [["corner"], "void main() { uv = corner; colour = vec4(0.); gl_Position = vec4(corner * 2. - 1., 0., 1.); }",
    "uniform sampler2D scene, small; uniform vec3 ground; void main() { gl_FragColor = vec4(texture2D(scene, uv).rgb + .42 * max(texture2D(small, uv).rgb - ground, 0.), 1.); }", ""],
};

/* opens the simple interface; false when there is none, or when it is only imitated by the processor */
function goLean() {
  const c = document.createElement("canvas"), g = c.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance" }); if (!g) return false;
  const q = g.getExtension("WEBGL_debug_renderer_info"), name = String(g.getParameter(q ? q.UNMASKED_RENDERER_WEBGL : g.RENDERER));
  if (/swiftshader|llvmpipe|software|basic render/i.test(name) && !/[?&]gl\b/.test(location.search)) return false;
  const L = { canvas: c, g, name, front: null, back: null, job: null, cells: null, at: -9, blend: 1, since: -1e9, span: .3, took: .3, live: 0, turns: false, turn: 0, chars: 0, on: 0, seen: 0, count: 0, size: "" };
  for (const [k, n, m] of [["gleam", 1000, 3000], ["santa", 6000, 600], ["part0", 8000, 1000], ["part1", 5000, 1000], ["part2", 5000, 1000], ["code", 4000, 400]]) { const f = new Float32Array(n * 5); L[k] = { f, u: new Uint32Array(f.buffer), max: n, l: new Float32Array(m * 5), most: m, n: 0, m: 0 }; }
  const was = lean; lean = L; try { setUpLean(); } catch (e) { lean = was; return false; }
  c.style.cssText = "position:absolute;left:0;top:0;display:block"; canvas.after(c); canvas.style.visibility = "hidden"; glCanvas.remove(); glOn = fontsStale = true;
  codeCanvas.style.display = "none"; $("view").style.webkitMaskImage = $("view").style.maskImage = "none";
  c.addEventListener("webglcontextlost", e => e.preventDefault()); c.addEventListener("webglcontextrestored", () => { setUpLean(); L.front = null; L.size = ""; fontsStale = true; });
  return true;
}
const plain = (g, filter) => { for (const [k, v] of [[g.TEXTURE_MIN_FILTER, filter], [g.TEXTURE_MAG_FILTER, filter], [g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); };
function setUpLean() {
  const L = lean, g = L.g; L.many = g.getExtension("ANGLE_instanced_arrays"); if (!L.many || g.getParameter(g.MAX_VERTEX_TEXTURE_IMAGE_UNITS) < 2) throw Error("chip");
  L.use = {}; for (const [name, [inputs, vs, fs, more]] of Object.entries(SHADERS)) {
    const p = g.createProgram(); for (const [k, q] of [[g.VERTEX_SHADER, HEAD_V + more + vs], [g.FRAGMENT_SHADER, HEAD_F + fs]]) { const h = g.createShader(k); g.shaderSource(h, q); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS) && !g.isContextLost()) throw Error(name + ": " + g.getShaderInfoLog(h)); g.attachShader(p, h); }
    inputs.forEach((q, n) => g.bindAttribLocation(p, n, q)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw Error(name + ": " + g.getProgramInfoLog(p));
    const at = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const u = g.getActiveUniform(p, i).name.replace("[0]", ""); at[u] = g.getUniformLocation(p, u); } L.use[name] = { p, at, inputs: inputs.length };
  }
  const fill = data => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); return b; };
  L.corner = fill(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1])); L.flakes = fill(new Float32Array(flakes.flatMap(f => [f.x, f.y, f.sway, f.ph, f.cyc, f.wraps, f.z])));
  for (const k of ["place", "state"]) L[k] = g.createBuffer(); for (const k of ["gleam", "santa", "part0", "part1", "part2", "code"]) { L[k].b = g.createBuffer(); L[k].c = g.createBuffer(); L[k].fresh = true; }
  for (const k of ["font", "shapes", "inks", "maskT", "scene", "small"]) L[k] = g.createTexture(); L.frame = g.createFramebuffer(); L.frame2 = g.createFramebuffer();
  g.bindTexture(g.TEXTURE_2D, L.shapes); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, shapeSheet()); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); plain(g, g.LINEAR);
  g.pixelStorei(g.UNPACK_ALIGNMENT, 1);
}
/* the sheets of characters, handed over by drawFonts() */
function takeFonts(c) {
  const L = lean, g = L.g; g.bindTexture(g.TEXTURE_2D, L.font); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, c); plain(g, g.LINEAR); L.tex = [c.width, c.height];
  L.solid = [SIGNS.length * sheets[0][3] + 1 + sheets[0][0] / 2, sheets[0][2] + 1 + sheets[0][1] / 2];
}
/* after a change of size: where the cells are, which of them belong to the quiet ground, and what stands in them by itself */
function spread() {
  const L = lean, g = L.g, n = cols * rows, place = new Float32Array(n * 4), keep = veil; L.n = n; L.cells = new Uint8Array(n * 8); L.mask = new Uint8Array(n * 2); L.quiet = new Uint8Array(n); L.kind = new Uint8Array(n); veil = 1;
  for (let i = 0; i < n; i++) if (stillG[i]) L.kind[i] = 1; for (let k = 0; k < wood.length; k += 4) L.kind[wood[k]] = 2;
  for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
    const x = (c + .5) * cw, y = (r + .5) * ch, q = underClock(x, y) ? 0 : hush(x, y) ? 1 + Math.floor(252 * hsh(c * 1.7 + r * 91.3)) : 255;
    L.quiet[i] = L.mask[i * 2] = q; place[i * 4] = x; place[i * 4 + 1] = y; place[i * 4 + 2] = cellH[i]; place[i * 4 + 3] = q / 255;
  }
  veil = keep; g.bindBuffer(g.ARRAY_BUFFER, L.place); g.bufferData(g.ARRAY_BUFFER, place, g.STATIC_DRAW); whole.b = null;
  g.bindTexture(g.TEXTURE_2D, L.inks); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, LEVELS, PALETTE.length, 0, g.RGBA, g.UNSIGNED_BYTE, new Uint8Array(inkMain.buffer)); plain(g, g.LINEAR);
  L.front = Z; L.back = [new Float32Array(Z.length), new Uint8Array(Z.length), new Float32Array(Z.length), new Float32Array(Z.length), new Uint8Array(Z.length)]; L.job = null; L.done = false; L.at = -9;
}
const dim = (x, y) => { const c = x / cw | 0, r = y / ch | 0; if (x < 0 || y < 0 || c >= cols || r >= rows) return false; const q = lean.quiet[r * cols + c]; return !q || q < 255 && (veil > .98 || veil > .02 && veil * 255 > q); };

/* the next state of all the letters, in small pieces */
function* gather(T) {
  const L = lean, gone = goneAt(T), q = T - LEAD; let chars = 0;
  Z.fill(1e9); A.fill(0); G.fill(0);
  for (let n = 0; n < POINTS; n += 1500) { leaves(q, gone, n, Math.min(POINTS, n + 1500)); yield; }
  dress(q, gone); yield; fairy(q, gone); sparkleTree(q, gone); yield; mirrorTree(); yield; windows(T);
  for (let c = 0; c < cols; c += 24) { drawAurora(T, c, Math.min(cols, c + 24)); yield; }
  const s = L.cells, d = L.mask;
  for (let i = 0, o = 0; i < L.n; i++, o += 8) {
    s[o] = s[o + 4]; s[o + 1] = s[o + 5]; s[o + 2] = s[o + 6]; s[o + 3] = s[o + 7];
    if (Z[i] < 1e8) { s[o + 4] = letterOf(i); s[o + 5] = M[i]; s[o + 6] = clamp(B[i]) * 255; s[o + 7] = 0; d[i * 2 + 1] = clamp((Z[i] + 3) / 6) * 254; if (!covered[i]) chars++; }
    else { d[i * 2 + 1] = 255; s[o + 4] = stillG[i]; if (stillG[i]) { s[o + 5] = stillM[i]; s[o + 6] = stillL[i] * 255 / (LEVELS - 1); s[o + 7] = L.kind[i]; } }
    if (i % 1500 === 1499) yield;
  }
  L.chars = chars;
}
function piece() {                                         // one of them; the grid that is on the screen stays as it is
  const L = lean, keep = [Z, M, B, A, G]; [Z, M, B, A, G] = L.back; aim(L.T); pen = null; const done = L.job.next().done; [Z, M, B, A, G] = keep; glows.length = flares.length = 0; return done;
}
function hand(now) {                                       // the new state goes out; every letter takes it up in its own time
  const L = lean, g = L.g, keep = [Z, M, B, A, G]; [Z, M, B, A, G] = L.back; L.back = keep; L.front = Z; L.job = null; L.since = now; L.count++;
  g.bindBuffer(g.ARRAY_BUFFER, L.state); g.bufferData(g.ARRAY_BUFFER, L.cells, g.DYNAMIC_DRAW);
  g.bindTexture(g.TEXTURE_2D, L.maskT); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE_ALPHA, cols, rows, 0, g.LUMINANCE_ALPHA, g.UNSIGNED_BYTE, L.mask); plain(g, g.NEAREST);
}

/* Santa in full size, on a grid of his own */
const whole = { cols: 0, b: null, on() {
  this.keep = [Z, M, B, A, G]; const n = cols * rows; if (!this.b) this.b = [new Float32Array(n), new Uint8Array(n), new Float32Array(n), new Float32Array(n), new Uint8Array(n)]; this.cols = cols; [Z, M, B, A, G] = this.b; Z.fill(1e9); A.fill(0); G.fill(0);
}, off() { [Z, M, B, A, G] = this.keep; },
paint() {
  const [z, m, b, a, g] = this.b;
  for (let i = 0; i < z.length; i++) if (z[i] < 1e8) { const x = (i % cols + .5) * cw + glideX, y = ((i / cols | 0) + .5) * ch + glideY; letter(0, SIGNS.length, BLOCK, x, y, 0); letter(0, g[i] || 1 + Math.round(clamp(Math.pow(b[i], .75) * (.12 + .88 * (1 - Math.exp(-a[i] * densityK))) * 1.08) * (RAMP.length - 2)), inkMain[m[i] * LEVELS + clamp(Math.round(b[i] * (LEVELS - 1)), 0, LEVELS - 1)], x, y, 0); }
} };
/* letters and lights are gathered in sets, which stay on the chip until they are renewed */
function into(q) { letterF = q.f; letterU = q.u; letterMax = q.max; letterN = 0; lightF = q.l; lightMax = q.most; lightN = 0; runs = []; glows.length = flares.length = 0; }
function seal(q) { q.n = letterN; q.m = lightN; q.fresh = true; letterN = lightN = 0; runs = []; }
const nothing = () => {};
const shade = () => { for (let i = 0; i < glows.length; i += 4) if (dim(glows[i], glows[i + 1])) glows[i + 2] = 0; for (let i = 0; i < flares.length; i += 5) if (dim(flares[i], flares[i + 1])) flares[i + 3] = 0; };
const inCell = (c, r, z, mat, bri, w, sign) => { const x = (c + .5) * cw, y = (r + .5) * ch; if (dim(x, y)) return; letter(0, SIGNS.length, BLOCK, x, y, 0); letter(0, sign || 1, inkMain[mat * LEVELS + clamp(Math.round(bri * (LEVELS - 1)), 0, LEVELS - 1)], x, y, 0); };
function drawLean(t) {
  const L = lean, began = performance.now(), step = t - L.at;
  clockNow = nowT = t; veil = veilAt(t); if (fontsStale) drawFonts(); if (L.front !== Z || L.n !== cols * rows) spread();
  if (L.at < 0 || Math.abs(step) > 1 && !(step < 0 && L.at > LOOP - 2 && t < 1)) {      // the first picture, or a leap in time: everything at once
    L.T = t; L.job = gather(t); while (!piece()); for (const l of lights) l.lit = l.seen ? 1 : 0; const s = L.cells; for (let o = 0; o < s.length; o += 8) { s[o] = s[o + 4]; s[o + 1] = s[o + 5]; s[o + 2] = s[o + 6]; s[o + 3] = s[o + 7]; }
    hand(-1e9); L.done = false;
  }
  L.at = t; if (L.done && began - L.since >= L.span * 1000) { L.done = false; hand(began); L.span = clamp(L.took * 1.05 + .03, .25, 1.6); }
  L.blend = clamp((began - L.since) / 1000 / L.span); L.turn++;

  // everything that is on the move: Santa in every picture, the lights and the listing in turns, the emblem in three parts. A chip with time to spare draws all of it every time
  const all = held || !(L.turns = L.turns ? L.live > 1.5 : L.live > 5), odd = L.turn & 1;
  const gone = goneAt(t); L.rot = aim(t); const s = flightAt(t);
  if (all || odd) {
    into(L.gleam); pen = nothing; L.on = fairy(t - LEAD, gone) * 2; sparkleTree(t - LEAD, gone); mirrorLights(); windows(t); pen = inCell; sparkleSky(t); pen = null;
    const mo = moon(); glows.push(mo.x + mo.r * .5, mo.y + mo.r * .1, .4, mo.r * 4.6); if (s) swayLights(s); shade(); addLights(); seal(L.gleam);
  }
  into(L.santa); mini.cols = whole.cols = 0; if (s) { drawPass(t); shade(); if (mini.cols) mini.paint(canvas.width, canvas.height); if (whole.cols) whole.paint(); addLights(); } seal(L.santa);
  parts = 3; for (part = 0; part < 3; part++) if (all || L.turn % 3 === part) { const q = L["part" + part]; into(q); drawEmblem(t); addLights(); seal(q); q.chars = emblemChars; } part = 0; parts = 1; emblemChars = L.part0.chars + L.part1.chars + L.part2.chars;
  if (all || !odd) { into(L.code); drawCode(t); seal(L.code); }
  showLean(t); const now = performance.now(); L.live += (now - began - L.live) * .1;

  // and a few pieces of the next state, as long as there is time
  if (!L.job && !L.done) { L.T = held ? t : (t + paceAt(t) * (Math.max(L.took, L.span) + L.span)) % LOOP; L.job = gather(L.T); L.began = now; }
  const until = Math.max(now + 4, began + 500 / fpsCap); while (L.job && !L.done) { if (piece()) { L.done = true; L.job = null; L.took = (performance.now() - L.began) / 1000; } if (performance.now() >= until) break; }
  if (L.turn % 12 === 1) $("hud").textContent = `rotation ${(L.rot * 360 / TAU).toFixed(2).padStart(6)}°  lights ${String(L.on).padStart(3)}  chars ${(L.chars + backdropChars + emblemChars).toLocaleString("en-US")}`;
}
function showLean(t) {
  const L = lean, g = L.g, W = canvas.width, H = canvas.height, w = Math.ceil(W / 4), h = Math.ceil(H / 4); if (g.isContextLost()) return;
  if (L.size !== W + "x" + H) {
    L.canvas.width = W; L.canvas.height = H; L.size = W + "x" + H;
    for (const [tex, frame, a, b] of [[L.scene, L.frame, W, H], [L.small, L.frame2, w, h]]) { g.bindTexture(g.TEXTURE_2D, tex); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, a, b, 0, g.RGBA, g.UNSIGNED_BYTE, null); plain(g, g.LINEAR); g.bindFramebuffer(g.FRAMEBUFFER, frame); g.framebufferTexture2D(g.FRAMEBUFFER, g.COLOR_ATTACHMENT0, g.TEXTURE_2D, tex, 0); }
  }
  let at; const use = name => { const q = L.use[name]; g.useProgram(q.p); at = q.at; for (let n = 0; n < 5; n++) n < q.inputs ? g.enableVertexAttribArray(n) : g.disableVertexAttribArray(n); if (at.view) g.uniform2f(at.view, W, H); if (at.tex) g.uniform2f(at.tex, ...L.tex); if (at.font) g.uniform1i(at.font, 0); g.bindBuffer(g.ARRAY_BUFFER, L.corner); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); L.many.vertexAttribDivisorANGLE(0, 0); };
  const feed = (n, size, type, unit, stride, from) => { g.vertexAttribPointer(n, size, type, unit, stride, from); L.many.vertexAttribDivisorANGLE(n, 1); }, stamp = n => L.many.drawArraysInstancedANGLE(g.TRIANGLE_STRIP, 0, 4, n);
  const night = () => { g.uniform1i(at.inks, 1); g.uniform1i(at.mask, 2); g.uniform1f(at.T, nowT); g.uniform1f(at.veil, veil); g.uniform4fv(at.sheet, sheets[0]); };
  const send = (buffer, data, n) => { g.bindBuffer(g.ARRAY_BUFFER, buffer); g.bufferData(g.ARRAY_BUFFER, data.subarray(0, n * 5), g.DYNAMIC_DRAW); };
  const lay3 = q => {
    if (q.fresh) { q.fresh = false; if (q.n) send(q.b, q.f, q.n); if (q.m) send(q.c, q.l, q.m); }
    if (q.n) { g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.bindTexture(g.TEXTURE_2D, L.font); use("letters"); g.uniform4fv(at.sheet, L.sheets || (L.sheets = sheets.flat())); g.uniform2f(at.solid, ...L.solid); g.bindBuffer(g.ARRAY_BUFFER, q.b); feed(1, 2, g.FLOAT, false, 20, 0); feed(2, 1, g.FLOAT, false, 20, 8); feed(3, 4, g.UNSIGNED_BYTE, false, 20, 12); feed(4, 4, g.UNSIGNED_BYTE, true, 20, 16); stamp(q.n); }
    if (q.m) { g.blendFunc(g.ONE, g.ONE); g.bindTexture(g.TEXTURE_2D, L.shapes); use("lights"); g.uniform1i(at.shapes, 0); g.bindBuffer(g.ARRAY_BUFFER, q.c); feed(1, 4, g.FLOAT, false, 20, 0); feed(2, 1, g.FLOAT, false, 20, 16); stamp(q.m); }
  };
  g.bindFramebuffer(g.FRAMEBUFFER, L.frame); g.viewport(0, 0, W, H); g.clearColor(...GROUND, 1); g.clear(g.COLOR_BUFFER_BIT); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  g.activeTexture(g.TEXTURE1); g.bindTexture(g.TEXTURE_2D, L.inks); g.activeTexture(g.TEXTURE2); g.bindTexture(g.TEXTURE_2D, L.maskT); g.activeTexture(g.TEXTURE0); g.bindTexture(g.TEXTURE_2D, L.font);
  const s = flightAt(t); use("cells"); night(); g.uniform2f(at.cell, cw, ch); g.uniform1f(at.blend, L.blend); g.uniform4f(at.ride, s ? s.nose : 0, s ? s.u : 1, s ? s.speed : 0, 0); g.uniform4f(at.ride2, s ? s.back : 1, s && s.mild ? .95 : 1.3, 0, s ? s.low : 0);
  g.bindBuffer(g.ARRAY_BUFFER, L.place); feed(1, 4, g.FLOAT, false, 16, 0); g.bindBuffer(g.ARRAY_BUFFER, L.state); feed(2, 4, g.UNSIGNED_BYTE, false, 8, 0); feed(3, 4, g.UNSIGNED_BYTE, false, 8, 4); stamp(L.n);
  use("flakes"); night(); g.uniform1f(at.fall, snowT / SNOW_LOOP); g.bindBuffer(g.ARRAY_BUFFER, L.flakes); feed(1, 4, g.FLOAT, false, 28, 0); feed(2, 3, g.FLOAT, false, 28, 16); stamp(flakeCount);
  lay3(L.gleam); lay3(L.santa); lay3(L.part0); lay3(L.part1); lay3(L.part2);
  g.disable(g.BLEND); g.bindFramebuffer(g.FRAMEBUFFER, L.frame2); g.viewport(0, 0, w, h); g.bindTexture(g.TEXTURE_2D, L.scene); use("shrink"); g.uniform1i(at.scene, 0); g.uniform2f(at.dot1, 1 / W, 1 / H); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  g.bindFramebuffer(g.FRAMEBUFFER, null); g.viewport(0, 0, W, H); g.activeTexture(g.TEXTURE3); g.bindTexture(g.TEXTURE_2D, L.small); g.activeTexture(g.TEXTURE0); use("finish"); g.uniform1i(at.scene, 0); g.uniform1i(at.small, 3); g.uniform3f(at.ground, ...GROUND); g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  g.enable(g.BLEND); lay3(L.code); g.flush();
}
/* the listing: its characters fade towards the upper and lower edge */
const listed = (sign, ink, x, y, turn, ox, oy, H) => { const a = clamp(Math.min(y / H / .13, (1 - y / H) / .14)); if (a > .01) letter(sign < 0 ? 15 : 2 + grids.length, sign < 0 ? 0 : sign, (ink & 0xffffff | Math.round(a * (ink >>> 24)) << 24) >>> 0, ox + x, oy + y, turn); };
const bar = (ink, x, y, w, h, ox, oy, H) => listed(-1, ink, x + w / 2, y + h / 2, Math.round(w) + Math.round(h) / 4096, ox, oy, H);
