/* What is worth saying today, for the figures that talk: first what the school does today, then the day of the year, the weather, what comes next. A line may hold a bar where a book would begin its second page */
const SEASON = d => ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "autumn", "autumn", "autumn", "winter"][d.getMonth()];
const TODAY = (() => {
  /* [name in the calendar, said on the day, said the day before] */
  const EVENTS = [[/겨울 ?방학식|여름 ?방학식|방학식/, "즐거운 방학|보내세요!", "내일은|방학식이에요!"], [/개학/, "다시 만나|반가워요!", "내일 다시|만나요!"], [/졸업식/, "졸업을|축하합니다!", "내일은|졸업식이에요!"], [/종업식/, "한 해 동안|고맙습니다!", "내일은|종업식이에요!"], [/입학식/, "입학을|축하합니다!", "내일은|입학식이에요!"], [/신입생/, "신입생 여러분|환영합니다!"],
    [/설/, "새해 복|많이 받으세요!", "즐거운 설|보내세요!"], [/추석/, "풍성한 한가위|보내세요!", "즐거운 추석|보내세요!"], [/신정/, "새해 복|많이 받으세요!"], [/성탄/, "메리|크리스마스!"], [/수능/, "차분하게,|힘내요!", "수험생 여러분|응원합니다!"], [/고사|시험|학력평가|모의평가/, "차분하게,|힘내요!"], [/합창|축제|체육/, "오늘은|신나는 날!"]];
  const DAYS_ = { "1-1": "새해 복|많이 받으세요!", "3-14": "오늘은|파이의 날!", "4-5": "나무 심기|좋은 날!", "4-22": "오늘은|지구의 날!", "5-5": "오늘은|어린이날!", "5-8": "부모님께|사랑을 전해요!", "5-15": "선생님,|늘 고맙습니다!", "10-9": "오늘은|한글날!", "12-25": "메리|크리스마스!", "12-31": "한 해 동안|고맙습니다!" };
  const day = (k, n) => { const d = new Date(k + "T12:00"); d.setDate(d.getDate() + n); return key(d); }, final = w => { const c = w.charCodeAt(w.length - 1) - 44032; return c >= 0 && c < 11172 ? c % 28 > 0 : false; }, short = w => w.replace(/\s*\(.*\)\s*/, "").slice(0, 12);
  return d => {
    const k = key(d), h = d.getHours() + d.getMinutes() / 60, out = [], add = s => { if (s && out.indexOf(s) < 0) out.push(s); }, hit = a => EVENTS.find(e => e[0].test(a[2]));
    for (const a of AGENDA) if (a[0] <= k && a[1] >= k) { const e = hit(a), n = short(a[2]); add(e ? e[1] : a[0] === a[1] ? `오늘은|${n}!` : a[1] === k ? `${n},|오늘까지!` : `${n}|${apart(k, a[1])}일 남았어요`); }
    add(DAYS_[`${d.getMonth() + 1}-${d.getDate()}`]); const term = TERMS.find(t => t[0] === k); if (term) add(`오늘은|${term[1]}${final(term[1]) ? "이에요" : "예요"}`);
    for (const a of AGENDA) if (a[0] === day(k, 1)) { const e = hit(a), n = short(a[2]); add(e && e[2] ? e[2] : e ? "" : `내일은|${n}${final(n) ? "이에요" : "예요"}!`); }
    /* rain or snow now, or before the evening */
    let wet_ = sky.snow > .05 ? "눈" : sky.rain > .05 ? "비" : "", max = null, min = null;
    if (ahead && ahead.hourly && Date.now() - aheadAt < 108e5) { const H = ahead.hourly, D = ahead.daily, i = H.time.findIndex(q => q > `${k}T${pad(d.getHours())}:59`), j = D.time ? D.time.indexOf(k) : -1; if (i >= 0 && !wet_) for (let n = i; n < Math.min(i + 9, H.time.length); n++) { const c = H.weather_code[n]; if (c >= 51 && H.precipitation_probability[n] >= 50) { wet_ = /^(7[1-7]|8[56])$/.test(String(c)) ? "곧 눈" : "곧 비"; break; } } if (j >= 0) { max = D.temperature_2m_max[j]; min = D.temperature_2m_min[j]; } }
    if (/눈/.test(wet_)) add(wet_ === "눈" ? "눈길|조심하세요!" : "곧 눈이|올 거예요!"); else if (wet_) add("우산|챙기세요!"); else if (sky.dust > .05) add("마스크|챙기세요!"); if (min !== null && min <= -9) add("오늘은|많이 추워요!"); if (max !== null && max >= 31) add("물 자주|마셔요!");
    const next = AGENDA.find(a => a[0] > k); if (next) { const n = apart(k, next[0]); if (n > 1 && n <= 60) add(`${short(next[2])}까지|${n}일!`); }
    const w = d.getDay(); if (w === 1 && h < 12) add("이번 주도|힘내요!"); if (w === 5 && h > 14) add("즐거운 주말|보내세요!"); if (d.getDate() === 1 && d.getMonth()) add(`${d.getMonth() + 1}월이|시작됐어요!`);
    return out;
  };
})();
/* things that come down with the seasons: petals, leaves. Each has its own way, known for every moment */
const DRIFT = { spring: [[1, .74, .82], [1, .86, .90], [1, .95, .96]], autumn: [[.95, .55, .28], [.91, .40, .31], [.98, .77, .36]] };
const driftP = program(`attribute vec2 at; uniform vec4 box; uniform float wide; varying vec2 q; void main() { q = at * 2. - 1.; float c = cos(box.w), s = sin(box.w); vec2 p = box.xy + mat2(c, s, -s, c) * q * box.z; gl_Position = vec4(p.x / wide * 2., p.y * 2., 0., 1.); }`, `uniform vec3 ink; uniform float a, flat_; varying vec2 q; void main() { vec2 p = vec2(q.x, q.y / flat_); float d = length(vec2(p.x * (1.9 - .5 * p.x), p.y * 1.0 + .0)) - .82, n = length((p - vec2(0., .98)) * vec2(1.3, 1.)) - .26; d = max(d, -n); float k = smoothstep(.07, -.07, d) * a; gl_FragColor = vec4(mix(ink, ink * .86, smoothstep(.10, .0, abs(p.x)) * .6) * k, k); }`, ["at"]);
function drift(T, wide, season, many, light, big, where) {
  const inks = DRIFT[season]; if (!inks) return; const u = use(driftP, QUAD, [2]), r = n => { const s = Math.sin(n * 127.1 + 11.7) * 43758.5453; return s - Math.floor(s); }; g.uniform1f(u.wide, wide);
  for (let i = 0; i < many; i++) { const fall = .020 + .016 * r(i), tall = 1.24, y = .60 - ((T * fall + r(i + 40) * tall) % tall), span = wide + .3, x = ((r(i + 80) * span + T * (.006 + .012 * r(i + 9)) + .035 * Math.sin(T * (.5 + .4 * r(i + 3)) + i)) % span) - span / 2, size = (season === "autumn" ? .0120 : .0096) * (big || 1) * (.75 + .6 * r(i + 21)); if (where && !where(x, y)) continue; const ink = inks[i % 3];
    g.uniform4f(u.box, x, y, size, i + T * (.25 + .5 * r(i + 5)) + .8 * Math.sin(T * .8 + i)); g.uniform3f(u.ink, ink[0] * light[0], ink[1] * light[1], ink[2] * light[2]); g.uniform1f(u.a, .95); g.uniform1f(u.flat_, .45 + .5 * Math.abs(Math.sin(T * (.6 + .5 * r(i + 7)) + i * 2))); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); }
}
