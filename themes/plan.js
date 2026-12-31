/* 한 해의 화면. from–to: 월-일. page: 그 기간에 저절로 뜨는 화면(정해지기 전에는 비워 둔다). drafts: 리모컨으로 고를 수 있는 화면 [화면, 이름, 제목, 짧은 설명]. hours: 시간대별로 쓰기 시작할 때 아침, 점심, 오후, 퇴근에 넣어 두는 화면 */
const PLAN = [
  { id: "newyear", name: "새해", from: "12-26", to: "01-15", style: "한지와 먹", tint: ["#160f1f", "#e8662c", "#ffd58a"], page: "themes/newyear/2.html", hours: ["themes/newyear/2.html", "themes/newyear/table.html", "themes/newyear/pixel.html", "themes/newyear/zodiac.html"],
    drafts: [["themes/newyear/2.html", "", "한지와 먹", "먹으로 그린 산과 물 위로\n교표가 해처럼 떠오릅니다"], ["themes/newyear/zodiac.html", "", "세화 토끼의 새해", "책에서 나온 띠 동물이 모여\n2027년 양이 태어납니다"], ["themes/newyear/pixel.html", "", "열두 달 산책", "토끼와 양이 띠 동물들과\n2027년 열두 달을 걷습니다"], ["themes/newyear/table.html", "", "세화 식당", "토끼가 떡국을 떠 주면\n띠 동물들이 한 살씩 먹습니다"], ["themes/newyear/dot.html", "작품 1", "점", "수많은 점이 모여 숫양이 되고\n뿔이 교표를 감쌉니다"], ["themes/newyear/line.html", "작품 2", "선", "한 번에 그은 붉은 붓 자국이\n양의 몸이 됩니다"], ["themes/newyear/plane.html", "작품 3", "면", "잠든 붉은 양이 산이 되고\n양 떼가 그 등을 넘습니다"], ["themes/newyear/light.html", "작품 4", "빛", "매달린 색유리를 지난 빛이\n벽에 붉은 양을 그립니다"]] },
  { id: "winter", name: "한겨울", from: "01-16", to: "02-28", style: "달토끼. 세화 토끼가 그날의 달에 앉아 책을 읽습니다", tint: ["#141b46", "#2d3b7c", "#ffd36a"], page: "themes/winter/moon.html", hours: ["themes/winter/kite.html", "themes/winter/ice.html", "themes/sky/index.html", "themes/winter/moon.html"],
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
/* 일 년 내내 쓰는 화면. 화면이 있는 모든 계절의 목록 끝에 들어가서, 어느 계절에나 고르거나 섞어 돌릴 수 있다 */
const ALWAYS = [["themes/sky/index.html", "하늘과 자연", "오늘의 하늘", "지금 서울의 해와 달, 별이\n학교 남쪽 하늘에 그대로 뜹니다"],
  ["themes/dial/index.html", "시계와 달력", "해시계", "조선의 앙부일구에 지금 서울의\n해그림자가 실제 시각대로 집니다"],
  ["themes/nacre/index.html", "손으로 만든 것", "자개", "옻칠 위의 자개가 빛에 따라 반짝이고\n학이 날며 철마다 꽃이 바뀝니다"],
  ["themes/pond/index.html", "하늘과 자연", "잉어 연못", "조약돌로 놓은 교표 위로 잉어가 노닐고\n꽃잎, 연꽃, 단풍, 살얼음이 옵니다"],
  ["themes/paper/index.html", "손으로 만든 것", "종이 학교", "종이로 접은 학교에 해가 지나가며\n그림자와 나무 빛깔이 달라집니다"],
  ["themes/board/index.html", "손으로 만든 것", "오늘의 칠판", "30분마다 다른 과목의 그림이 분필로\n그려집니다, 하루에 모든 과목이 돕니다"],
  ["themes/train/index.html", "하늘과 자연", "창밖 열차", "기차 창밖으로 계절이 지나가고\n승차권에 다음 학사일정이 적힙니다"],
  ["themes/sand/index.html", "손으로 만든 것", "모래와 구슬", "구슬이 모래 위에 함수의 무늬를\n천천히 그리고, 밤에는 등불이 됩니다"],
  ["themes/wind/index.html", "하늘과 자연", "지금 부는 바람", "한반도 위로 지금 실제로 부는 바람이\n흐르고, 밤에는 도시 불빛이 켜집니다"],
  ["themes/drops/index.html", "시계와 달력", "물방울 달력", "한 달이 물방울로 맺히고 지난날은\n마릅니다, 긴 일정은 긴 물방울입니다"],
  ["themes/flaps/index.html", "시계와 달력", "넘어가는 안내판", "옛 기차역 안내판이 시간과 일정을\n넘기고, 사이사이 그림도 그립니다"],
  ["themes/stitch/index.html", "손으로 만든 것", "오늘의 자수", "그달의 꽃을 하루 동안\n한 땀 한 땀 수놓습니다"],
  ["themes/fog/index.html", "하늘과 자연", "김 서린 창", "김 서린 유리에 손가락으로 쓴 시간,\n그 사이로 거리가 또렷합니다"],
  ["themes/orrery/index.html", "하늘과 자연", "오늘의 태양계", "행성들이 오늘 서 있는 자리를\n황동 기계가 가리킵니다"],
  ["themes/poster/index.html", "시계와 달력", "오늘의 포스터", "날짜, 해, 달, 절기를 두 가지 잉크로\n그날그날 새로 찍습니다"],
  ["themes/mobile/index.html", "시계와 달력", "일정 모빌", "다가오는 학사일정이 색판이 되어\n벽 앞에서 천천히 돕니다"],
  ["themes/plaid/index.html", "손으로 만든 것", "오늘의 체크", "낮과 밤의 길이, 요일, 날씨로\n날마다 다르게 짜는 체크무늬"],
  ["themes/shelf/index.html", "손으로 만든 것", "책가도", "책과 달항아리가 놓인 서가\n볕이 옮겨 가고 저녁엔 초를 켭니다"],
  ["themes/patch/index.html", "시계와 달력", "조각보 달력", "햇빛이 비쳐 드는 모시 조각보\n하루에 한 조각씩 물이 듭니다"],
  ["themes/reed/index.html", "하늘과 자연", "유리창 너머 꽃", "골진 유리창 너머의 꽃 정물\n철마다 꽃과 화병이 바뀝니다"],
  ["themes/jelly/index.html", "하늘과 자연", "해파리 수조", "일주일처럼 일곱 마리\n오늘의 해파리가 가장 크고 밝습니다"],
  ["themes/ridge/index.html", "하늘과 자연", "첩첩산중", "안개 낀 산 너머 산\n해 뜰 때부터 마을 불빛까지"],
  ["themes/earth/index.html", "하늘과 자연", "지금의 지구", "지금 이 순간의 낮과 밤\n해가 뜨고 지는 도시까지"],
  ["themes/week/index.html", "시계와 달력", "요일의 물질", "달, 불, 물, 나무, 금, 흙, 해\n요일마다 다른 것으로 빚은 글자"],
  ["themes/tree/index.html", "하늘과 자연", "오늘의 나무", "벚나무 한 그루의 한 해\n눈꽃, 벚꽃, 녹음, 단풍이 날짜대로"],
  ["themes/record/index.html", "시계와 달력", "한 해의 음반", "하루가 홈 하나인 레코드판\n바늘이 오늘에 놓여 있습니다"],
  ["themes/marble/index.html", "시계와 달력", "구슬 시계", "1분마다 옥구슬 하나가 굴러 내려와\n시와 분을 셉니다"],
  ["themes/glass/index.html", "하늘과 자연", "오늘의 온도", "지금 기온이 맑은 유리 숫자로\n바탕의 빛깔도 기온을 따릅니다"],
  ["themes/pane/index.html", "손으로 만든 것", "빛의 창", "색유리 창 뒤로 실제 해와 달이 지나고\n유리 나무는 계절마다 새로 잘립니다"],
  ["themes/river/index.html", "하늘과 자연", "픽셀 한강", "반포대교와 남산을 점으로 그린 한강\n4–10월에는 정각마다 분수가 켜집니다"],
  ["themes/loop/index.html", "시계와 달력", "절기 순환선", "24절기를 역으로 삼은 순환 노선도\n오늘의 자리와 다음 역을 알려 줍니다"],
  ["themes/balloon/index.html", "시계와 달력", "열기구 일정", "다가오는 일정마다 열기구가 하나\n가까울수록 크게, 밤에는 등불처럼"],
  ["themes/tube/index.html", "시계와 달력", "닉시관 시계", "1960년대 네온 유리관 여섯 개\n시, 분, 초의 숫자가 타오릅니다"],
  ["themes/tone/index.html", "시계와 달력", "시간의 음정", "시각마다 다른 음정을 진자가 그립니다\n7시는 완전5도, 두 음의 비 2 대 3"],
  ["themes/hanok/index.html", "하늘과 자연", "대청마루", "한옥 문 너머로 보이는 마당\n계절과 날씨, 해와 달이 지금 그대로"],
  ["themes/stamp/index.html", "시계와 달력", "오늘의 우표", "해, 달, 기온, 절기, 학교 일정이 우표 다섯 장\n계절마다 네 가지 잉크로 다시 찍습니다"],
  ["themes/prism/index.html", "손으로 만든 것", "창가의 선캐처", "크리스털이 천천히 돌 때마다\n벽 위로 작은 무지개가 지나갑니다"],
  ["themes/globe/index.html", "손으로 만든 것", "사계절 스노볼", "유리구슬 네 개에 담긴 봄, 여름, 가을, 겨울\n지금 계절이 흩날리고 정각에는 모두 흔들립니다"],
  ["themes/chart/index.html", "하늘과 자연", "천상열차분야지도", "1395년 돌에 새긴 별 지도 위에\n지금 서울 하늘이 밝게 떠오릅니다"],
  ["themes/crane/index.html", "손으로 만든 것", "종이학 365", "하루에 한 마리씩 색이 드는 종이학\n오늘의 학은 금빛으로 날갯짓을 합니다"],
  ["themes/peaks/index.html", "손으로 만든 것", "일월오봉도", "조선 궁중의 그림에 폭포와 물결이 흐르고\n달에는 오늘의 모양이 담깁니다"],
  ["themes/news/index.html", "시계와 달력", "오늘의 신문", "날씨와 절기, 일정으로 1면이 저절로 짜이고\n망점 사진 속 서울 하늘이 움직입니다"],
  ["themes/word/index.html", "손으로 만든 것", "오늘의 순우리말", "날씨와 계절에 맞는 우리말 한 낱말이\n글자 속 풍경으로 살아 움직입니다"],
  ["themes/strata/index.html", "시계와 달력", "지구의 1년", "지구 46억 년을 올 한 해에 펼친 지층 달력\n오늘이 몇 년 전에 해당하는지 알려 줍니다"],
  ["themes/brush/index.html", "하늘과 자연", "움직이는 유화", "붓 자국이 바람과 물결을 따라 끊임없이\n덧칠되는 풍경, 시간과 계절을 따릅니다"],
  ["themes/gem/index.html", "손으로 만든 것", "이달의 탄생석", "실제 굴절률로 빛을 꺾어 그린 보석\n달마다 다른 광물의 성질을 함께 보여 줍니다"],
  ["themes/jar/index.html", "손으로 만든 것", "달항아리", "백자 달항아리에 그달의 꽃가지를 꽂습니다\n밤에는 항아리가 오늘 달 모양으로 빛납니다"],
  ["themes/atom/index.html", "시계와 달력", "오늘의 원소", "주기율표를 따라 날마다 한 원소씩\n양성자와 전자를 실제 개수대로 그립니다"],
  ["themes/sea/index.html", "하늘과 자연", "등대가 있는 바다", "해와 달이 물결에 길을 내는 바다\n어두워지면 등대가 10초에 한 바퀴 돕니다"],
  ["themes/flock/index.html", "시계와 달력", "군무 시계", "새 떼 6천 마리가 모여 시각을 만들고\n1분마다 흩어져 춤추다 다시 모입니다"],
  ["themes/chrome/index.html", "시계와 달력", "액체 금속 시계", "녹아 흐르는 금속이 시각을 만듭니다\n1분마다 숫자가 녹아 다음 숫자가 됩니다"],
  ["themes/town/index.html", "하늘과 자연", "작은 동네", "기차가 도는 둥근 판 위의 작은 마을\n불빛, 꽃, 단풍, 눈이 때에 맞춰 바뀝니다"],
  ["themes/shore/index.html", "시계와 달력", "모래사장 시계", "모래에 손가락으로 쓴 시각입니다\n1분마다 파도가 지우고 새로 남깁니다"],
  ["themes/window/index.html", "시계와 달력", "불 켜진 창", "창문 불빛이 모여 시각이 되는 거리\n낮에는 하얀 블라인드가 대신합니다"],
  ["themes/number/index.html", "시계와 달력", "오늘의 수", "올해 몇 번째 날인지 구슬로 놓습니다\n약수대로 묶였다가 1분마다 다시 묶입니다"],
  ["themes/hangul/index.html", "시계와 달력", "한글 시계", "벽에 새긴 마흔두 글자 가운데 필요한 글자만 열려\n지금 시각을 한 문장으로 말합니다"],
  ["themes/note/index.html", "시계와 달력", "1,440분권", "날마다 한 장씩 받는 하루라는 지폐\n오늘 남은 시간이 1분마다 줄어듭니다"],
  ["themes/moons/index.html", "하늘과 자연", "이달의 달", "가운데는 오늘 밤, 양옆은 앞뒤 보름 동안의 달\n삭, 상현, 보름, 하현도 함께 적습니다"],
  ["themes/puzzle/index.html", "시계와 달력", "날짜 퍼즐", "나무 조각 열 개로 오늘만 남기고 덮습니다\n5분마다 조각을 들어 다르게 맞춥니다"],
  ["themes/galaxy/index.html", "하늘과 자연", "우리 은하", "태양계가 도는 은하를 바깥에서 봅니다\n오늘 하루 달려온 거리가 1초마다 늘어납니다"],
  ["themes/flake/index.html", "하늘과 자연", "한 시간의 눈송이", "정각에 작은 육각 판으로 태어나 한 시간 동안 자랍니다\n양옆에는 오늘 자란 눈송이를 모아 둡니다"],
  ["themes/marbling/index.html", "손으로 만든 것", "물 위의 마블링", "1분에 한 방울씩 물감이 떨어져 번집니다\n빗질과 소용돌이를 거쳐 한 시간에 한 판을 채웁니다"],
  ["themes/gears/index.html", "시계와 달력", "시계 속", "톱니 수의 비율이 진짜와 같은 시계의 속입니다\n1초마다 톱니가 반 칸씩 넘어갑니다"],
  ["themes/lattice/index.html", "손으로 만든 것", "창호에 비친 그림자", "요일마다 다른 전통 문살에 철마다 다른 가지가 비칩니다\n빛은 해를 따라, 그림자는 지금 바람에 움직입니다"],
  ["themes/cyan/index.html", "손으로 만든 것", "햇빛으로 찍은 식물", "이달의 식물을 올려 두고 햇빛으로 찍은 청사진입니다\n오늘 햇빛을 받은 만큼 종이가 파래집니다"],
  ["themes/star/index.html", "하늘과 자연", "요일의 별빛", "뜨거운 별부터 차가운 별까지 요일마다 하나씩\n별빛을 펼치면 검은 줄로 원소가 보입니다"],
  ["themes/thin/index.html", "하늘과 자연", "편광으로 본 암석", "요일마다 다른 암석을 아주 얇게 갈아 본 모습입니다\n편광판이 돌면 알갱이마다 밝아졌다 어두워집니다"],
  ["themes/soap/index.html", "하늘과 자연", "비눗방울", "한 시간에 한 방울, 막이 얇아지며 빛깔이 바뀝니다\n색은 막의 두께에서 빛이 간섭하는 대로 계산합니다"],
  ["themes/suns/index.html", "하늘과 자연", "해가 그리는 8자", "매일 같은 시각의 해를 한 해 동안 이으면 8자가 됩니다\n오늘 해가 지나는 길과 지금 자리를 함께 봅니다"],
  ["themes/tea/index.html", "손으로 만든 것", "창가의 찻잔", "창으로 드는 볕이 아침부터 저녁까지 옮겨 갑니다\n흐린 날엔 옅고, 밤에는 등이 켜집니다"],
  ["themes/swing/index.html", "시계와 달력", "푸코 진자", "흔들리는 면이 한 시간에 약 9.2°씩 돌아 시각을 가리킵니다\n지구가 돈다는 것을 보여 주는 진자입니다"],
  ["themes/kaleido/index.html", "손으로 만든 것", "만화경", "거울 세 장이 되비추는 유리 조각이 천천히 돕니다\n무늬는 한 시간마다, 빛깔은 계절마다 바뀝니다"],
  ["themes/climb/index.html", "시계와 달력", "한 해의 등산로", "하루에 1m씩, 12월 31일에 해발 365m 정상에 닿습니다\n오늘 어디까지 올랐는지 등고선 지도로 봅니다"],
  ["themes/thread/index.html", "손으로 만든 것", "구구단 실 그림", "못의 번호에 몇을 곱하느냐에 따라 무늬가 달라집니다\n가운데는 지금 시각을 곱해 하루 내내 바뀝니다"],
  ["themes/nest/index.html", "귀여운 친구들", "창가의 하얀 새", "교표 모양 둥근 창에 하얀 새가 앉아\n책장을 넘기며 하루를 알려 줍니다"],
  ["themes/bunny/index.html", "귀여운 친구들", "토끼의 책상", "교복 입은 토끼가 책상 위에서 지내고\n시간, 일정, 급식은 벽의 종이에 있습니다"],
  ["themes/ducks/index.html", "귀여운 친구들", "졸졸졸, 오리 선생님", "안경 쓴 오리 선생님을 아기 오리 다섯이\n줄지어 따라가다 멈춰 수를 셉니다"]], isAlways = f => ALWAYS.some(d => d[0] === f);
/* 일 년 내내 쓰는 화면의 갈래: 목록에서 이 차례로 묶인다 */
const KINDS = ["귀여운 친구들", "하늘과 자연", "시계와 달력", "손으로 만든 것"]; ALWAYS.sort((a, b) => KINDS.indexOf(a[1]) - KINDS.indexOf(b[1]));
for (const p of PLAN) if (p.drafts) p.drafts = p.drafts.concat(ALWAYS);
const themeOf = (d = new Date()) => { const k = String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); return PLAN.find(p => p.from <= p.to ? k >= p.from && k <= p.to : k >= p.from || k <= p.to); };
/* ── what was chosen, and what follows from it ── */
const { isScreen, dayKeyOf, screensOf, ROUNDS, PACES, roundOf, setRound, screenOf, choose, takeTurns, partsOf, partAt, setParts, startParts, dayScreens, setDayScreen, seasonOf, pageOf, showNow, WORDS } = (() => {
  /* what this browser remembers */
  const stored = (k, or) => { try { const v = JSON.parse(localStorage.getItem(k)); return v === null ? or : v; } catch (e) { return or; } }, store = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  /* everything that was chosen, with the remote control or on a telephone (themes/link.js): thing → [what, when]. Of two words on the same thing the later one counts, so they can come from several places in any order.
     "winter": [[screens], the plan's page at that time], or with the hours of the day [[four screens], that page, [three times, in minutes]]    "round": minutes    "2027-02-21": the screen of that day, "" if it was given back */
  const isScreen = f => PLAN.some(p => (p.drafts || []).some(d => d[0] === f)), isDay = k => /^\d{4}-\d\d-\d\d$/.test(k), dayKeyOf = d => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const sound = (k, v) => Array.isArray(v) && v[1] > 0 && v[1] < Date.now() + 864e5 && (isDay(k) ? v[0] === "" || isScreen(v[0]) : k === "round" ? v[0] > 0 : PLAN.some(p => p.id === k) && Array.isArray(v[0]) && typeof v[0][1] === "string" && [].concat(v[0][0]).every(f => typeof f === "string"));
  const mine = () => { const v = stored("said", null), all = {}; if (v && typeof v === "object") { for (const k in v) if (sound(k, v[k])) all[k] = v[k]; return all; }
    for (const p of PLAN) all[p.id] = [stored("screen-" + p.id, 0), 1]; all.round = [stored("round", 0), 1]; const days = stored("days", 0); for (const k in days || {}) all[k] = [days[k], 1]; for (const k in all) if (!sound(k, all[k])) delete all[k]; return all; };      // as it was kept before
  const merged = (a, b) => { const all = Object.assign({}, a); for (const k in b || {}) if (sound(k, b[k]) && !(all[k] && all[k][1] >= b[k][1])) all[k] = b[k]; return all; };
  let theirs = {};                                              // what the television has told (preview/index.html): shown there, but not passed on as one's own
  const said = () => merged(mine(), theirs);
  const keep = all => { const old = dayKeyOf(new Date(Date.now() - 1728e5)), out = {}; for (const k in all) if (!isDay(k) || k > old) out[k] = all[k]; return store("said", out); };
  const say = (k, v) => { const was = said()[k], all = mine(); all[k] = [v, Math.max(Date.now(), was ? was[1] + 1 : 0)]; return keep(all); };
  /* the screens of a season: those chosen, else `page`. Several take turns. A choice ends when the plan gets another `page` */
  const screensOf = p => { const [pages, was] = (said()[p.id] || [[]])[0], list = [].concat(pages || []).filter(f => (p.drafts || []).some(d => d[0] === f)); return was === p.page && list.length ? list.filter((f, i) => list.indexOf(f) === i) : p.page ? [p.page] : []; };
  /* how long each of several stays, in minutes */
  const ROUNDS = [10, 30, 60, 1440], PACES = { 10: "10분", 30: "30분", 60: "1시간", 1440: "하루" }, roundOf = () => { const n = +(said().round || [10])[0]; return ROUNDS.includes(n) ? n : 10; }, setRound = n => say("round", n);
  /* by the hours: four parts of the day with a screen each. The first lasts from the morning on, the others have a time to begin. An older page that knows nothing of this takes the four in turns */
  const PARTS = ["아침", "점심", "오후", "퇴근"], BEGIN = [690, 810, 960], timely = t => Array.isArray(t) && t.length === 3 && t.every((m, i) => m % 1 === 0 && m > (i ? t[i - 1] : 0) && m < 1440);
  const partsOf = p => { const [pages, was, from] = (said()[p.id] || [[]])[0]; return was === p.page && timely(from) && Array.isArray(pages) && pages.length === 4 ? pages.map((f, i) => ({ name: PARTS[i], page: p.drafts.some(d => d[0] === f) ? f : p.page, from: i ? from[i - 1] : 0, to: i < 3 ? from[i] : 1440 })) : null; };
  const partAt = (p, d = new Date()) => { const l = partsOf(p), m = d.getHours() * 60 + d.getMinutes(); return l ? l.findIndex(q => m < q.to) : -1; }, setParts = (p, pages, from) => say(p.id, [pages, p.page, from]);
  const startParts = p => { const other = PLAN.map(partsOf).find(l => l); return setParts(p, PARTS.map((n, i) => (p.hours || [])[i] || p.drafts[i % p.drafts.length][0]), other ? other.slice(1).map(q => q.from) : BEGIN); };      // with the times that another season has already
  const screenOf = (p, d = new Date()) => { const h = partsOf(p); if (h) return h[partAt(p, d)].page; const l = screensOf(p); return l.length ? l[Math.floor((d.getTime() - d.getTimezoneOffset() * 6e4) / (roundOf() * 6e4)) % l.length] : p.page; };
  const choose = (p, page) => say(p.id, [[].concat(page), p.page]);
  /* into the round of a season, or out of it: the screens that take turns after that */
  const takeTurns = (p, page) => { const l = screensOf(p); choose(p, l.includes(page) ? l.filter(f => f !== page) : l.concat(page)); return screensOf(p); };
  /* a screen for one day ("2027-02-21"), whatever the season; without a page the day is given back */
  const dayScreens = () => { const all = said(), out = {}; for (const k in all) if (isDay(k) && all[k][0]) out[k] = all[k][0]; return out; };
  const setDayScreen = (k, page) => say(k, page || "");
  /* the season whose screens are up on a day: where one has none yet, the one before it stays */
  const seasonOf = d => { let i = PLAN.indexOf(themeOf(d)); for (let n = PLAN.length; n--; i = (i || PLAN.length) - 1) if (screensOf(PLAN[i]).length) return PLAN[i]; };
  /* the screen of the day: the one set for that very day, else the season's */
  const pageOf = d => { const p = seasonOf(d); return dayScreens()[dayKeyOf(d)] || p && screenOf(p, d); };
  /* this one, now: for the rest of the season if it belongs to it, else for today. The hours of the day stay as they were laid down: beside them it is for today as well */
  const showNow = (page, d = new Date()) => { const p = seasonOf(d), k = dayKeyOf(d); if (p && partsOf(p) && screenOf(p, d) === page) return !dayScreens()[k] || setDayScreen(k, ""); if (!p || partsOf(p) || !p.drafts.some(q => q[0] === page)) return setDayScreen(k, page); return choose(p, page) && (!dayScreens()[k] || setDayScreen(k, "")); };
  return { isScreen, dayKeyOf, screensOf, ROUNDS, PACES, roundOf, setRound, screenOf, choose, takeTurns, partsOf, partAt, setParts, startParts, dayScreens, setDayScreen, seasonOf, pageOf, showNow, WORDS: { mine, merged, keep, told: all => theirs = merged({}, all) } };
})();
