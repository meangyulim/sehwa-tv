/* What every theme shares: the clock, the month, the school calendar, the weather in Seoul, and a small, plain WebGL stage that also runs on a television set.
   For trying things out: ?now=2027-01-04T08:20  ?wx=snow|rain|cloud|clear|dust  ?t=60 (stands still at that second)  ?preview (buttons for the remote control) */
const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); }, TAU = Math.PI * 2;
const START = Date.now(), SET = Q.get("now") ? new Date(Q.get("now")).getTime() : 0, now = () => SET ? new Date(SET + Date.now() - START) : new Date(), pad = n => String(n).padStart(2, "0"), key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ── the frame ── */
document.body.insertAdjacentHTML("beforeend", '<div id="when"><div id="clock"></div><div id="date"></div><div id="sky"></div></div><div id="month"></div><ol id="agenda"></ol>');
const DAYS = "일월화수목금토"; let shownDay = "";
function tell() {
  const d = now(), text = `${d.getHours()}:${pad(d.getMinutes())}`; if ($("clock").textContent !== text) $("clock").textContent = text;
  const k = key(d); if (k === shownDay) return; shownDay = k;
  $("date").textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일`;
  const y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate(); let s = [...DAYS].map((q, i) => `<i${i ? "" : ' class="red"'}>${q}</i>`).join("") + "<span></span>".repeat(first);
  for (let n = 1; n <= last; n++) s += `<span class="${n === d.getDate() ? "today" : n < d.getDate() ? "gone" : ""}${(first + n - 1) % 7 === 0 || HOLIDAYS.includes(`${y}-${pad(m + 1)}-${pad(n)}`) ? " red" : ""}">${n}</span>`;
  $("month").innerHTML = s;
  const say = q => { const [yy, mm, dd] = q.split("-").map(Number); return `${mm}.${dd} ${DAYS[new Date(yy, mm - 1, dd).getDay()]}`; };
  $("agenda").innerHTML = AGENDA.filter(a => a[1] >= k).slice(0, 6).map(([a, b, name]) => `<li class="${a <= k ? "now" : ""}"><span class="d">${a === b ? (a === k ? "오늘" : say(a)) : `${say(a)} – ${a.slice(5, 7) === b.slice(5, 7) ? say(b).split(".")[1] : say(b)}`}</span><span>${name}</span></li>`).join("");
}
tell(); setInterval(tell, 1000);

/* ── the weather: what it is, and how far the picture has already followed it ── */
const wx = { snow: 0, rain: 0, cloud: .2, dust: 0, night: 0 }, sky = { snow: 0, rain: 0, cloud: .2, dust: 0, rise: 7.75, set: 17.35 };
const SKY = [[[0], "맑음"], [[1, 2], "구름 조금"], [[3], "흐림"], [[45, 48], "안개"], [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], "비"], [[71, 73, 75, 77, 85, 86], "눈"], [[95, 96, 99], "천둥번개"]];
/* two services, asked apart: one that fails or is late never hides the other. What was heard last stays for three hours */
const heard = { air: ["", 0], dust: ["", 0] }, sayDay = () => $("sky").textContent = ["air", "dust"].map(n => Date.now() - heard[n][1] < 108e5 ? heard[n][0] : "").filter(q => q).join(", ");
const hour = q => +q.slice(11, 13) + q.slice(14, 16) / 60, SERVICES = {
  air: ["https://api.open-meteo.com/v1/forecast?latitude=37.5&longitude=127.0&current=temperature_2m,rain,showers,snowfall,weather_code,cloud_cover&daily=sunrise,sunset&timezone=Asia%2FSeoul&forecast_days=1", a => {
    const c = a.current, w = (SKY.find(q => q[0].includes(c.weather_code)) || [0, ""])[1]; sky.snow = w === "눈" ? .5 + clamp(c.snowfall / 1.5) * .5 : 0; sky.rain = w === "비" || w === "천둥번개" ? .4 + clamp((c.rain + c.showers) / 4) * .6 : 0; sky.cloud = c.cloud_cover / 100; sky.rise = hour(a.daily.sunrise[0]); sky.set = hour(a.daily.sunset[0]);
    return `${String(Math.round(c.temperature_2m)).replace("-", "−")}° ${w}`; }],
  dust: ["https://air-quality-api.open-meteo.com/v1/air-quality?latitude=37.5&longitude=127.0&current=pm10,pm2_5&timezone=Asia%2FSeoul", b => {
    const p = b.current; if (p.pm2_5 == null || p.pm10 == null) throw 0; sky.dust = clamp((p.pm2_5 - 35) / 60); return "미세먼지 " + (p.pm2_5 > 75 || p.pm10 > 150 ? "매우 나쁨" : p.pm2_5 > 35 || p.pm10 > 80 ? "나쁨" : p.pm2_5 > 15 || p.pm10 > 30 ? "보통" : "좋음"); }],
};
function ask(n) { const [url, read] = SERVICES[n]; let done = false; const again = ms => { if (!done) { done = true; setTimeout(() => ask(n), ms); } }; setTimeout(() => again(1000), 20000);
  fetch(url).then(r => r.json()).then(a => { heard[n] = [read(a), Date.now()]; sayDay(); again(15 * 60000); }).catch(() => { sayDay(); again(60000); }); }
if (Q.get("wx")) { const w = Q.get("wx"); Object.assign(sky, { clear: { cloud: 0 }, cloud: { cloud: 1 }, snow: { snow: .8, cloud: .8 }, rain: { rain: .8, cloud: .9 }, dust: { dust: 1, cloud: .4 } }[w]); $("sky").textContent = { clear: "2° 맑음, 미세먼지 좋음", cloud: "1° 흐림, 미세먼지 보통", snow: "−3° 눈, 미세먼지 좋음", rain: "4° 비, 미세먼지 좋음", dust: "3° 구름 조금, 미세먼지 나쁨" }[w] || ""; }
else for (const n in SERVICES) ask(n);
let tried;                                                   // the preview may ask for another weather: undefined outside the preview, null: as it is
function follow(k) {
  const d = now(), h = d.getHours() + d.getMinutes() / 60; sky.night = 1 - smooth((h - sky.rise + .7) / 1.2) * smooth((sky.set + .7 - h) / 1.2);
  const to = tried ? Object.assign({ snow: 0, rain: 0, cloud: .25, dust: 0, night: 0 }, tried) : sky; for (const n in wx) wx[n] += (to[n] - wx[n]) * (tried === undefined ? k : Math.max(k, .035)); document.body.classList.toggle("dark", wx.night > .65);     // a theme may give the words other colours after sunset
}

/* ── the stage ── */
const canvas = $("scene"), g = canvas.getContext("webgl", { alpha: false, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: Q.has("t"), powerPreference: "high-performance" });
const LOW = `#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;
function program(vs, fs, inputs) {
  const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, "precision highp float;\n" + vs], [g.FRAGMENT_SHADER, LOW + fs]]) { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); g.attachShader(p, q); }
  inputs.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
  const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = g.getActiveUniform(p, i).name.replace("[0]", ""); u[n] = g.getUniformLocation(p, n); } return { p, u, n: inputs.length };
}
const buffer = data => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); return b; };
/* parts: [buffer, how many numbers each input takes from it] */
function use(q, b, parts) { g.useProgram(q.p); g.bindBuffer(g.ARRAY_BUFFER, b); const all = parts.reduce((a, c) => a + c) * 4; let at = 0; for (let i = 0; i < 6; i++) if (i < parts.length) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, parts[i], g.FLOAT, false, all, at); at += parts[i] * 4; } else g.disableVertexAttribArray(i); return q.u; }
const FULL = "attribute vec2 at; varying vec2 uv; void main() { uv = at; gl_Position = vec4(at * 2. - 1., 0., 1.); }", QUAD = g && buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
function texture(img, unit, wrap) {
  const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.texImage2D(g.TEXTURE_2D, 0, g.LUMINANCE, g.LUMINANCE, g.UNSIGNED_BYTE, img);
  for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, wrap ? g.REPEAT : g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, wrap ? g.REPEAT : g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t;
}
const picture = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });
/* the school emblem, drawn from its outline: ring, sun, open book, 世和 */
const EMBLEM = { x: 109.7, y: 110, r: 99.6, book: "M48.8 87.1H91.5C98 87.1 105 90 109.7 94.6C114.4 90 121.4 87.1 127.9 87.1H170.4V133.2H127.9C121 133.2 114.5 136.5 109.7 141.7C104.9 136.5 98.4 133.2 91.5 133.2H48.8Z",
  name: "M82.6 151.9h3.8v23.6h-3.8zM78.9 156.3h27.2v3.8h-27.2zM82.6 172h21.4l.8 2.6l-.5.9h-21.7zM90 151.9h3.3v16.2h-3.3zM97.4 151.9h3.7v16.2h-3.7zM90 164.8h11.1v3.3h-11.1zM115.2 151.9h10v3.5h-10.3zM114.4 158.1h11.9l.3 3.5h-12.5zM118.7 151.9h3.4v23.6h-3.6zM118.3 161.6L122 164.5L120.5 165.8L114.5 172.9L112.5 170.6L117 165zM122.2 161.6L124.5 165.4L127.5 169.5L125.4 172L120.4 166.1L119.6 163zM128.8 151.9h11.3v3.5h-11.3zM128.8 172h11.3v3.6h-11.3zM128.8 151.9h4v23.7h-4zM136.9 151.9h3.2v23.7h-3.2z" };
