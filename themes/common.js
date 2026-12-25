/* What every theme shares: the clock, the month, the school calendar, the weather in Seoul, and a small, plain WebGL stage that also runs on a television set.
   For trying things out: ?now=2027-01-04T08:20  ?wx=snow|rain|cloud|clear|dust  ?t=60 (stands still at that second)  ?preview (buttons for the remote control) */
const Q = new URLSearchParams(location.search), $ = id => document.getElementById(id), clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smooth = k => { k = clamp(k); return k * k * (3 - 2 * k); }, TAU = Math.PI * 2;
const START = Date.now(), SET = Q.get("now") ? new Date(Q.get("now")).getTime() : 0, now = () => SET ? new Date(SET + Date.now() - START) : new Date(), pad = n => String(n).padStart(2, "0"), key = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };

/* ── the frame ── */
/* a theme with room for it says <body data-more>: lunar date and solar term, days left, the hours ahead, and the school lunch */
const MORE = "more" in document.body.dataset;
document.body.insertAdjacentHTML("beforeend", '<div id="when"><div id="clock"></div><div id="date"></div><div id="sky"></div></div><div id="month"></div><ol id="agenda"></ol>' + (MORE ? '<div id="hours"><p></p><ol></ol></div><div id="meal"><p></p><div></div></div>' : ""));
const DAYS = "일월화수목금토", apart = (a, b) => Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5); let shownDay = "", said = "", ahead = null, aheadAt = 0, meals = null;
function moonDay(d, k) {                                      // 음력과 절기
  let s = ""; try { const p = new Intl.DateTimeFormat("en-u-ca-dangi", { month: "numeric", day: "numeric" }).formatToParts(d), q = n => (p.find(a => a.type === n) || {}).value; if (new Intl.DateTimeFormat("en-u-ca-dangi").resolvedOptions().calendar === "dangi" && +q("month") && +q("day")) s = `음력 ${+q("month")}월 ${+q("day")}일`; } catch (e) {}
  const t = TERMS.find(a => a[0] >= k); if (t) { const n = apart(k, t[0]); s += (s ? ", " : "") + (n ? `${t[1]}까지 ${n}일` : `오늘 ${t[1]}`); } return s;
}
function tell() {
  const d = now(), text = `${d.getHours()}:${pad(d.getMinutes())}`; if (said !== text) { $("clock").innerHTML = [...text].map((c, i) => said.length === text.length && said[i] !== c ? `<span class="turn" data-was="${said[i]}">${c}</span>` : `<span>${c}</span>`).join(""); said = text; if (MORE) { sayHours(); sayMeal(); } }
  const k = key(d); if (k === shownDay) return; shownDay = k;
  $("date").textContent = `${d.getMonth() + 1}월 ${d.getDate()}일 ${DAYS[d.getDay()]}요일`; if (MORE) $("date").insertAdjacentHTML("beforeend", `<small>${moonDay(d, k)}</small>`);
  const y = d.getFullYear(), m = d.getMonth(), first = new Date(y, m, 1).getDay(), last = new Date(y, m + 1, 0).getDate(); let s = [...DAYS].map((q, i) => `<i${i ? "" : ' class="red"'}>${q}</i>`).join("") + "<span></span>".repeat(first);
  for (let n = 1; n <= last; n++) s += `<span class="${n === d.getDate() ? "today" : n < d.getDate() ? "gone" : ""}${(first + n - 1) % 7 === 0 || HOLIDAYS.includes(`${y}-${pad(m + 1)}-${pad(n)}`) ? " red" : ""}">${n}</span>`;
  $("month").innerHTML = s;
  const say = q => { const [yy, mm, dd] = q.split("-").map(Number); return `${mm}.${dd} ${DAYS[new Date(yy, mm - 1, dd).getDay()]}`; };
  $("agenda").innerHTML = AGENDA.filter(a => a[1] >= k).slice(0, 6).map(([a, b, name]) => `<li class="${a <= k ? "now" : ""}"><span class="d">${a === b ? (a === k ? "오늘" : say(a)) : `${say(a)} – ${a.slice(5, 7) === b.slice(5, 7) ? say(b).split(".")[1] : say(b)}`}</span><span>${name}</span>${MORE ? `<span class="left">${a <= k ? (b === k || a === b ? "" : `${apart(k, b)}일 남음`) : apart(k, a) === 1 ? "내일" : "D-" + apart(k, a)}</span>` : ""}</li>`).join("");
}
tell(); setInterval(tell, 1000);

