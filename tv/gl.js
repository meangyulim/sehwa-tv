/* ───────────── handing the letters to the graphics card ─────────────
   Here we only work out which character stands where, in which colour and at which angle. The card lays all of them down
   at once, so the picture runs evenly even on a 4K screen. Without a usable card everything is assembled in memory instead. */
/* cut crystal: a hard bright point with hair-thin rays, four long and four short, in white, ice blue, rose and champagne */
FLARES.push(...["255,255,255", "150,205,255", "255,178,222", "255,226,170"].map(rgb => {
  const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = c.height = 96; g.translate(48, 48);
  for (const [w, h, a] of [[48, 2.6, 0], [2.6, 48, 0], [26, 1.9, 1], [1.9, 26, 1], [11, 11, 0]]) {
    g.save(); g.rotate(a * Math.PI / 4); g.scale(w, h); const q = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    q.addColorStop(0, "rgba(255,255,255,1)"); q.addColorStop(.35, `rgba(${rgb},.7)`); q.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(-1, -1, 2, 2); g.restore();
  }
  return c;
}));
let gl = null, glOn = false;
const TVSET = /[?&]tv\b/.test(location.search) || !/[?&]pc\b/.test(location.search) && /Tizen|SMART-?TV|Web0S|webOS|NetCast|HbbTV|BRAVIA|GoogleTV|Android TV|\bAFT[A-Z]|CrKey|VIDAA/i.test(navigator.userAgent);      // see lean.js
const glCanvas = document.createElement("canvas"), card = {};
try {
  if (!TVSET && !/[?&]2d\b/.test(location.search)) gl = glCanvas.getContext("webgl2", { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "high-performance", failIfMajorPerformanceCaveat: !/[?&]gl\b/.test(location.search) });
  // a card that is only imitated by the processor would be slower than doing it ourselves
  if (gl && !/[?&]gl\b/.test(location.search)) { const q = gl.getExtension("WEBGL_debug_renderer_info"), name = q ? gl.getParameter(q.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER); if (/swiftshader|llvmpipe|software|basic render/i.test(name)) gl = null; }
} catch (e) { gl = null; }
glOn = !!gl;
let letterMax = 60000, lightMax = 6000, letterF = new Float32Array(letterMax * 5), letterU = new Uint32Array(letterF.buffer), lightF = new Float32Array(lightMax * 5);
let letterN = 0, lightN = 0, runs = [], sheets = [], inkMain, inkEmblem, inkType, fontsStale = true;
const packInk = (r, g, b) => (r | g << 8 | b << 16 | 255 << 24) >>> 0;
/* one character: sheet, column, colour, centre, angle */
function letter(s, g, ink, x, y, turn) {
  if (letterN >= letterMax) return; const n = letterN++ * 5;
  letterF[n] = x; letterF[n + 1] = y; letterF[n + 2] = turn; letterU[n + 3] = s << 8 | g; letterU[n + 4] = ink;
}
/* a run of letters or lights is drawn on top of the runs before it */
function endRun() {
  const l = runs.length ? runs[runs.length - 1] : [0, 0, 0, 0], a = l[1], b = l[3];
  if (letterN > a || lightN > b) runs.push([a, letterN, b, lightN]);
}
function addLights() {
  for (let i = 0; i < glows.length && lightN < lightMax; i += 4) { const n = lightN++ * 5; lightF[n] = glows[i]; lightF[n + 1] = glows[i + 1]; lightF[n + 2] = glows[i + 3]; lightF[n + 3] = clamp(glows[i + 2]); lightF[n + 4] = 0; }
  for (let i = 0; i < flares.length && lightN < lightMax; i += 5) { const n = lightN++ * 5; lightF[n] = flares[i]; lightF[n + 1] = flares[i + 1]; lightF[n + 2] = flares[i + 2] * (.6 + .4 * flares[i + 3]); lightF[n + 3] = clamp(flares[i + 3]); lightF[n + 4] = 1 + flares[i + 4]; }
  endRun();
}
function program(vs, fs) {
  const p = gl.createProgram(); for (const [k, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) { const q = gl.createShader(k); gl.shaderSource(q, "#version 300 es\nprecision highp float; precision highp int;\n" + s); gl.compileShader(q); gl.attachShader(p, q); }
  gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p) || "link"); return p;
}
function shapeSheet() { const c = document.createElement("canvas"); c.width = 96 * (1 + FLARES.length); c.height = 96; const g = c.getContext("2d"); [glow, ...FLARES].forEach((q, n) => g.drawImage(q, n * 96, 0, 96, 96)); return c; }
function setUpCard() {
  const where = (p, names) => Object.fromEntries(names.map(n => [n, gl.getUniformLocation(p, n)]));
  card.letters = program(`layout(location=0) in vec2 at; layout(location=1) in float turn; layout(location=2) in uint sign; layout(location=3) in vec4 ink;
uniform vec2 view, tex; uniform vec4 sheet[7]; out vec2 uv; flat out vec4 colour;
void main() { vec4 q = sheet[sign >> 8u]; vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1), s = q.xy + 2., p = (k - .5) * s; float c = cos(turn), n = sin(turn);
  p = at + vec2(p.x * c - p.y * n, p.x * n + p.y * c); uv = (vec2(float(sign & 255u) * q.w, q.z) + k * s) / tex; colour = ink; gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.); }`,
    `uniform sampler2D font; in vec2 uv; flat in vec4 colour; out vec4 o; void main() { float a = texture(font, uv).r; o = vec4(colour.rgb * a, a); }`);
  card.lettersAt = where(card.letters, ["view", "tex", "sheet", "font"]);
  card.lights = program(`layout(location=0) in vec4 at; layout(location=1) in float kind; uniform vec2 view; out vec2 uv; flat out float force;
void main() { vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1), p = at.xy + (k - .5) * at.z; uv = vec2((kind + k.x) / ${1 + FLARES.length}., k.y); force = at.w; gl_Position = vec4(p.x / view.x * 2. - 1., 1. - p.y / view.y * 2., 0., 1.); }`,
    `uniform sampler2D shapes; in vec2 uv; flat in float force; out vec4 o; void main() { o = vec4(texture(shapes, uv).rgb * force, 0.); }`);
  card.lightsAt = where(card.lights, ["view", "shapes"]);
  card.finish = program(`out vec2 uv; void main() { vec2 k = vec2(gl_VertexID & 1, gl_VertexID >> 1); uv = k; gl_Position = vec4(k * 2. - 1., 0., 1.); }`,
    `uniform sampler2D scene; uniform float blur; uniform vec3 ground; in vec2 uv; out vec4 o; void main() { o = vec4(texelFetch(scene, ivec2(gl_FragCoord.xy), 0).rgb + .42 * max(textureLod(scene, uv, blur).rgb - ground, 0.), 1.); }`);
  card.finishAt = where(card.finish, ["scene", "blur", "ground"]);
  const array = (buffer, bytes, parts) => { const v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, buffer); gl.bufferData(gl.ARRAY_BUFFER, bytes, gl.DYNAMIC_DRAW); parts.forEach((_, n) => { gl.enableVertexAttribArray(n); gl.vertexAttribDivisor(n, 1); }); return v; };
  card.letterB = gl.createBuffer(); card.letterV = array(card.letterB, letterF.byteLength, [0, 1, 2, 3]); card.lightB = gl.createBuffer(); card.lightV = array(card.lightB, lightF.byteLength, [0, 1]); card.none = gl.createVertexArray();
  card.font = gl.createTexture(); card.scene = gl.createTexture(); card.frame = gl.createFramebuffer(); card.size = "";
  card.shapes = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, card.shapes); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, shapeSheet()); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); smoothly(gl.LINEAR);
  fontsStale = true;
}
const smoothly = (min) => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, min], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); };
/* every size in which characters are needed, drawn once, white on black: main grid, small Santa, emblem ×3, listing */
function drawFonts() {
  const fam = getComputedStyle(document.body).fontFamily, signs = [...SIGNS], tw = Math.ceil(letterW + 2); mini.w = Math.max(3, Math.round(cw * .6)); mini.h = Math.max(5, Math.round(ch * .6));
  const list = [[cw, ch, ctx.font, .54, 0, signs], [mini.w, mini.h, `700 ${mini.h * 1.04}px ${fam}`, .54, 0, signs], ...grids.map(q => [q.fw, q.fh, `700 ${q.fh * .98}px ${fam}`, .54, q.fh * .035, signs]), [tw, lineH, type.getContext("2d").font, .52, 0, [" ", ...CHARS]]];
  const c = document.createElement("canvas"); let y = 0; sheets = list.map(([w, h]) => { const q = [w, h, y, w + 2]; y += h + 2; return q; }); c.width = Math.max(...list.map(q => (q[0] + 2) * (q[5].length + 1))); c.height = y;
  const g = c.getContext("2d"); g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height); g.fillStyle = g.strokeStyle = "#fff";
  list.forEach(([w, h, font, mid, line, set], n) => { g.font = font; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = line; set.forEach((s, i) => { if (!i) return; const x = i * (w + 2) + 1, top = sheets[n][2] + 1; g.save(); g.beginPath(); g.rect(x, top, w, h); g.clip(); g.fillText(s, x + w / 2, top + h * mid); if (line) g.strokeText(s, x + w / 2, top + h * mid); g.restore(); }); g.fillRect(set.length * (w + 2) + 1, sheets[n][2] + 1, w, h); });      // the last column is a full block
  if (lean) { takeFonts(c); lean.sheets = null; } else { gl.bindTexture(gl.TEXTURE_2D, card.font); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, gl.RED, gl.UNSIGNED_BYTE, c); smoothly(gl.LINEAR); card.fontSize = [c.width, c.height]; }
  inkMain = new Uint32Array(PALETTE.length * LEVELS); PALETTE.forEach((q, m) => { for (let l = 0; l < LEVELS; l++) { const v = .2 + .8 * l / (LEVELS - 1), hot = Math.max(0, v - .86) * 1.6; inkMain[m * LEVELS + l] = packInk(...q.map(k => Math.round(k * v + (255 - k * v) * hot))); } });
  inkEmblem = new Uint32Array(INKS_E.length * 2 * LV); INKS_E.forEach(([lo, hi], m) => { for (let v = 0; v < 2; v++) for (let l = 0; l < LV; l++) inkEmblem[(m * 2 + v) * LV + l] = packInk(...lo.map((q, i) => Math.round(q + (hi[i] - q) * l / (LV - 1)))); });
  inkType = INKS.map(k => packInk(...[1, 3, 5].map(i => parseInt(INK[k].slice(i, i + 2), 16)))); fontsStale = false;
}
const GROUND = [11 / 255, 15 / 255, 23 / 255], BLOCK = packInk(11, 15, 23);
function present() {
  if (gl.isContextLost()) { letterN = lightN = 0; runs = []; return; }
  endRun(); const W = canvas.width, H = canvas.height;
  if (glCanvas.width !== W || glCanvas.height !== H || card.size !== W + "x" + H) {
    glCanvas.width = W; glCanvas.height = H; card.size = W + "x" + H; gl.deleteTexture(card.scene); card.scene = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, card.scene); gl.texStorage2D(gl.TEXTURE_2D, Math.min(6, Math.floor(Math.log2(Math.max(W, H)))), gl.RGBA8, W, H); smoothly(gl.LINEAR_MIPMAP_LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER, card.frame); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, card.scene, 0);
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, card.letterB); gl.bufferData(gl.ARRAY_BUFFER, letterF.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, letterF, 0, letterN * 5);
  if (lightN) { gl.bindBuffer(gl.ARRAY_BUFFER, card.lightB); gl.bufferData(gl.ARRAY_BUFFER, lightF.byteLength, gl.DYNAMIC_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, lightF, 0, lightN * 5); }
  gl.bindFramebuffer(gl.FRAMEBUFFER, card.frame); gl.viewport(0, 0, W, H); gl.clearColor(...GROUND, 1); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.activeTexture(gl.TEXTURE0);
  for (const [a, b, c, d] of runs) {
    if (b > a) { gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(card.letters); gl.bindTexture(gl.TEXTURE_2D, card.font); gl.uniform1i(card.lettersAt.font, 0); gl.uniform2f(card.lettersAt.view, W, H); gl.uniform2f(card.lettersAt.tex, ...card.fontSize); gl.uniform4fv(card.lettersAt.sheet, sheets.flat());
      gl.bindVertexArray(card.letterV); gl.bindBuffer(gl.ARRAY_BUFFER, card.letterB); const o = a * 20; gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 20, o); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, o + 8); gl.vertexAttribIPointer(2, 1, gl.UNSIGNED_INT, 20, o + 12); gl.vertexAttribPointer(3, 4, gl.UNSIGNED_BYTE, true, 20, o + 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, b - a); }
    if (d > c) { gl.blendFunc(gl.ONE, gl.ONE); gl.useProgram(card.lights); gl.bindTexture(gl.TEXTURE_2D, card.shapes); gl.uniform1i(card.lightsAt.shapes, 0); gl.uniform2f(card.lightsAt.view, W, H);
      gl.bindVertexArray(card.lightV); gl.bindBuffer(gl.ARRAY_BUFFER, card.lightB); gl.vertexAttribPointer(0, 4, gl.FLOAT, false, 20, c * 20); gl.vertexAttribPointer(1, 1, gl.FLOAT, false, 20, c * 20 + 16); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, d - c); }
  }
  // soft bloom: the small copies that the card makes of the picture, added back
  gl.disable(gl.BLEND); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.bindTexture(gl.TEXTURE_2D, card.scene); gl.generateMipmap(gl.TEXTURE_2D); gl.useProgram(card.finish); gl.uniform1i(card.finishAt.scene, 0); gl.uniform1f(card.finishAt.blur, Math.log2(5 * px)); gl.uniform3f(card.finishAt.ground, ...GROUND); gl.bindVertexArray(card.none); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.bindVertexArray(null);
  letterN = lightN = 0; runs = [];
}
const openCard = () => { glCanvas.style.cssText = "position:absolute;left:0;top:0;display:block"; canvas.after(glCanvas); canvas.style.visibility = "hidden"; };
if (glOn) try { openCard(); setUpCard(); } catch (e) { glOn = false; glCanvas.remove(); canvas.style.visibility = ""; }
glCanvas.addEventListener("webglcontextlost", e => e.preventDefault());      // after the screen or the computer has slept
glCanvas.addEventListener("webglcontextrestored", () => setUpCard());