/* size: pixels across, ring: thickness in the emblem's own units (its radius is about 100) */
function drawEmblem(size, ring = 4.6) {
  const c = document.createElement("canvas"), a = c.getContext("2d"), k = size / 2 / EMBLEM.r; c.width = c.height = size; a.fillStyle = "#000"; a.fillRect(0, 0, size, size); a.translate(size / 2, size / 2); a.scale(k, k); a.translate(-EMBLEM.x, -EMBLEM.y); a.fillStyle = a.strokeStyle = "#fff";
  if (ring) { a.lineWidth = ring; a.beginPath(); a.arc(EMBLEM.x, EMBLEM.y, 90, 0, TAU); a.stroke(); } a.beginPath(); a.arc(109.7, 57.6, 17.4, 0, TAU); a.fill(); a.fill(new Path2D(EMBLEM.book)); a.fill(new Path2D(EMBLEM.name)); return c;
}
/* snow and rain, over any picture. ink: colour of the flakes */
let fallP, fallB; const FALL = 420;
function drawFall(T, snowInk, rainInk) {
  if (wx.snow < .01 && wx.rain < .01) return;
  if (!fallP) { const f = []; for (let i = 0; i < FALL; i++) { const q = [rnd(), rnd(), rnd(), i / FALL]; for (const [x, y] of [[0, 0], [1, 0], [0, 1], [1, 0], [0, 1], [1, 1]]) f.push(x, y, ...q); } fallB = buffer(new Float32Array(f));
    fallP = program(`attribute vec2 corner; attribute vec4 q; uniform float T, wide, much, wet; varying vec2 uv; varying float a;
void main() { float near = .35 + .65 * q.z * q.z; vec2 at, s; if (q.w > much) { gl_Position = vec4(2.); return; }
  if (wet > .5) { s = vec2(.0015, .075 + .05 * q.z) * near; at = vec2(fract(q.x + .02 * q.y), 1.1 - fract(q.y + T * (.75 + .5 * near)) * 1.25); }
  else { s = vec2(.0045 + .0085 * near * near); at = vec2(fract(q.x + .015 * sin(T * (.22 + .25 * q.y) + q.z * 40.) + T * .0035), 1.03 - fract(q.y + T * (.016 + .03 * near)) * 1.06); }
  uv = corner * 2. - 1.; a = .35 + .6 * near; gl_Position = vec4((at.x + (corner.x - .5) * s.x / wide) * 2. - 1., (at.y + (corner.y - .5) * s.y) * 2. - 1., 0., 1.); }`,
      `uniform vec3 ink; uniform float wet; varying vec2 uv; varying float a; void main() { float d = wet > .5 ? (1. - abs(uv.x)) * (1. - uv.y * uv.y) : smoothstep(1., .25, length(uv)); gl_FragColor = vec4(ink, 1.) * d * a * (wet > .5 ? .55 : 1.); }`, ["corner", "q"]); }
  g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
  for (const [much, wet, ink] of [[wx.snow, 0, snowInk], [wx.rain, 1, rainInk]]) if (much > .01) { const u = use(fallP, fallB, [2, 4]); g.uniform1f(u.T, T); g.uniform1f(u.wide, canvas.width / canvas.height); g.uniform1f(u.much, much); g.uniform1f(u.wet, wet); g.uniform3fv(u.ink, ink); g.drawArrays(g.TRIANGLES, 0, FALL * 6); }
}
/* draw(T): one picture, T in seconds. A slow set gets a coarser picture behind the text, never a halting one */
let grain = 1, frames = 0, T = 0; const TVSET = /Tizen|SMART-?TV|Web0S|webOS|NetCast|HbbTV|BRAVIA|GoogleTV|Android TV|\bAFT[A-Z]|CrKey|VIDAA/i.test(navigator.userAgent);      // the chip of a television: Full HD is enough behind the words
function run(draw) {
  const fit = () => { const k = Math.min(devicePixelRatio || 1, (TVSET ? 1080 : 2160) / innerHeight) * grain; canvas.width = Math.round(canvas.clientWidth * k); canvas.height = Math.round(canvas.clientHeight * k); };
  const show = () => { g.viewport(0, 0, canvas.width, canvas.height); draw(T); frames++; }; fit(); follow(1); setTimeout(() => document.body.classList.add("settled"), 1000);
  if (Q.has("t")) { T = +Q.get("t"); show(); addEventListener("resize", () => { fit(); show(); }); window.at = s => { T = s; follow(1); show(); }; return; }
  addEventListener("resize", fit); let last = 0, slow = 33, next = 0;
  requestAnimationFrame(function loop(n) {
    requestAnimationFrame(loop); if (n < next - 3 || g.isContextLost()) return; next = Math.max(next + 1000 / 30, n); const dt = last ? n - last : 33; last = n; if (dt < 400) slow += (dt - slow) * .03;
    T += Math.min(.1, dt / 1000); follow(.01); show(); if (frames > 90 && slow > 45 && grain > .5) { grain = grain > .8 ? .75 : .5; slow = 33; frames = 0; fit(); }
  });
  canvas.addEventListener("webglcontextlost", e => e.preventDefault()); canvas.addEventListener("webglcontextrestored", () => location.reload());
}