/* ── the weather: what it is, and how far the picture has already followed it ── */
const wx = { snow: 0, rain: 0, cloud: .2, dust: 0, night: 0 }, sky = { snow: 0, rain: 0, cloud: .2, dust: 0, rise: 7.75, set: 17.35 };
const SKY = [[[0], "맑음"], [[1, 2], "구름 조금"], [[3], "흐림"], [[45, 48], "안개"], [[51, 53, 55, 56, 57, 61, 63, 65, 66, 67, 80, 81, 82], "비"], [[71, 73, 75, 77, 85, 86], "눈"], [[95, 96, 99], "천둥번개"]];
/* two services, asked apart: one that fails or is late never hides the other. What was heard last stays for three hours */
const TRY = Q.get("wx"), heard = { air: ["", 0], dust: ["", 0] }, sayDay = () => TRY || ($("sky").textContent = ["air", "dust"].map(n => Date.now() - heard[n][1] < 108e5 ? heard[n][0] : "").filter(q => q).join(", "));
const hour = q => +q.slice(11, 13) + q.slice(14, 16) / 60, SERVICES = {
  air: ["https://api.open-meteo.com/v1/forecast?latitude=37.5&longitude=127.0&current=temperature_2m,rain,showers,snowfall,weather_code,cloud_cover&hourly=temperature_2m,weather_code,precipitation_probability&daily=sunrise,sunset,weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=Asia%2FSeoul&forecast_days=7", a => {
    const c = a.current, w = (SKY.find(q => q[0].includes(c.weather_code)) || [0, ""])[1]; if (!TRY) { sky.snow = w === "눈" ? .5 + clamp(c.snowfall / 1.5) * .5 : 0; sky.rain = w === "비" || w === "천둥번개" ? .4 + clamp((c.rain + c.showers) / 4) * .6 : 0; sky.cloud = c.cloud_cover / 100; } sky.rise = hour(a.daily.sunrise[0]); sky.set = hour(a.daily.sunset[0]);
    if (MORE && a.hourly) { ahead = a; aheadAt = Date.now(); sayHours(); sayMeal(); }
    return `${String(Math.round(c.temperature_2m)).replace("-", "−")}° ${w}`; }],
  dust: ["https://air-quality-api.open-meteo.com/v1/air-quality?latitude=37.5&longitude=127.0&current=pm10,pm2_5&timezone=Asia%2FSeoul", b => {
    const p = b.current; if (p.pm2_5 == null || p.pm10 == null) throw 0; if (!TRY) sky.dust = clamp((p.pm2_5 - 35) / 60); return "미세먼지 " + (p.pm2_5 > 75 || p.pm10 > 150 ? "매우 나쁨" : p.pm2_5 > 35 || p.pm10 > 80 ? "나쁨" : p.pm2_5 > 15 || p.pm10 > 30 ? "보통" : "좋음"); }],
};
/* the hours and the days ahead */
const degree = t => String(Math.round(t)).replace("-", "−") + "°", kind = (c, night) => c === 0 ? (night ? "moon" : "sun") : c <= 2 ? (night ? "moonish" : "sunny") : c === 3 ? "cloud" : c === 45 || c === 48 ? "fog" : [71, 73, 75, 77, 85, 86].includes(c) ? "snow" : c >= 95 ? "storm" : "rain";
const CLOUD = '<path class="ink" d="M9 30.5C4.6 30.6 2.6 27.6 3.4 24.6C4.1 21.9 6.8 20.7 9.3 21.2C9.6 16.4 13.4 13 18 13.2C22 13.3 25 15.7 26.1 19.2C30 18.2 34.2 20.7 34.4 24.7C34.6 28.3 31.8 30.6 28.4 30.6C22 31 15.4 30.3 9 30.5Z"/>', SUN = (x, y, q) => `<circle class="sun" cx="${x}" cy="${y}" r="${q}"/>`, MOON = (x, y) => `<path class="moon" transform="translate(${x} ${y})" d="M3.5 -9.5A10 10 0 1 0 9.5 4.6A8.2 8.2 0 0 1 3.5 -9.5Z"/>`, UNDER = f => `<g transform="translate(0 -5)">${CLOUD}</g>` + f;
const ICONS = { sun: SUN(19, 20, 9.6), sunny: SUN(25, 14.5, 7.6) + `<g transform="translate(-1 3) scale(.96)">${CLOUD}</g>`, moon: MOON(18, 20), moonish: MOON(26, 14) + `<g transform="translate(-1 3) scale(.96)">${CLOUD}</g>`, cloud: CLOUD, fog: '<path class="line" d="M5 14C12 12 20 16 33 13M4 21C14 19 22 23 34 20M7 28C15 26 22 30 31 27"/>', rain: UNDER('<path class="line" d="M11 29.5L9 36M19 29.5L17 36M27 29.5L25 36"/>'), snow: UNDER('<path class="dots" d="M10 31v.1M18.5 30.6v.1M27 31v.1M14 36v.1M23 36v.1"/>'), storm: UNDER('<path class="line" d="M20 27L16 32H21L17.5 37"/>') };
const icon = n => `<svg viewBox="0 0 38 38" aria-hidden="true">${ICONS[n]}</svg>`, wet = (c, p) => p >= 30 && (c >= 51 || p >= 50) ? `<em>${p}%</em>` : "<em></em>", clockOf = q => { const h = hour(q), a = Math.floor(h); return `${a}:${pad(Math.round((h - a) * 60))}`; };
function sayHours() {
  const box = $("hours"); if (!ahead || Date.now() - aheadAt > 108e5) { box.classList.remove("on"); return; }
  const h = ahead.hourly, D = ahead.daily, d = now(), k = key(d), t = D.time ? Math.max(0, D.time.indexOf(k)) : 0, from = h.time.findIndex(q => q > `${k}T${pad(d.getHours())}:59`); if (from < 0) { box.classList.remove("on"); return; }
  let s = ""; for (let i = from + (+h.time[from].slice(11, 13) % 2), n = 0; n < 8 && i < h.time.length; i += 2, n++) { const o = +h.time[i].slice(11, 13), c = h.weather_code[i]; s += `<li>${o === 0 ? "자정" : o === 12 ? "정오" : o + "시"}${icon(kind(c, o < sky.rise - .5 || o > sky.set + .5))}<b>${degree(h.temperature_2m[i])}</b>${wet(c, h.precipitation_probability[i])}</li>`; }
  box.querySelector("p").innerHTML = `<b>오늘 날씨</b> 최고 ${degree(D.temperature_2m_max[t])}, 최저 ${degree(D.temperature_2m_min[t])}, 해돋이 ${clockOf(D.sunrise[t])}, 해넘이 ${clockOf(D.sunset[t])}`; box.querySelector("ol").innerHTML = s; box.classList.add("on");
}
/* today's lunch until half past one, then supper if there is one, then the next lunch. In the holidays: the days ahead */
function sayMeal() {
  const box = $("meal"), d = now(), k = key(d).replace(/-/g, ""), at = d.getHours() * 100 + d.getMinutes(), q = (meals || []).find(m => m.day > k || m.day === k && (m.kind === "2" ? at < 1330 : m.kind === "3" ? at < 1900 : at < 830)); let title = "", body = "";
  if (q && apart(key(d), q.day.replace(/(....)(..)(..)/, "$1-$2-$3")) <= 4) { const n = apart(key(d), q.day.replace(/(....)(..)(..)/, "$1-$2-$3")); title = `<b>${n === 0 ? "오늘" : n === 1 ? "내일" : DAYS[(d.getDay() + n) % 7] + "요일"} ${q.kind === "2" ? "점심" : q.kind === "3" ? "저녁" : "아침"} 급식</b>`; body = `<div class="dishes">${q.dishes.map(a => `<span></span>`).join(" ")}</div>`; }
  else if (ahead && ahead.daily.time && Date.now() - aheadAt < 108e5) { const D = ahead.daily; title = "<b>주간 날씨</b>"; body = "<ol>"; for (let i = 0, n = 0; i < D.time.length && n < 6; i++) if (D.time[i] > key(d)) { n++; const w = new Date(D.time[i] + "T12:00"), c = D.weather_code[i]; body += `<li${w.getDay() === 0 || HOLIDAYS.includes(D.time[i]) ? ' class="red"' : ""}>${n === 1 ? "내일" : DAYS[w.getDay()]}${icon(kind(c))}<b>${degree(D.temperature_2m_max[i])}</b><i>${degree(D.temperature_2m_min[i])}</i></li>`; } body += "</ol>"; }
  box.querySelector("p").innerHTML = title; const to = box.querySelector("div"); if (to.dataset.now !== title + (q ? q.dishes.join() : body)) { to.innerHTML = body; to.dataset.now = title + (q ? q.dishes.join() : body); if (q) to.querySelectorAll(".dishes span").forEach((e, i) => e.textContent = q.dishes[i] + (i < q.dishes.length - 1 ? "," : "")); } box.classList.toggle("on", !!title);
}
/* 급식: 나이스 교육정보 개방 포털 */
async function askMeals() {
  let next = 6 * 36e5; try { const d = now(), to = new Date(d.getTime() + 8 * 864e5), day = q => key(q).replace(/-/g, ""), r = await fetch(`https://open.neis.go.kr/hub/mealServiceDietInfo?Type=json&ATPT_OFCDC_SC_CODE=B10&SD_SCHUL_CODE=7010198&MLSV_FROM_YMD=${day(d)}&MLSV_TO_YMD=${day(to)}`).then(r => r.json()), rows = r.mealServiceDietInfo ? r.mealServiceDietInfo[1].row : [];
    if (!r.mealServiceDietInfo && !(r.RESULT && r.RESULT.CODE === "INFO-200")) throw 0;                              // INFO-200: no meals in these days
    meals = rows.map(m => ({ day: m.MLSV_YMD, kind: m.MMEAL_SC_CODE, dishes: m.DDISH_NM.split(/<br\s*\/?>/).map(q => q.replace(/\s*\([\d.\s]*\)\s*$/, "").trim()).filter(q => q) })).filter(m => m.dishes.length).sort((a, b) => a.day + a.kind < b.day + b.kind ? -1 : 1); sayMeal();
  } catch (e) { next = 5 * 60000; } setTimeout(askMeals, next);
}
function ask(n) { const [url, read] = SERVICES[n]; let done = false; const again = ms => { if (!done) { done = true; setTimeout(() => ask(n), ms); } }; setTimeout(() => again(1000), 20000);
  fetch(url).then(r => r.json()).then(a => { heard[n] = [read(a), Date.now()]; sayDay(); again(15 * 60000); }).catch(() => { sayDay(); again(60000); }); }
