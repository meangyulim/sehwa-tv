/* The staff room's television, from a telephone or a computer. On the wall what is up there now; below it the screens of the seasons (one of them, several that take turns, or one for each part of the day), and a calendar for the days that have their own.
   Everything that is touched goes to the television at once (themes/link.js). Without the key of the link the page only shows. For trying out: ?now=2027-01-20T10:00 */
if (TV && top !== self) location.replace("tv.html");
const $ = (q, a = document) => a.querySelector(q), Q = new URLSearchParams(location.search), START = Date.now(), SET = Q.get("now") ? new Date(Q.get("now")).getTime() : 0, now = () => SET ? new Date(SET + Date.now() - START) : new Date();
const WEEK = "일월화수목금토", image = f => `img/${f.replace(/^themes\/|\/?(index)?\.html$/g, "").replace("/", "-")}.jpg`, info = (f, q) => { for (const p of isAlways(f) ? [q || seasonOf(now())].concat(PLAN) : PLAN) for (const d of p.drafts || []) if (d[0] === f) return { page: f, name: d[2], more: d[3] || "", season: p }; }, md = q => `${+q.slice(-5, -3)}월 ${+q.slice(-2)}일`, dayOn = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), full3 = d => `${d.getMonth() + 1}월 ${d.getDate()}일 ${WEEK[d.getDay()]}요일`, pic = f => `<span class="pic"><img src="${image(f)}" alt="" loading="lazy"></span>`;
const made = p => (p.drafts || []).length > 0, begin = PLAN.indexOf(seasonOf(now())), order = PLAN.slice(begin).concat(PLAN.slice(0, begin));
let ready = false, television = null, tab = "screens", month = 0, picking = "", turns = {}, before = {}, shownBig = null, shownDay = "", shownPart = null, up = "", changed = 0;

/* ── to the television ── */
let quiet, running = false, again = false; const SAY = $("#say"), fill = (el, html) => { if (el.was !== html) { el.innerHTML = html; el.was = html; } };      // only what has changed is drawn again
const say = (text, ms = 3200, act) => { const s = SAY; s.textContent = text; if (act) { const b = document.createElement("button"); b.textContent = act[0]; b.onclick = act[1]; s.append(b); } const open = [...document.querySelectorAll("dialog")].find(d => d.open) || document.body; if (s.parentNode !== open) open.append(s); s.offsetWidth; s.classList.add("on"); clearTimeout(quiet); if (ms) quiet = setTimeout(() => s.classList.remove("on"), ms); };
const alive = () => television && Date.now() - television.at < 39e4;      // it leaves a note every five minutes
async function send(done, soon) {
  if (running) { again = true; return; } running = true; let at = 0; say("TV로 보내는 중입니다", 0);
  try { do { again = false; at = await LINK.send(); } while (again); } catch (e) { running = false; say("보내지 못했습니다. 인터넷 연결을 확인해 주세요", 0, ["다시 보내기", () => send(done, soon)]); return; } running = false;
  if (!alive()) say(`${done}. TV가 켜지면 전해집니다`, 5000); else say(soon ? `${done}. TV가 곧 바뀝니다` : done, 0);
  for (let n = 0; n < 14 && !running; n++) { await new Promise(r => setTimeout(r, 3000)); if (running) return; const t = await LINK.ask(); if (t) television = t; if (t && t.heard >= at) { if (!soon && alive()) say(`${done}. TV도 받았습니다`); else say("TV가 받았습니다. 지금 바뀝니다"); draw(); return; } }
  if (!running) { say(alive() ? "TV의 답이 늦어지고 있습니다. 조금 뒤에 전해집니다" : "보냈습니다. TV가 켜지면 전해집니다", 5000); draw(); }
}
/* every change goes through here */
const change = (act, done) => { if (!ready) { say("전용 링크로 열어야 TV를 바꿀 수 있습니다"); return; } const was = pageOf(now()); if (act() === false) { say("이 브라우저에는 저장할 수 없습니다. 사생활 보호 모드를 꺼 주세요", 6000); return; } changed = Date.now(); draw(); send(done, pageOf(now()) !== was); };