/* ── the buttons: there only while the pointer or a key moves. In the preview the arrows change the draft (left, right) and the weather (up, down); OK or Back returns to the list ── */
const hall = (() => { try { return top.document; } catch (e) { return document; } })(), ROOT = location.pathname.replace(/themes\/.*/, ""), full = () => { if (hall.fullscreenElement) hall.exitFullscreen(); else if (hall.documentElement.requestFullscreen) hall.documentElement.requestFullscreen().catch(() => {}); };
{
  const bar = document.createElement("div"), button = (label, act) => { const b = document.createElement("button"); b.textContent = label; b.onclick = () => { act(b); b.blur(); }; bar.append(b); return b; }; bar.id = "look"; document.body.append(bar);
  const list = () => location.href = ROOT + "preview/", fullButton = () => { if (!hall.fullscreenEnabled) return; const b = button("", full), say = () => b.textContent = hall.fullscreenElement ? "전체 화면 끄기" : "전체 화면"; hall.addEventListener("fullscreenchange", say); say(); };
  if (Q.has("preview")) {
    const theme = PLAN.find(p => (p.drafts || []).some(d => location.pathname.endsWith(d[0]))), all = theme.drafts, here = all.findIndex(d => location.pathname.endsWith(d[0])), LOOKS = [["지금 날씨", null], ["눈 오는 날", { snow: .85, cloud: .7 }], ["비 오는 날", { rain: .8, cloud: .9 }], ["해 진 뒤", { night: 1 }]];
    let look = clamp(+Q.get("look") || 0, 0, 3) | 0; const go = n => location.href = ROOT + all[(here + n + all.length) % all.length][0] + "?preview&look=" + look; tried = LOOKS[look][1];
    if (all.length > 1) button("이전", () => go(-1)); const b = document.createElement("b"); b.textContent = `${all[here][1]}, ${all[here][2]}`; bar.append(b); if (all.length > 1) button("다음", () => go(1));
    const air = button(LOOKS[look][0], () => turn(1)), turn = n => { look = (look + n + 4) % 4; tried = LOOKS[look][1]; air.textContent = LOOKS[look][0]; }; air.className = "air"; button("목록", list);
    addEventListener("keydown", e => { const at = document.activeElement && document.activeElement.tagName === "BUTTON", k = e.key; if (k === "ArrowLeft") go(-1); else if (k === "ArrowRight") go(1); else if (k === "ArrowUp" || k === "ArrowDown") turn(k === "ArrowUp" ? -1 : 1); else if (["Escape", "Backspace", "XF86Back", "GoBack"].includes(k) || e.keyCode === 10009 || k === "Enter" && !at) list(); else return; e.preventDefault(); });
  } else { fullButton(); button("다른 화면 보기", list); addEventListener("keydown", e => { if (e.key.toLowerCase() === "f") full(); }); addEventListener("dblclick", full); }
  let hide, x = null, y; const show = ms => { document.body.classList.remove("idle"); clearTimeout(hide); hide = setTimeout(() => document.body.classList.add("idle"), ms); };
  addEventListener("mousemove", e => { if (x !== null && (x !== e.screenX || y !== e.screenY)) show(4000); x = e.screenX; y = e.screenY; }); addEventListener("keydown", () => show(4000)); addEventListener("click", () => show(4000)); if (Q.has("preview")) show(6000); else document.body.classList.add("idle");
}
const awake = () => { if (navigator.wakeLock && document.visibilityState === "visible") navigator.wakeLock.request("screen").catch(() => {}); }; document.addEventListener("visibilitychange", awake); awake();