if (TRY) { const w = TRY; Object.assign(sky, { clear: { cloud: 0 }, cloud: { cloud: 1 }, snow: { snow: .8, cloud: .8 }, rain: { rain: .8, cloud: .9 }, dust: { dust: 1, cloud: .4 } }[w]); $("sky").textContent = { clear: "2° 맑음, 미세먼지 좋음", cloud: "1° 흐림, 미세먼지 보통", snow: "−3° 눈, 미세먼지 좋음", rain: "4° 비, 미세먼지 좋음", dust: "3° 구름 조금, 미세먼지 나쁨" }[w] || ""; }
if (location.protocol !== "about:" && (!TRY || MORE)) for (const n in SERVICES) ask(n);
if (MORE && location.protocol !== "about:") askMeals();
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
float sq(float x) { return x * x; }
`;
function program(vs, fs, inputs) {
  const p = g.createProgram(); for (const [k, s] of [[g.VERTEX_SHADER, "precision highp float;\nfloat sq(float x) { return x * x; }\n" + vs], [g.FRAGMENT_SHADER, LOW + fs]]) { const q = g.createShader(k); g.shaderSource(q, s); g.compileShader(q); if (!g.getShaderParameter(q, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(q)); g.attachShader(p, q); }
  inputs.forEach((n, i) => g.bindAttribLocation(p, i, n)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) throw Error(g.getProgramInfoLog(p));
  const u = {}; for (let i = g.getProgramParameter(p, g.ACTIVE_UNIFORMS) - 1; i >= 0; i--) { const n = g.getActiveUniform(p, i).name.replace("[0]", ""); u[n] = g.getUniformLocation(p, n); } return { p, u, n: inputs.length };
}
const buffer = data => { const b = g.createBuffer(); g.bindBuffer(g.ARRAY_BUFFER, b); g.bufferData(g.ARRAY_BUFFER, data, g.STATIC_DRAW); return b; };
/* parts: [buffer, how many numbers each input takes from it] */
function use(q, b, parts) { g.useProgram(q.p); g.bindBuffer(g.ARRAY_BUFFER, b); const all = parts.reduce((a, c) => a + c) * 4; let at = 0; for (let i = 0; i < 6; i++) if (i < parts.length) { g.enableVertexAttribArray(i); g.vertexAttribPointer(i, parts[i], g.FLOAT, false, all, at); at += parts[i] * 4; } else g.disableVertexAttribArray(i); return q.u; }
const FULL = "attribute vec2 at; varying vec2 uv; void main() { uv = at; gl_Position = vec4(at * 2. - 1., 0., 1.); }", QUAD = g && buffer(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]));
function texture(img, unit, wrap, form = g.LUMINANCE) {
  const t = g.createTexture(); g.activeTexture(g.TEXTURE0 + unit); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_ALIGNMENT, 1); g.texImage2D(g.TEXTURE_2D, 0, form, form, g.UNSIGNED_BYTE, img);
  for (const [k, v] of [[g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR], [g.TEXTURE_WRAP_S, wrap ? g.REPEAT : g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, wrap ? g.REPEAT : g.CLAMP_TO_EDGE]]) g.texParameteri(g.TEXTURE_2D, k, v); return t;
}
/* waiting for letters must never keep a screen from starting: a browser that cannot read a font goes on with another */
const soft = p => Promise.race([Promise.resolve(p).catch(() => 0), new Promise(ok => setTimeout(ok, 6000))]);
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
let grain = 1, frames = 0, T = 0; const TVSET = TV;      // the chip of a television: Full HD is enough behind the words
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

/* ── the menu, made for a remote control. OK: full screen, and once there, the menu. The arrows open it and move from button to button, OK presses, Back closes it (in the preview: returns to the list).
   With the pointer of the remote, or a mouse, the same large buttons can be aimed at. It leaves by itself ── */
const ROOT = location.pathname.replace(/themes\/.*/, "");
{
  const bar = document.createElement("div"), looking = Q.has("preview"), button = (label, act) => { const b = document.createElement("button"); b.textContent = label; b.onclick = () => { act(b); show(); }; bar.append(b); return b; }; bar.id = "look"; document.body.append(bar);
  const list = () => location.href = ROOT + "preview/" + (((PLAN.find(p => (p.drafts || []).some(d => location.pathname.endsWith(d[0]))) || {}).id || "") && "?s=" + PLAN.find(p => (p.drafts || []).some(d => location.pathname.endsWith(d[0]))).id), home = () => { try { if (parent !== window && parent.home) { parent.home(); return; } } catch (e) {} location.href = ROOT; };
  const note = (text, ms) => { const d = document.createElement("div"), off = () => { d.classList.remove("on"); setTimeout(() => d.remove(), 900); }; if ($("hint")) $("hint").remove(); d.id = "hint"; d.textContent = text; document.body.append(d); setTimeout(() => d.classList.add("on"), 50); setTimeout(off, ms); return off; };
  const fullButton = () => { if (!TV && !hall.fullscreenEnabled) return; const b = button("", () => { full(); setTimeout(close, 600); }), say = () => { try { b.textContent = isFull() ? "전체 화면 끄기" : "전체 화면"; } catch (e) {} }; for (const n of ["fullscreenchange", "webkitfullscreenchange"]) hall.addEventListener(n, say); say(); return b; };
  let hide, x = null, y, first, wide, tier = 0, quiet = () => {}, retreat = null; const open = () => !document.body.classList.contains("idle"), close = () => { document.body.classList.add("idle"); if (bar.contains(document.activeElement)) document.activeElement.blur(); quiet(0); }, show = (ms = 7000) => { document.body.classList.remove("idle"); clearTimeout(hide); hide = setTimeout(close, ms); };
  if (looking) {
    const theme = PLAN.find(p => (p.drafts || []).some(d => location.pathname.endsWith(d[0]))), all = theme ? theme.drafts : [["", document.title]], here = theme ? all.findIndex(d => location.pathname.endsWith(d[0])) : 0, LOOKS = [["지금 날씨", null], ["눈 오는 날", { snow: .85, cloud: .7 }], ["비 오는 날", { rain: .8, cloud: .9 }], ["해 진 뒤", { night: 1 }]];
    let look = clamp(+Q.get("look") || 0, 0, 3) | 0; const go = n => location.href = ROOT + all[(here + n + all.length) % all.length][0] + "?preview&look=" + look; tried = LOOKS[look][1];
    const b = document.createElement("b"); b.textContent = all[here].slice(1, 3).filter(q => q).join(", "); bar.append(b); if (all.length > 1) { button("이전", () => go(-1)); first = button("다음", () => go(1));
      /* what is chosen stays in this browser: this screen alone, from now on or from the day its season begins; or one of several that take turns; or the screen of one day.
         The button opens a second row of buttons for these, and that one a third for the day */
      const page = all[here][0], name = f => (all.find(d => d[0] === f) || [])[2] || "", lost = "이 브라우저는 고른 화면을 기억하지 못합니다", said = d => `${d.getMonth() + 1}월 ${d.getDate()}일`, title = b.textContent, t0 = now(); let day = new Date(t0.getFullYear(), t0.getMonth(), t0.getDate()), made = false, only, round, pace, later, fix;
      const label = () => { const l = screensOf(theme), mine = l.includes(page); keep.textContent = mine ? l.length > 1 ? "돌려 쓰는 화면" : "정해진 화면" : "이 화면으로 정하기"; if (!made) return; only.textContent = mine && l.length === 1 ? "이 화면만 쓰는 중" : "이 화면만 쓰기"; round.textContent = mine && l.length > 1 ? "돌려 쓰기에서 빼기" : "돌려 쓰기에 넣기"; pace.textContent = "바꾸는 간격: " + PACES[roundOf()]; fix.textContent = dayScreens()[dayKeyOf(day)] === page ? "이 날 지우기" : "이 날에 쓰기"; };
      quiet = n => { tier = n; for (const q of bar.querySelectorAll("button")) q.hidden = +(q.dataset.at || 0) !== n; b.hidden = n === 1; b.textContent = n === 2 ? `${said(day)} ${DAYS[day.getDay()]}요일` : title; };
      const tierTo = (n, to) => { quiet(n); label(); show(n ? 20000 : 7000); (to || bar.querySelector("button:not([hidden])")).focus(); }, sub = (n, text, act) => { const q = button(text, act); q.dataset.at = n; q.hidden = true; return q; };
      const make = () => { made = true;
        only = sub(1, "", () => { const kept = choose(theme, page), on = pageOf(now()) === page; label(); note(!kept ? lost : (TV ? "이 TV" : "이 기기") + `의 ${theme.name} 화면으로 정했습니다` + (on ? "" : `\n${+theme.from.slice(0, 2)}월 ${+theme.from.slice(3)}일부터 나옵니다`), 5000); if (kept && on) setTimeout(home, 2600); });
        round = sub(1, "", () => { const l0 = screensOf(theme), was = l0.includes(page); if (was && l0.length === 1) { note("이미 이 화면이 나오고 있습니다\n다른 화면에서도 넣으면 번갈아 나옵니다", 6000); return; } const l = takeTurns(theme, page), on = l.includes(page); label(); note(on === was ? lost : on ? `${theme.name} 화면 ${l.length}개를 ${PACES[roundOf()]}마다 돌려 씁니다` : "돌려 쓰기에서 뺐습니다" + (l.length === 1 ? `\n이제 ${name(l[0])}만 나옵니다` : ""), 5000); });
        pace = sub(1, "", () => { store("round", ROUNDS[(ROUNDS.indexOf(roundOf()) + 1) % ROUNDS.length]); label(); }); sub(1, "날짜 정해 쓰기", () => tierTo(2, later)); sub(1, "뒤로", () => tierTo(0, keep));
        const move = n => { const d = new Date(day.getFullYear(), day.getMonth(), day.getDate() + n), t = now(); if (d >= new Date(t.getFullYear(), t.getMonth(), t.getDate()) && d - t < 366 * 864e5) day = d; quiet(2); label(); };
        sub(2, "하루 전", () => move(-1)); later = sub(2, "하루 뒤", () => move(1)); sub(2, "한 주 뒤", () => move(7));
        fix = sub(2, "", () => { const k = dayKeyOf(day), mine = dayScreens()[k] === page, ok = setDayScreen(k, mine ? null : page), today = k === dayKeyOf(now()); label(); note(!ok ? lost : mine ? `${said(day)}에 정한 화면을 지웠습니다` : `${said(day)}에는 이 화면이 나옵니다` + (today ? "\n지금부터 나옵니다" : ""), 5000); if (ok && today) setTimeout(home, 2600); });
        sub(2, "뒤로", () => tierTo(1)); };
      const keep = button("", () => { if (!made) make(); tierTo(1); }); retreat = () => tierTo(tier - 1, tier === 1 ? keep : undefined); label(); }
    const air = button("날씨: " + LOOKS[look][0], () => { look = (look + 1) % 4; tried = LOOKS[look][1]; air.textContent = "날씨: " + LOOKS[look][0]; }); air.className = "air"; wide = fullButton(); button("목록", list);
  } else { first = fullButton(); first = button("다른 화면 보기", list) && first || bar.lastChild; }
  /* a work opened on a television: OK makes it large first */
  const start = () => TV && wide && !isFull() ? wide : first, pick = n => { const all = [...bar.querySelectorAll("button:not([hidden])")], at = all.indexOf(document.activeElement); (at < 0 ? start() : all[(at + n + all.length) % all.length]).focus(); };
  addEventListener("keydown", e => {
    const k = e.key, on = bar.contains(document.activeElement) && open(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(k)) { pick(on ? (k === "ArrowLeft" || k === "ArrowUp" ? -1 : 1) : 0); show(); }
    else if (k === "Enter") { if (on) { show(); return; } if (!isFull()) full(); else { show(); start().focus(); } }      // on a button the browser presses it itself
    else if (["Escape", "Backspace", "XF86Back", "GoBack"].includes(k) || e.keyCode === 10009) { if (tier && retreat) retreat(); else if (looking) list(); else if (open()) close(); else return; }
    else if (k.toLowerCase() === "f") full(); else return; e.preventDefault();
  });
  addEventListener("mousemove", e => { if (x !== null && (x !== e.screenX || y !== e.screenY)) show(TV ? 7000 : 4000); x = e.screenX; y = e.screenY; }); addEventListener("click", e => { if (bar.contains(e.target) || TV && !isFull()) return; show(); if (TV) first.focus(); }); if (!TV && !looking) addEventListener("dblclick", full);
  if (looking) { show(9000); const b = start(); b && b.focus(); } else document.body.classList.add("idle");
  if (TV && !looking) setTimeout(() => { if (!isFull()) hall.addEventListener("fullscreenchange", note("리모컨 확인 버튼을 누르면 전체 화면이 됩니다", 9000)); }, 2500);
}
const awake = () => { if (navigator.wakeLock && document.visibilityState === "visible") navigator.wakeLock.request("screen").catch(() => {}); }; document.addEventListener("visibilitychange", awake); awake();
