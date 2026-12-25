/* 한 해의 화면. from–to: 월-일. page: 그 기간에 저절로 뜨는 화면(정해지기 전에는 비워 둔다). drafts: 리모컨으로 고를 수 있는 화면 [화면, 이름, 제목, 짧은 설명] */
const PLAN = [
  { id: "newyear", name: "새해", from: "12-26", to: "01-15", style: "한지와 먹", tint: ["#160f1f", "#e8662c", "#ffd58a"], page: "themes/newyear/2.html",
    drafts: [["themes/newyear/2.html", "", "한지와 먹", "먹으로 그린 산과 물 위로\n교표가 해처럼 떠오릅니다"], ["themes/newyear/zodiac.html", "", "세화 토끼의 새해", "책에서 나온 띠 동물이 모여\n2027년 양이 태어납니다"], ["themes/newyear/pixel.html", "", "열두 달 산책", "토끼와 양이 띠 동물들과\n2027년 열두 달을 걷습니다"], ["themes/newyear/table.html", "", "세화 식당", "토끼가 떡국을 떠 주면\n띠 동물들이 한 살씩 먹습니다"], ["themes/newyear/dot.html", "작품 1", "점", "수많은 점이 모여 숫양이 되고\n뿔이 교표를 감쌉니다"], ["themes/newyear/line.html", "작품 2", "선", "한 번에 그은 붉은 붓 자국이\n양의 몸이 됩니다"], ["themes/newyear/plane.html", "작품 3", "면", "잠든 붉은 양이 산이 되고\n양 떼가 그 등을 넘습니다"], ["themes/newyear/light.html", "작품 4", "빛", "매달린 색유리를 지난 빛이\n벽에 붉은 양을 그립니다"]] },
  { id: "winter", name: "한겨울", from: "01-16", to: "02-28", style: "달토끼, 털실 목도리, 얼음 연못, 연 날리기 가운데 고릅니다", tint: ["#e9edf2", "#9fb4c9", "#c23b3b"], page: "",
    drafts: [["themes/winter/knit.html", "시안 1", "털실 목도리", "토끼가 하루에 한 줄씩\n그날 기온의 색으로 목도리를 뜹니다"], ["themes/winter/ice.html", "시안 2", "얼음 연못", "언 연못에서 스케이트를 타고\n얼음에는 교표가 새겨져 있습니다"], ["themes/winter/kite.html", "시안 3", "연 날리는 언덕", "교표를 단 방패연이 오르고\n그날 바람대로 연이 납니다"], ["themes/winter/moon.html", "시안 4", "달토끼", "세화 토끼가 달에 앉아 책을 읽고\n달은 그날의 실제 모양으로 뜹니다"]] },
  { id: "blossom", name: "벚꽃", from: "03-01", to: "04-30", style: "화분 친구들. 창가의 새싹이 날마다 자라 꽃을 피웁니다", tint: ["#fbe9ec", "#f3a6b8", "#6f8f6a"], page: "" },
  { id: "green", name: "신록, 감사의 달", from: "05-01", to: "05-31", style: "교무실 친구들. 분필과 메모지가 스승의 날에 카네이션을 답니다", tint: ["#f4f1e4", "#7fae5c", "#e4573d"], page: "" },
  { id: "rain", name: "장마", from: "06-01", to: "07-10", style: "날씨 친구들. 오늘 날씨의 친구가 창밖에 찾아옵니다", tint: ["#33424f", "#7f9bab", "#d8e4e8"], page: "" },
  { id: "sea", name: "한여름 바다", from: "07-11", to: "08-31", style: "종이접기 친구들. 종이배가 물결을 따라 떠다닙니다", tint: ["#d9f2ee", "#7cc9c7", "#1c7f92"], page: "" },
  { id: "moon", name: "한가위 달", from: "09-01", to: "09-30", style: "달토끼와 우주 친구들. 달이 음력 날짜대로 차오릅니다", tint: ["#efe6d2", "#d9b24c", "#38343a"], page: "" },
  { id: "hangul", name: "한글날, 단풍", from: "10-01", to: "10-31", style: "글자 친구들. 자음과 모음이 모여 낱말이 됩니다", tint: ["#f6efe2", "#c8452b", "#e2a02f"], page: "" },
  { id: "lights", name: "늦가을, 첫눈", from: "11-01", to: "11-30", style: "붕어빵 가게의 불빛. 첫눈 오는 날에는 정말 눈이 옵니다", tint: ["#11151f", "#f0b45a", "#8b93a8"], page: "" },
  { id: "christmas", name: "크리스마스", from: "12-01", to: "12-25", style: "기호로 그린 트리", tint: ["#0b0f17", "#2f8f4e", "#a9d0ff"], page: "themes/christmas/index.html", drafts: [["themes/christmas/index.html", "지금 화면", "기호로 그린 트리"]] },
];
const themeOf = (d = new Date()) => { const k = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); return PLAN.find(p => p.from <= p.to ? k >= p.from && k <= p.to : k >= p.from || k <= p.to); };
/* the screen of a season: the one chosen with the remote control, else `page`. The choice is kept in that browser alone; it ends when the plan gets another `page` */
const screenOf = p => { try { const [page, was] = JSON.parse(localStorage.getItem("screen-" + p.id)) || []; if (was === p.page && p.drafts.some(d => d[0] === page)) return page; } catch (e) {} return p.page; };
const choose = (p, page) => { try { localStorage.setItem("screen-" + p.id, JSON.stringify([page, p.page])); } catch (e) {} return screenOf(p) === page; };
/* the screen of the day. Where a season has none yet, the one before it stays */
const pageOf = d => { let i = PLAN.indexOf(themeOf(d)); for (let n = PLAN.length; n--; i = (i || PLAN.length) - 1) { const s = screenOf(PLAN[i]); if (s) return s; } };