/* ── a screen, running. The picture lies under it until it has started ── */
const run = (box, page) => { if (box.dataset.page === page) return; box.dataset.page = page; const old = [...box.children], i = new Image(), f = document.createElement("iframe"); i.src = image(page); i.alt = ""; f.tabIndex = -1; f.setAttribute("aria-hidden", "true"); f.src = "../" + page + inHand.ask(page, SET ? "?now=" + Q.get("now") : ""); f.onload = () => setTimeout(() => { inHand.start(f); f.classList.add("up"); for (const o of old) o.remove(); air(); }, 900); box.append(i, f); }, rest = (box, page) => { box.innerHTML = page ? `<img src="${image(page)}" alt="">` : ""; box.dataset.page = ""; };

/* the parts of the day */
const clock = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, "0")}`, span = q => q.from ? q.to < 1440 ? `${clock(q.from)}부터 ${clock(q.to)}까지` : `${clock(q.from)}부터` : `${clock(q.to)}까지`, partsWith = (p, f) => (partsOf(p) || []).filter(q => q.page === f).map(q => q.name).join(", ");
const partNow = (p, d) => { const l = partsOf(p), i = partAt(p, d), next = l.slice(i + 1).find(q => q.page !== l[i].page); return `${l[i].name} 화면${next ? `, ${clock(next.from)}부터는 ${info(next.page).name}` : ", 오늘은 이대로 나옵니다"}`; };

/* ── the wall ── */
function drawWall() {
  const d = now(), plan = pageOf(d), on = alive(), really = on && television.page !== plan && Date.now() - changed > 9e4 ? television.page : plan, x = info(really), own = dayScreens()[dayKeyOf(d)] === really, season = seasonOf(d), l = screensOf(season); up = really; if (!$("#big").open) run($("#wall"), really);
  const tie = $("#tie"); tie.className = on ? "on" : ""; tie.textContent = on ? "TV 켜져 있음" : television ? (h => `TV 꺼져 있음, ${dayKeyOf(h) === dayKeyOf(new Date()) ? "" : md(dayKeyOf(h)) + " "}${h.getHours()}:${String(h.getMinutes()).padStart(2, "0")}까지 켜짐`)(new Date(television.at)) : "TV 응답 없음";
  fill($("#up"), `<small>${on ? "지금 TV에 나오는 화면" : "TV를 켜면 나오는 화면"}</small><h1>${x.name}</h1><p>${really !== plan ? `TV가 아직 바뀌지 않았습니다. 정해진 화면은 ${info(plan).name}입니다` : own ? "오늘 하루만 나옵니다" : partsOf(season) ? partNow(season, d) : l.length > 1 && l.includes(really) ? `${season.name} 화면 ${l.length}개를 ${PACES[roundOf()]}마다 돌려 쓰는 중` : themeOf(d) === season ? `${season.name} 화면, ${md(season.to)}까지` : `${season.name} 화면`}</p><a data-whole href="../?big${SET ? "&now=" + Q.get("now") : ""}">지금 화면 크게 보기</a>${own && ready ? "<button data-give>원래 화면으로 되돌리기</button>" : ""}`); $("#only").hidden = ready;
}
/* the days on which something changes */
function drawAhead() {
  const out = [], own = dayScreens(); let was = seasonOf(now()); for (let n = 1; n < 366 && out.length < 6; n++) { const d = dayOn(now(), n), k = dayKeyOf(d), s = seasonOf(d); if (s !== was) { was = s; out.push([d, screensOf(s), `${s.name} 시작`]); } if (own[k]) out.push([d, [own[k]], "하루만", k]); }
  const html = out.map(([d, l, why, k]) => `<li><img src="${image(l[0])}" alt=""><div><b>${info(l[0]).name}${l.length > 1 ? ` 외 ${l.length - 1}개` : ""}</b><span>${full3(d)}, ${why}</span></div>${k && ready ? `<button data-free="${k}" aria-label="${full3(d)} 지우기">지우기</button>` : ""}</li>`).join(""); for (const o of document.querySelectorAll(".ahead")) { fill($("ol", o), html); o.hidden = !html; }
}

/* ── the screens of the seasons ── */
const many = p => !partsOf(p) && (screensOf(p).length > 1 || !!turns[p.id]), card = (f, set, tick, also = "") => `<div class="card${set ? " set" : ""}"><button data-open="${f}">${pic(f)}<b>${info(f).name}</b>${f === up && also !== "day" ? '<span class="now">지금 나오는 화면</span>' : ""}</button>${tick}</div>`;
/* the screens for the whole year: open in the season that is on, elsewhere behind a button */
const opened = {};
function drawScreens() {
  const season = seasonOf(now()), today = themeOf(now());
  fill($("#screens"), order.filter(made).map(p => { const l = screensOf(p), turn = many(p), parts = partsOf(p), at = p === season && !dayScreens()[dayKeyOf(now())] ? partAt(p, now()) : -1, some = p.drafts.length > 1; return `<section class="season" data-season="${p.id}"><header><div><h2>${p.name}${p === season ? "<em>지금</em>" : ""}</h2><p>${md(p.from)}부터 ${p === season && today !== p ? "다음 계절 화면이 나올 때" : md(p.to)}까지</p></div>${some && ready ? `<div class="seg how"><button data-how="one" aria-pressed="${!turn && !parts}">한 화면만</button><button data-how="many" aria-pressed="${turn}">돌려 쓰기</button><button data-how="hours" aria-pressed="${!!parts}">시간대별</button></div>` : ""}${turn && ready ? `<div class="pace"><p>${l.length > 1 ? `고른 ${l.length}개를 바꾸는 간격` : "두 개 이상 고르면 번갈아 나옵니다"}</p>${l.length > 1 ? `<div class="seg">${ROUNDS.map(n => `<button data-pace="${n}" aria-pressed="${n === roundOf()}">${PACES[n]}</button>`).join("")}</div>` : ""}</div>` : ""}</header>${parts ? `<ol class="parts">${parts.map((q, i) => `<li><button data-part="${i}">${pic(q.page)}<span><b>${q.name}${i === at ? "<em>지금</em>" : ""}</b><small>${span(q)}</small>${info(q.page).name}</span></button></li>`).join("")}</ol>` : ""}${[0, 1].map(all => { const own = p.drafts.filter(d => isAlways(d[0]) === !!all); if (!own.length) return ""; const open = !all || p === season || opened[p.id] || own.some(d => l.includes(d[0])); return `${all ? open ? `<h3 class="all">일 년 내내 쓰는 화면</h3>` : `<button class="all" data-all="${p.id}">일 년 내내 쓰는 화면 ${own.length}개 보기</button>` : ""}${open ? (all ? KINDS : [""]).map(k => `${k ? `<h4>${k}</h4>` : ""}<div class="grid">${own.filter(d => !k || d[1] === k).map(([f]) => card(f, l.includes(f), parts ? l.includes(f) ? `<span class="when">${partsWith(p, f)}</span>` : "" : some ? `<button class="tick${turn ? " many" : ""}" role="${turn ? "checkbox" : "radio"}" aria-checked="${l.includes(f)}" aria-label="${info(f).name} ${turn ? "돌려 쓰기에 넣기" : "쓰기"}" data-tick="${f}"></button>` : "")).join("")}</div>`).join("") : ""}`; }).join("")}</section>`; }).join("")
    + `<section id="later"><h2>준비 중인 계절</h2><p>때가 되면 시안을 만들어 여기에 넣습니다.</p><ol>${order.filter(p => !made(p)).map(p => `<li><span class="pic">${POSTERS[p.id]}</span><b>${p.name}</b><span>${md(p.from)}부터</span></li>`).join("")}</ol></section>`);
}
/* one alone, or in and out of the round: for the season of a screen */
const use = (f, q) => { const x = info(f, q), p = x.season, l = screensOf(p), here = p === seasonOf(now()), k = dayKeyOf(now()), free = () => !here || !dayScreens()[k] || setDayScreen(k, "");
  if (many(p)) { if (l.length === 1 && l[0] === f) { say("하나는 남아 있어야 합니다. 다른 화면을 먼저 골라 주세요"); return; } change(() => takeTurns(p, f) && free(), l.includes(f) ? "돌려 쓰기에서 뺐습니다" : "돌려 쓰기에 넣었습니다"); if (screensOf(p).length > 1) turns[p.id] = 1; }
  else if (l.length === 1 && l[0] === f && !(here && dayScreens()[k])) say(here ? "이미 쓰고 있는 화면입니다" : `이미 ${p.name}에 쓰기로 한 화면입니다`); else change(() => choose(p, f) && free(), here ? `${x.name} 화면으로 정했습니다` : `${p.name}에 쓰기로 했습니다`); };

/* ── the calendar ── */
const events = k => AGENDA.filter(a => a[0] <= k && a[1] >= k).map(a => a[2]), rgb = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), dark = c => { const [r, g, b] = rgb(c); return r * .3 + g * .6 + b * .1 < 150; }, tint = p => ({ newyear: "#ecb391", winter: "#96a3dc", christmas: "#93c0a0" })[p.id] || p.tint[1];
function drawCalendar() {
  const t = now(), M = $("#month"), head = n => new Date(t.getFullYear(), t.getMonth() + n, 1), title = f => `${f.getFullYear()}년 ${f.getMonth() + 1}월`, own = dayScreens(), today = dayKeyOf(t), seen = new Map(); let any = false;
  $("h2", M).textContent = title(head(month)); $(".back", M).disabled = month === 0; M.lastElementChild.disabled = month === 11;
  /* two months, one below the other; the weeks gone by are left out */
  const sheet = first => { const last = new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate(), week = dayKeyOf(dayOn(t, -t.getDay())), from = week.slice(0, 7) === dayKeyOf(first).slice(0, 7) ? +week.slice(8) : 1; let html = "<span></span>".repeat(from > 1 ? 0 : first.getDay());
    for (let n = from; n <= last; n++) { const d = new Date(first.getFullYear(), first.getMonth(), n), k = dayKeyOf(d), gone = k < today, s = gone ? null : seasonOf(d), l = s ? screensOf(s) : [], band = q => { const e = dayOn(d, q), kk = dayKeyOf(e); return e.getMonth() === d.getMonth() && kk >= today && !own[kk] && seasonOf(e) === s; }, ev = events(k), c = s && tint(s);
      if (own[k] && !gone) any = true; else if (s) seen.set(s, l); const start = d.getDay() === 0 || !band(-1), end = d.getDay() === 6 || !band(1), room = (() => { let q = 1; while (d.getDay() + q < 7 && band(q)) q++; return q; })(), label = s && start && room > 1 ? `<span>${info(l[0]).name}${l.length > 1 ? ` 외 ${l.length - 1}개` : ""}</span>` : "";
      html += `<button class="day${gone ? " gone" : ""}${k === today ? " today" : ""}${d.getDay() === 0 || HOLIDAYS.includes(k) ? " red" : ""}" data-day="${k}" ${gone ? "disabled" : ""} aria-label="${full3(d)}${ev.length ? ", " + ev.join(", ") : ""}${gone ? "" : ", " + info(own[k] || l[0]).name}"><b>${n}</b>${ev.length ? `<span class="dot"></span><ul>${ev.slice(0, own[k] ? 1 : 2).map(e => `<li>${e}</li>`).join("")}</ul>` : ""}${gone ? "" : own[k] ? `<span class="own"><img src="${image(own[k])}" alt=""></span>` : `<span class="band${start ? " first" : ""}${end ? " last" : ""}" style="background:${c};color:${dark(c) ? "#fff" : "#171b22"}">${label}</span>`}</button>`; }
    return html + "<span></span>".repeat((7 - (first.getDay() + last) % 7) % 7); };
  fill($("#days"), [...WEEK].map(w => `<i>${w}</i>`).join("") + sheet(head(month)) + `<h2>${title(head(month + 1))}</h2>` + sheet(head(month + 1)));
  fill($("#legend"), [...seen].map(([s, l]) => `<li><i style="background:${tint(s)}"></i>${s.name}, ${info(l[0]).name}${l.length > 1 ? ` 외 ${l.length - 1}개` : ""}</li>`).join("") + (any ? '<li class="own"><i class="own"></i>그날만 쓰는 화면</li>' : ""));
  const a = dayKeyOf(head(month)), z = dayKeyOf(new Date(t.getFullYear(), t.getMonth() + month + 2, 0)), short = q => `${+q.slice(5, 7)}.${+q.slice(8)}`; fill($("#school"), AGENDA.filter(e => e[0] <= z && e[1] >= a && e[1] >= today).map(e => `<li><span>${short(e[0])}${e[0] === e[1] ? "" : " – " + short(e[1])}</span>${e[2]}</li>`).join(""));
  const P = $("#picking"); P.hidden = !picking; if (picking) P.innerHTML = `<img src="${image(picking)}" alt=""><p><b>${info(picking).name}</b>쓸 날짜를 누르세요</p><button data-done>마침</button>`;
}

/* ── one screen, large ── */
const AIR = [["지금 날씨", null], ["눈", { snow: .85, cloud: .7 }], ["비", { rain: .8, cloud: .9 }], ["밤", { night: 1 }]]; let look = 0;
const air = () => { const b = $("#big"); if (!b.open) return; const f = [...b.querySelectorAll("iframe")].pop(), w = f && f.contentWindow; if (w && w.weather) { w.weather(AIR[look][1]); $("#air").hidden = false; } else if ($("#air")) $("#air").hidden = !!w; };
function openBig(f, q) {
  const B = $("#big"), x = shownBig = info(f, q), all = x.season.drafts.map(d => d[0]), at = all.indexOf(f), go = n => { openBig(all[(at + n + all.length) % all.length], x.season); };
  if (!B.open) { B.innerHTML = `<div class="top"><h2 id="name"></h2><button class="shut" aria-label="닫기"></button></div><div class="live"></div><div class="body"></div>`; $(".shut", B).onclick = () => B.close(); rest($("#wall"), up); B.showModal(); B.append(SAY); }
  $("#name").innerHTML = `${x.name}<p>${isAlways(f) ? "일 년 내내 쓰는" : x.season.name} 화면</p>`; $(".body", B).innerHTML = `<div class="turn">${all.length > 1 ? '<button class="arrow back" aria-label="이전 화면"></button>' : "<span></span>"}<div id="air" hidden>${AIR.map((a, i) => `<button aria-pressed="${i === look}">${a[0]}</button>`).join("")}</div>${all.length > 1 ? '<button class="arrow" aria-label="다음 화면"></button>' : "<span></span>"}</div><p></p><div class="do"></div>`;
  $(".body p", B).textContent = x.more; [...$("#air").children].forEach((b, i) => b.onclick = () => { look = i; [...$("#air").children].forEach((q, j) => q.setAttribute("aria-pressed", j === i)); air(); }); const [l, r] = B.querySelectorAll(".arrow"); if (l) { l.onclick = () => go(-1); r.onclick = () => go(1); } drawBig(); run($(".live", B), f);
}
function drawBig() {
  if (!$("#big").open) return; const f = shownBig.page, p = shownBig.season, here = p === seasonOf(now()), l = screensOf(p), inIt = l.includes(f), k = dayKeyOf(now()), today = dayScreens()[k], turn = l.length > 1, out = [], b = (what, text, main, off) => out.push(`<button data-do="${what}" class="${main ? "main" : ""}" ${off ? "disabled" : ""}>${text}</button>`);
  if (!ready) out.push("<p>TV를 바꾸려면 받으신 전용 링크로 열어 주세요.</p>");
  else { const parts = partsOf(p); if (here && !turn && !parts) today ? b("use", "TV에 띄우기", 1, today === f) : b("use", inIt ? "지금 쓰는 화면입니다" : "TV에 띄우기", 1, inIt); else if (here && !parts) b("only", "이 화면만 TV에 띄우기", 1); else b("today", today === f ? "오늘 나오는 화면입니다" : "오늘 하루 TV에 띄우기", 1, today === f);
    if (parts) out.push(`<div class="to"><p>${here ? "" : p.name + " "}시간대에 넣기</p><div class="seg">${parts.map((q, i) => `<button data-into="${i}" aria-pressed="${q.page === f}">${q.name}</button>`).join("")}</div></div>`); else if (here && p.drafts.length > 1 || turn) b("turn", turn && inIt ? "돌려 쓰기에서 빼기" : "돌려 쓰기에 넣기", 0, l.length === 1 && inIt); else if (!here) b("use", inIt ? `${p.name}에 쓰는 화면입니다` : `${p.name}에 쓰기 (${md(p.from)}부터)`, 0, inIt); b("days", "날짜 골라 쓰기"); }
  fill($(".do", $("#big")), out.join(""));
}
/* ── one day ── */
function openDay(k) { shownDay = k; const B = $("#dayBox"); drawDay(); if (!B.open) { B.showModal(); B.append(SAY); B.scrollTop = 0; } }
function drawDay() {
  if (!shownDay) return; const k = shownDay, [y, m, n] = k.split("-").map(Number), d = new Date(y, m - 1, n, 12), own = dayScreens()[k], s = seasonOf(d), l = screensOf(s), f = own || l[0], ev = events(k), B = $("#dayBox"), top = B.scrollTop;
  if (!B.firstChild) B.append(document.createElement("div")); fill(B.firstChild, `<div class="top"><h2 id="dayName">${full3(d)}${ev.length ? `<p>${ev.join(", ")}</p>` : ""}</h2><button class="shut" aria-label="닫기"></button></div><div class="body"><div class="up">${pic(f)}<div><small>${own ? "이 날만 나오는 화면" : `${s.name} 화면`}</small><b>${info(f).name}${!own && l.length > 1 ? ` 외 ${l.length - 1}개` : ""}</b>${own && ready ? `<br><button data-free="${k}">원래 화면으로 되돌리기</button>` : ""}</div></div>${ready ? `<h3>이 날만 다른 화면 쓰기</h3><div class="grid">${order.filter(made).map(p => p.drafts.filter(q => !isAlways(q[0]) || p === order[0]).map(([q]) => card(q, q === own, "", "day")).join("")).join("")}</div>` : ""}</div>`); $(".shut", B).onclick = () => B.close(); B.scrollTop = top;
}
/* ── one part of the day ── */
function openPart(p, i) { shownPart = [p, i]; const B = $("#dayBox"); drawPart(); if (!B.open) { B.showModal(); B.append(SAY); B.scrollTop = 0; } }
function drawPart() {
  const [p, i] = shownPart, l = partsOf(p), B = $("#dayBox"), top = B.scrollTop; if (!l) { B.close(); return; } const q = l[i], times = []; for (let m = i ? l[i - 1].from + 10 : 0; i && m <= q.to - 10; m += 10) times.push(m); if (i && !times.includes(q.from)) times.push(q.from);
  if (!B.firstChild) B.append(document.createElement("div")); fill(B.firstChild, `<div class="top"><h2 id="dayName">${q.name} 화면<p>${p.name}, ${span(q)}</p></h2><button class="shut" aria-label="닫기"></button></div><div class="body"><div class="up">${pic(q.page)}<div><b>${info(q.page).name}</b></div></div>${i ? `<label class="from">바뀌는 시각<select data-from>${times.sort((a, b) => a - b).map(m => `<option value="${m}"${m === q.from ? " selected" : ""}>${clock(m)}</option>`).join("")}</select></label>` : ""}<h3>${q.name}에 쓸 화면</h3><div class="grid">${p.drafts.map(([f]) => card(f, f === q.page, "", "day")).join("")}</div></div>`); $(".shut", B).onclick = () => B.close(); B.scrollTop = top;
}
const setPart = (p, i, f) => { const l = partsOf(p); if (l[i].page === f) { say(`이미 ${l[i].name}에 나오는 화면입니다`); return; } change(() => setParts(p, l.map((q, n) => n === i ? f : q.page), l.slice(1).map(q => q.from)), `${l[i].name} 화면을 바꿨습니다`); };
addEventListener("change", e => { if (!("from" in e.target.dataset) || !shownPart) return; const [p, i] = shownPart, l = partsOf(p), m = +e.target.value; change(() => setParts(p, l.map(q => q.page), l.slice(1).map((q, n) => n === i - 1 ? m : q.from)), `${l[i].name} 화면은 ${clock(m)}에 시작합니다`); });
const setDay = (k, f) => { const [y, m, n] = k.split("-").map(Number), was = dayScreens()[k] === f; change(() => setDayScreen(k, was || !f ? "" : f), `${m}월 ${n}일${was || !f ? "은 원래 화면으로 되돌렸습니다" : "에 쓰기로 했습니다"}`); };

function draw() { drawWall(); drawAhead(); drawScreens(); drawCalendar(); drawBig(); if ($("#dayBox").open) shownPart ? drawPart() : drawDay(); document.body.classList.toggle("view", !ready); }
const show = to => { tab = to; for (const b of $("#tabs").children) b.setAttribute("aria-selected", b.dataset.tab === to); $("#screens").hidden = to !== "screens"; $("#calendar").hidden = to !== "calendar"; };

/* ── touch ── */
const inSeason = b => { const s = b.closest("[data-season]"); return s && PLAN.find(p => p.id === s.dataset.season); };
addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || b.disabled) { if (e.target.tagName === "DIALOG") { const r = e.target.getBoundingClientRect(); if (e.clientY < r.top || e.clientX < r.left || e.clientX > r.right || e.clientY > r.bottom) e.target.close(); } return; } const d = b.dataset, f = shownBig && shownBig.page;
  if (d.tab) { if (d.tab !== "calendar") picking = ""; show(d.tab); drawCalendar(); const y = $("main").offsetTop; if (scrollY > y) scrollTo(0, y); }
  else if (d.tick) use(d.tick, inSeason(b));
  else if (d.all) { opened[d.all] = 1; drawScreens(); }
  else if (d.open && b.closest("#dayBox")) { if (shownPart) setPart(...shownPart, d.open); else setDay(shownDay, d.open); }
  else if (d.part) { if (ready) openPart(inSeason(b), +d.part); else say("전용 링크로 열어야 TV를 바꿀 수 있습니다"); }
  else if (d.into) setPart(shownBig.season, +d.into, f);
  else if (d.open) { look = 0; openBig(d.open, inSeason(b)); }
  else if (d.how) { const p = inSeason(b), l = screensOf(p), k = dayKeyOf(now()), free = () => p !== seasonOf(now()) || setDayScreen(k, "");      /* also what the remote control picked for today and this telephone has not heard of */
    if (d.how === "hours") { if (partsOf(p)) return; if (l.length > 1) before[p.id] = l; turns[p.id] = 0; change(() => startParts(p) && free(), "시간대별로 바꾸기로 했습니다"); } else if (d.how === "many") { turns[p.id] = 1; if (partsOf(p)) change(() => choose(p, before[p.id] || l) && free(), "돌려 쓰기로 했습니다"); else draw(); } else { turns[p.id] = 0; if (l.length > 1 || partsOf(p)) { const one = l.includes(up) ? up : l[0]; change(() => choose(p, one) && free(), `${info(one).name}만 쓰기로 했습니다`); } else draw(); } }
  else if (d.pace) { if (+d.pace !== roundOf()) change(() => setRound(+d.pace), `${PACES[d.pace]}마다 바꾸기로 했습니다`); }
  else if (d.day) { if (picking) setDay(d.day, picking); else openDay(d.day); }
  else if ("free" in d) setDay(d.free, "");
  else if ("give" in d) setDay(dayKeyOf(now()), "");
  else if ("done" in d) { picking = ""; drawCalendar(); }
  else if (d.do === "use") change(() => { const here = shownBig.season === seasonOf(now()), k = dayKeyOf(now()); turns[shownBig.season.id] = 0; return choose(shownBig.season, f) && (!here || !dayScreens()[k] || setDayScreen(k, "")); }, shownBig.season === seasonOf(now()) ? "보냈습니다" : `${shownBig.season.name}에 쓰기로 했습니다`);
  else if (d.do === "only") change(() => { turns[shownBig.season.id] = 0; return showNow(f, now()); }, "보냈습니다");
  else if (d.do === "today") change(() => setDayScreen(dayKeyOf(now()), f), "오늘 하루 쓰기로 했습니다");
  else if (d.do === "turn") { const p = shownBig.season, was = screensOf(p).includes(f); change(() => { takeTurns(p, f); return screensOf(p).includes(f) !== was; }, was ? "돌려 쓰기에서 뺐습니다" : "돌려 쓰기에 넣었습니다"); }
  else if (d.do === "days") { picking = f; $("#big").close(); show("calendar"); drawCalendar(); scrollTo({ top: $("main").offsetTop, behavior: "smooth" }); }
  else if (b.parentNode === $("#month")) { month = Math.max(0, Math.min(11, month + (b.classList.contains("back") ? -1 : 1))); drawCalendar(); }
});
$("#big").addEventListener("close", () => { rest($("#big .live")); document.body.append(SAY); shownBig = null; drawWall(); }); $("#dayBox").addEventListener("close", () => { document.body.append(SAY); shownDay = ""; shownPart = null; });

/* ── start: the page is there at once, the letter and the note come after it ── */
show(tab); draw();
(async () => {
  const key = await LINK.open(); ready = !!key; draw(); if (key === "new") say("이 기기가 TV와 연결되었습니다"); const read = async () => { try { const news = await LINK.hear(), t = await LINK.ask(); if (t) television = t; if (news || t) { if (!$("#dayBox").open) draw(); else drawWall(); } return true; } catch (e) { return false; } };
  if (await read() && ready && LINK.unsent()) send("보냈습니다"); draw(); setInterval(() => { if (!document.hidden && !running) read(); }, 20000); document.addEventListener("visibilitychange", () => { if (!document.hidden && !running) read(); });
})();
