# builds ../themes/christmas/index.html (the Christmas screen of the TV) from ../wallpaper/index.html (the PC wallpaper, never changed) and the parts in this folder
# run: python3 tv/build.py && node --check tv/out/chk.js
import os,re
os.chdir(os.path.dirname(os.path.abspath(__file__)))
s=open('../wallpaper/index.html').read(); han=open('hanja.txt').read()
em=(open('emblem.js').read()+'\n'+open('wake.js').read()+open('clock.js').read()+open('blit.js').read()+open('gl.js').read()+open('lean.js').read()).replace('/*HANJA*/',han)
def r(a,b,n=1):
    global s
    assert s.count(a)==n,(a[:90],s.count(a)); s=s.replace(a,b)
r('<title>christmas_tree.py</title>','<title>SEHWA</title>')
r('</style>','''  /* TV: the listing floats in the sky on the right */
  body.idle { cursor:none; }
  .tv #panel { top:6%; right:1.4%; bottom:auto; background:none; border:0; }
  .tv #bar { background:none; border-bottom-color:rgba(60,78,108,.45); }
  .tv #tab { background:none; border-right:0; }
  #day, #month { position:absolute; display:none; font-family:var(--mono); white-space:pre; pointer-events:none; color:#d3def4; }
  .tv #day, .tv #month { display:block; }
  #day { text-align:center; color:#eef3ff; }
  #month i { font-style:normal; color:#8fa0c4; }
  #month b { font-weight:600; }
  #month .gone { opacity:.55; }
  #month .red { color:#ff8f86; }
  #month i.red { color:#d9807c; }
  #month .today { font-weight:700; color:#ffd766; text-shadow:0 0 .7em rgba(255,200,90,.7); }
  .tv #view { -webkit-mask-image:linear-gradient(transparent,#000 13%,#000 86%,transparent); mask-image:linear-gradient(transparent,#000 13%,#000 86%,transparent); }
</style>''')
# listing: the emblem comes first
r('''def build():
    cloud = Cloud()
''','''def emblem():
    e = Cloud()
    e.add(ring(0.83, 0.89), WHITE)
    e.add(book(w=1.22, h=0.46), WHITE)
    e.add(disc(r=0.17, y=0.53), WHITE)
    e.add(strokes("se", "hwa"), WHITE)
    e.add(text("SEHWA"), SILVER)
    return e

def motion(p, t):
    #MOTION

def build():
    cloud = Cloud()
''')
r('''tree = build()
while True:
    show(tree.rotate(tau * clock() / 20), RAMP)''','''logo, tree = emblem(), build()
while True:
    show(tree.rotate(tau * clock() / 30), RAMP)
    show(logo.move(motion, clock()), RAMP)''')
r('let LOOP = window.wallpaperRegisterAudioListener ? 60 : 15, FADE = LOOP - .6;','let LOOP = 90, FADE = LOOP - .6;\nconst LEAD = 7;                            // the tree starts once the emblem has been typed')
r('let view = "auto", forest = false, duet = false;','let view = "tv", tv = true, forest = false, duet = false, quality = 1;')
r('''  [255, 204, 170],  // 17 skin
''','''  [255, 204, 170],  // 17 skin
  [92, 166, 255],   // 18 aurora, foot: blues, so that the sky stays quiet behind the emblem
  [70, 170, 235],   // 19 blue twinkle
  [176, 112, 255],  // 20 aurora, top: a breath of violet
  [72, 138, 246],   // 21 aurora, middle
''')
# layout
r('const vw = innerWidth, vh = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 3);','const vw = innerWidth, vh = innerHeight, dpr = Math.min(window.devicePixelRatio || 1, 3, 2160 / Math.max(1, Math.min(vh, vw * 9 / 16))) * quality;')
r('const fullW = reel ? Math.floor(Math.min(vw, vh * 9 / 16)) : vw, H = reel ? Math.min(vh, Math.round(fullW * 16 / 9)) : vh;','tv = view === "tv" && !reel; P = PLANS[plan - 1]; if (P.two && !face) P = { ...P, r: .33, ey: .43 };      // without the name the emblem takes its place\n  const fullW = reel ? Math.floor(Math.min(vw, vh * 9 / 16)) : tv ? Math.round(Math.min(vw, vh * 2.4)) : vw, H = reel ? Math.min(vh, Math.round(fullW * 16 / 9)) : tv ? Math.round(Math.min(vh, fullW * 9 / 15)) : vh;')
r('forest = duet || !reel &&','forest = duet || tv || !reel &&')
r('code = showCode && (!forest || duet);','code = showCode && (!forest || duet || tv);')
r('const panelW = wide ?','const panelW = tv ? Math.round(H * .54) : wide ?')
r('sceneH = wide || !code || duet ? H','sceneH = wide || !code || duet || tv ? H')
r('$("stage").classList.toggle("duet", duet);','$("stage").classList.toggle("duet", duet); $("stage").classList.toggle("tv", tv);')
r('atlas.width = cw * RAMP.length;','atlas.width = cw * SIGNS.length;')
r('for (let g = 1; g < RAMP.length; g++) {','for (let g = 1; g < SIGNS.length; g++) {')
r('a.fillText(RAMP[g], x + cw / 2','a.fillText(SIGNS[g], x + cw / 2')
r('if (forest) buildForest(); else placeSparkles();','if (forest) buildForest(); else placeSparkles();\n  if (tv) buildEmblem(fam);')
r('const hudSize = clamp(W / 44, 9, 14), codeSize = Math.min(panelW / 39, duet ? 23 : 17);','const hudSize = tv ? H / 80 : clamp(W / 44, 9, 14), codeSize = tv ? panelW / 38 : Math.min(panelW / 39, duet ? 23 : 17);')
r('panel.height = (wide ? H :','panel.top = tv ? P.top * 100 + "%" : ""; panel.height = (tv ? Math.round(H * P.tall) : wide ? H :')
r('vx = (canvas.width / 2 + X * p) / cw;','vx = (canvas.width * (tv ? P.tx : .5) + X * p) / cw;')
# world
r('vy = (canvas.height * .49 - (Y','vy = (canvas.height * (tv ? P.cy : .49) - (Y')
r('scale = Math.min(canvas.height * .79 / 4.3, canvas.width * .95 / 3.75);','scale = Math.min(canvas.height * .79 / 4.3, canvas.width * .95 / 3.75) * (tv ? P.s : 1);')
r('const fir = (x, hill, tall, mat, bright, lit) => {','const fir = (x, hill, tall, mat, bright, lit) => {\n    if (tv) bright *= .8;                   // the wood stays back, so the emblem and the tree come forward')
r('Math.min(W / 80, sceneH / 90)), fam','tv ? sceneH / 108 : Math.min(W / 80, sceneH / 90)), fam')
r('  drawStar(t, gone);','  if (!tv || P.star && !P.two) drawStar(t, gone);    // elsewhere the emblem is the star')
r('  if (t > STAR_BORN) {                       // a soft','  if (t > STAR_BORN && (!tv || P.star)) {    // a soft')
r('    # a star on top, presents underneath\n    cloud.add(star(points=5, y=4.07), GOLD, born=10.6)\n','    # presents underneath\n')
r('const flight = k => {','const flight = k => {\n  if (tv) { const s = clamp((k - .63) / .26); return .262 + (P.ey - .232) * Math.exp(-Math.pow((k - .5) / .16, 2)) - .05 * k + .026 * Math.sin(k * 8 + 2.6) + .3 * s * s * (3 - 2 * s); }      // past the moon, behind the emblem, down through the code')
r('const moon = () => ({ x: canvas.width * .785, y: canvas.height * .2, r: canvas.height * .098 });','const moon = () => tv ? { x: canvas.width * P.moon[0], y: canvas.height * P.moon[1], r: canvas.height * P.moon[2] } : ({ x: canvas.width * .785, y: canvas.height * .2, r: canvas.height * .098 });')
r('    : [[.035, .5]','    : tv ? [[.035, .5], [.135, .4], [.245, .46], [.325, .3], [.66, .27], [.735, .22], [.81, .24], [.885, .21], [.972, .36]]\n    : [[.035, .5]')
r('  placeSparkles();\n  covered =','  placeSparkles();\n  skyCell = Uint8Array.from(Z, z => z > 85 ? 1 : 0);\n  covered =')
r('  covered = Uint8Array.from(Z, z => z < 1e8 ? 1 : 0);','  covered = Uint8Array.from(Z, z => z < 1e8 ? 1 : 0);\n  if (tv) keepWood();')
r('    out.drawImage(atlas, g * cw, (m * LEVELS + l) * ch, cw, ch, c * cw, r * ch, cw, ch);','    out.drawImage(atlas, g * cw, (tv && overBackdrop && Z[i] > -2.6 ? twinkle(i, m, l) : m * LEVELS + l) * ch, cw, ch, c * cw, r * ch, cw, ch);')
r('  if (forest) ctx.drawImage(backdrop, 0, 0);','  if (forest) ctx.drawImage(backdrop, 0, 0);\n  if (tv) { nowT = clockNow; drawWood(ctx); }')
r('function drawScene(t) {','let clockNow = 0;\nfunction drawScene(t) {\n  clockNow = t;')
r('(i * 7 % 10) < 5 * sparkle)','(i * 7 % 10) < (tv ? 9 : 5) * sparkle)')
r('function drawSanta(t, lead, W, u, path, shift) {\n  const Zs = 8;','function drawSanta(t, lead, W, u, path, shift, Zs = 8) {')
r('  if (c < 0 || r < 0 || c >= cols || r >= rows) return;\n  const i = r * cols + c;\n  A[i] += w;','  if (c < 0 || r < 0 || c >= cols || r >= rows || gate && !gate(c, r)) return;\n  const i = r * cols + c;\n  A[i] += w;')
r('  const p = santaPass(t), W = canvas.width, u = U * .076;\n  if (p > 0','  if (passOn()) { drawPass(t); return; }\n  loose.length = lifted.length = 0;\n  const p = santaPass(t), W = canvas.width, u = U * .076;\n  if (p > 0')
r('    let tw = .62 + .38 * Math.sin(l.w * t + l.phase);','    let tw = .62 + .38 * Math.sin(l.w * t + l.phase), tint = 0;')
r('    plot(c, r, z, l.mat, b, 9, tw > .8','    plot(c, r, z, tint || l.mat, b, 9, tw > .8')
r('    let dx = 0, dy = 0, turn = 0, ink = l.ink === 6 && row === now ? 7 : l.ink;','''    let dx = 0, dy = 0, turn = 0, ink = l.ink === 6 && row === now ? 7 : l.ink;
    if (free) {                                // Santa's wake: the letter leaves the window and is drawn over the scene
      const q = disturb(x + ox, y + oy, l.a, l.b, free);
      if (q && Math.abs(q[0]) + Math.abs(q[1]) > 1) {
        const X = x + ox + q[0], Y = y + oy + q[1]; if (hush(X, Y) || y < lineH * .2) continue;
        const c = Math.cos(q[2]), n = Math.sin(q[2]); ctx.setTransform(c, n, -n, c, X, Y); ctx.drawImage(type, l.g * tw, (q[3] ? 8 : ink) * lineH, tw, lineH, -tw / 2, -lineH / 2, tw, lineH); ctx.setTransform(1, 0, 0, 1, 0, 0); continue;
      }
    }''')
r('  const tw = Math.ceil(letterW + 2), left = 4 * px,','  const free = flightAt(t), ox = free ? $("panel").offsetLeft * px : 0, oy = free ? ($("panel").offsetTop + barH) * px : 0;\n  const tw = Math.ceil(letterW + 2), left = 4 * px,')
r('  if (tv) keepWood();','  if (tv) { keepWood(); keepStill(); }')
r('drawWood(ctx); }','drawWood(ctx); for (const i of lifted) ctx.clearRect(i % cols * cw, (i / cols | 0) * ch, cw, ch); }')
# more shooting stars and aurora
r('  if (!forest || duet) return;\n  const k = (t + 8.5)','  if (tv) { drawMeteors(t); return; }\n  if (!forest || duet) return;\n  const k = (t + 8.5)')
# tree on its own clock, stronger twinkle
r('  // needles, caps, trunk, garland, ground (dimmed a little once the lights are on)\n','  const clockT = t; if (tv) t -= LEAD;\n  // needles, caps, trunk, garland, ground (dimmed a little once the lights are on)\n')
r('  sparkleTree(t, gone);\n  }','  sparkleTree(t, gone);\n  t = clockT;\n  if (tv && P.two) { mirrorTree(); on *= 2; }\n  if (tv) clearCircle();\n  }')
r('    const near = (2.2 - f.z) / 4.4;','    if (n % 4 && inside((x + 1) % 1 * stageW - left, y * stageH - top)) continue;\n    const near = (2.2 - f.z) / 4.4;')
r('''    if (age < .3) tw = 1;
''','''    if (tv) {                                 // waves of light run round and up the tree, over the single twinkles
      const run = Math.pow(.5 + .5 * Math.sin(Math.atan2(l.z, l.x) * 2 + l.y * 2.6 - t * 2.3), 5), all = Math.pow(Math.max(0, Math.sin(t * TAU / 15 - 1.2)), 22) * (.5 + .5 * Math.sin(t * 11 + l.phase));
      tw = clamp(.4 + .4 * Math.sin(l.w * t + l.phase) + .7 * run + .8 * all);
      [tw, tint] = lightShow(l, t);
    }
    if (age < .3) tw = 1;
''')
r('glows.push(vx * cw, vy * ch, b * tw * .48, scale * .5);\n  }','{\n      const near = tv && P.star ? .2 + .8 * clamp((STAR_Y - l.y - .35) * 1.6) : 1;      // the lights right under the star leave the shine to it\n      glows.push(vx * cw, vy * ch, b * tw * near * (tv ? .62 : .48), scale * (tv ? .38 + .3 * tw : .5));\n      if (tv && tw > .74) flare(vx * cw, vy * ch, scale * (.34 + .4 * l.h), (tw - .74) * 3.6 * near * clamp(vd), l.mat === WHITE ? 0 : 1);\n    }\n  }')
r('GLINTS.length, 110 * sparkle)','GLINTS.length, (tv ? 210 : 110) * sparkle)')
r('DUST.length, 150 * sparkle)','DUST.length, (tv ? 230 : 150) * sparkle)')
r('  if (forest) drawSky(t);\n','  if (forest) drawSky(t);\n  if (tv) drawAurora(t);\n  if (tv) quietGround();\n')
r('  paintGlows(ctx);\n  // soft bloom','''  paintGlows(ctx);
  if (tv) {
    glows.length = 0; flares.length = 0; drawEmblem(t); paintGlows(ctx);
    for (let n = 0; n < flakeCount; n++) {                // the nearest snow falls in front of the emblem
      const f = flakes[n]; if (f.z > -.9) continue;
      const x = Math.floor((f.x + f.sway * Math.sin(TAU * f.cyc * snowT / SNOW_LOOP + f.ph) + 1) % 1 * stageW / cw) * cw, y = Math.floor((f.y + f.wraps * snowT / SNOW_LOOP) % 1 * stageH / ch) * ch;
      if (look === 1 && !P.two && Math.hypot(x - EX, y - EY) < ER) ctx.drawImage(atlas, 6 * cw, (FLAKE * LEVELS + LEVELS - 1) * ch, cw, ch, x, y, cw, ch);
    }
  }
  // soft bloom''')
r('(forest ? backdropChars : 0);','(forest ? backdropChars : 0) + (tv ? emblemChars : 0);')
# listing is rebuilt when the draft changes
r('const source = $("py").textContent.trim().split("\\n");','''const MOTIONS = ["return lerp(caret(t), p, t - born(p))", "return p + fall(p, t) + wind(p, t)", "return rot_y(p, a(t) - 0.46 * sin(2 * a(t)))", "return p + 0.034 * sin(2.8 * p.x - 2.5 * t)", "return rot_z(p, swirl(t) * (1.12 - r(p)))", "return p + push(p, santa(t))", "return lerp(caret(t), p, min(1, t - born(p)))"];
const listing = $("py").textContent.trim(), source = [];''')
a=s.index('const letters = [], byLine = [];'); b=s.index('const codeCanvas = $("code")')
blk=s[a:b]
blk=blk.replace('const letters = [], byLine = [];\nsource.forEach(','const letters = [], byLine = [];\nlet upTo, TOTAL, startAt, CUES;\nfunction readListing() {\nsource.length = letters.length = byLine.length = 0; source.push(...listing.replace("#MOTION", MOTIONS[draft - 1]).split("\\n").filter(q => face || !q.includes("SEHWA")).flatMap(q => P.star && q.includes("# presents") ? [q + ", a star on top", "    cloud.add(star(points=5, y=4.07), GOLD, born=10.6)"] : P.two && q.includes("show(tree") ? ["    show(pair(tree.rotate(tau * clock() / 30)), RAMP)"] : [q]));\nsource.forEach(')
blk=blk.replace('const at = text','const at = text').replace('const upTo = source','upTo = source').replace('const TOTAL = upTo[source.length], startAt = upTo[at("def build")];','TOTAL = upTo[source.length]; startAt = upTo[at("def emblem")];')
i=blk.index('const CUES = ')
blk=blk[:i]+'''const L = LEAD, line = (text, n = 0) => upTo[at(text) + n];
CUES = [[0, startAt], [.6, line("e = Cloud", 1)], [1.5, line("ring(", 1)], [2.3, line("book(", 1)], [3.2, line("r=0.17", 1)], [3.9, line("strokes(", 1)], [4.9, line(face ? "SEHWA" : "return e", 1)], [6.6, line("def build")],
  [L + 1, line("# trunk")], [L + 2, line("# needles")], [L + 6.6, line("# ornaments")], [L + 7.9, line("# garland")], [L + 8.9, line("# fairy")], [L + 10.5, line("# presents")], [L + 12, line("logo, tree")], [L + 14, TOTAL], [FADE, TOTAL], [LOOP, startAt]];
}
readListing();

'''
s=s[:a]+blk+s[b:]
r('const CHARS = [...new Set(letters.map(l => l.c))];\nletters.forEach(l => l.g = CHARS.indexOf(l.c));','const CHARS = [...new Set((listing + MOTIONS.join("") + "0123456789").replace(/\\s/g, ""))];\nconst setGlyphs = () => letters.forEach(l => l.g = CHARS.indexOf(l.c));\nsetGlyphs();')
r('H * (duet ? .74 : .68));','H * (duet || tv ? .74 : .68));')
r('  if (!duet) drawSnow(stacked','  if (!duet && !tv) drawSnow(stacked')
r('''  } else {
    const [p, len] = codePass(t);''','''  } else if (tv) {                           // he crosses the whole screen in one flight; the letters make way
    const p = passOn() ? -1 : santaPass(t), px0 = $("panel").offsetLeft * px, py0 = ($("panel").offsetTop + barH) * px, full = canvas.width;
    u = U * .076; path = x => down(flight((x + px0) / full)) - py0;
    nose = leadX(p, full, u) - px0; speed = (full + (TEAM + 10) * u) / 13;
    flying = p > 0 && nose > -2 * u && nose < W + TEAM * u + 3.2 * speed;
  } else {
    const [p, len] = codePass(t);''')
r('  if (chars < TOTAL && t < FADE || t % 1 < .55) {','  if (tv) caretAt = [$("panel").offsetLeft * px + left + (5 + caret) * letterW, ($("panel").offsetTop + barH) * px + (now + .5) * lineH - scroll];\n  if (chars < TOTAL && t < FADE || t % 1 < .55) {')
r('  if (flying) {\n    Z.fill','  if (flying && !tv) {\n    Z.fill')
r('/* ───────────── lining up two monitors','%%EMBLEM%%\n/* ───────────── lining up two monitors')
r('%%EMBLEM%%',em)
# SIGNS is needed by layout only, so order of definition is fine; controls
r('const draw = () => { drawScene(t); drawCode(t); };','const draw = () => { drawScene(t); drawCode(t); };\nlet slow = 0, held = false;')
r('  const dt = Math.min(.1, (now - last) / 1000); last = now;','''  if (held) return;
  slow += ((now - last > 400 ? 33 : now - last) - slow) * .02;     // a slow computer gets fewer pictures a second, never a blurred one
  if (tv && slow > 1.4 * 1000 / fpsCap) {
    if (fpsCap > 18) { fpsCap -= 4; slow = 1000 / fpsCap; }
    else if (slow > 110 && canvas.height > 1500) { quality = .5; slow = 1000 / fpsCap; layout(); }      // 4K on a very weak computer: exactly half, as on a Full HD screen
  }
  const dt = Math.min(.1, (now - last) / 1000); last = now;''')
r('  else if (e.key.toLowerCase() === "v") { reel = !reel; layout(); draw(); }','''  else if (e.key.toLowerCase() === "f") full();''')
r('/* ───────────── Wallpaper Engine settings','''/* ───────────── full screen, keeping the display awake ───────────── */
const hall = (() => { try { return top.document; } catch (e) { return document; } })();      // the whole address goes full screen, so it stays so when the season changes
function full() { if (hall.fullscreenElement) hall.exitFullscreen(); else if (hall.documentElement.requestFullscreen) hall.documentElement.requestFullscreen().catch(() => {}); }
addEventListener("dblclick", full);
/* the full-screen sign: four corners, there only while the mouse is moving */
{ const sign = $("full"), show = () => { sign.textContent = hall.fullscreenElement ? "┘  └\\n┐  ┌" : "┌  ┐\\n└  ┘"; };
  sign.addEventListener("mousedown", e => e.preventDefault());       // never takes the keyboard
  sign.addEventListener("click", full); sign.addEventListener("dblclick", e => e.stopPropagation());
  hall.addEventListener("fullscreenchange", show); show();
  if (!hall.fullscreenEnabled) sign.style.display = "none"; }      // Safari on an iPhone has no full screen for pages; the sign stays in its place, for the next one stands beside it
/* the sign of the other screens of the year: a small sheet of pictures */
if (location.protocol !== "file:" && !window.wallpaperRegisterAudioListener) { const sign = document.createElement("a"); sign.id = "others"; sign.href = "../../preview/"; sign.setAttribute("aria-label", "Other screens"); sign.textContent = "┌┬┐\\n└┴┘"; $("full").after(sign); }
let idle, seenX = null, seenY; addEventListener("mousemove", e => { if (seenX !== null && (e.screenX !== seenX || e.screenY !== seenY)) { document.body.classList.remove("idle"); clearTimeout(idle); idle = setTimeout(() => document.body.classList.add("idle"), 2500); } seenX = e.screenX; seenY = e.screenY; });
document.body.classList.add("idle");
const awake = () => { if (navigator.wakeLock && document.visibilityState === "visible") navigator.wakeLock.request("screen").catch(() => {}); };
document.addEventListener("visibilitychange", awake); awake();

/* ───────────── Wallpaper Engine settings''')
r('  </div>\n</div>\n\n<script id="py"','  </div>\n  <div id="full" role="button" aria-label="Full screen"></div>\n</div>\n\n<script id="py"')
r('  body.idle { cursor:none; }\n','''  body.idle { cursor:none; }
  #full { position:absolute; right:1.6%; bottom:2.4%; padding:.1em .55em; font-size:2.3vh; font-size:clamp(15px,2.3vh,46px); font-weight:700; line-height:1.42; white-space:pre; color:#dfe8fb;
          background:rgba(9,14,26,.62); text-shadow:0 0 .5em rgba(120,170,255,.75); cursor:pointer; opacity:.8; transition:opacity .35s, color .2s; }
  #full:hover { opacity:1; color:#ffd766; text-shadow:0 0 .6em rgba(255,200,90,.9); }
  body.idle #full { opacity:0; pointer-events:none; }
  #others { position:absolute; right:7.2%; bottom:2.4%; padding:.1em .55em; font-size:2.3vh; font-size:clamp(15px,2.3vh,46px); font-weight:700; line-height:1.42; white-space:pre; color:#dfe8fb; text-decoration:none; outline:none; opacity:.8; transition:opacity .6s; cursor:pointer; }
  #others:hover, #others:focus { opacity:1; color:#ffd766; text-shadow:0 0 .6em rgba(255,200,90,.9); }
  body.idle #others { opacity:0; pointer-events:none; }
''')
r('  ctx.clearRect(0, 0, canvas.width, canvas.height);\n  if (forest) ctx.drawImage(backdrop, 0, 0);\n','  let chars;\n  if (!tv) { ctx.clearRect(0, 0, canvas.width, canvas.height); if (forest) ctx.drawImage(backdrop, 0, 0); }\n')
r('nowT = clockNow; drawWood(ctx); for (const i of lifted) ctx.clearRect(i % cols * cw, (i / cols | 0) * ch, cw, ch); }','nowT = clockNow; chars = paintFrame() + backdropChars + emblemChars; }')
r('  const chars = paintCells(ctx, forest) + (forest ? backdropChars : 0) + (tv ? emblemChars : 0);','  else chars = paintCells(ctx, forest) + (forest ? backdropChars : 0);')
r('(tv && overBackdrop && Z[i] > -2.6 ? twinkle(i, m, l) : m * LEVELS + l)','(m * LEVELS + l)')
r('  haze = !forest;\n  alignWorld();','  fontsStale = true; atlasPx = backPx = null; turned = []; inkOf = []; turnR = 0; mini.px = null;\n  haze = !forest;\n  alignWorld();')
r('tv ? sceneH / 108','tv ? sceneH / ROWS')
r('let reel = false, flakeCount','const ROWS = 90;                           // letters from top to bottom of the screen\nlet reel = false, flakeCount')
r('  canvas.style.width = W + "px";','  canvas.style.imageRendering = quality < 1 ? "pixelated" : ""; canvas.style.width = W + "px";')
r(' : (t + dt) % LOOP;\n',' : (t + dt) % LOOP;\n  if (tv && t < dt && fpsCap < FPS) fpsCap = Math.min(FPS, fpsCap + 4);      // try a little faster again with every round\n')
r('rot = t / 20 % 1 * TAU;','rot = t / 30 % 1 * TAU;')
r('  drawSnow(0, 0, duet ? .7 : 1);','  if (!tv) drawSnow(0, 0, duet ? .7 : 1);')
r('  snowT = (sync ? Date.now() / 1000 * snowSpeed : snowT + dt * snowSpeed) % SNOW_LOOP;','  snowT = (sync ? Date.now() / 1000 * snowSpeed : snowT + dt * snowSpeed * (tv ? .4 * speed : 1)) % SNOW_LOOP;')
r(' : (t + dt) % LOOP;',' : (t + dt * (tv ? paceAt(t) : 1)) % LOOP;')
r('let slow = 0, held = false;','/* everything flows at a walking pace: the emblem gathers in about twenty seconds, one round takes nearly four minutes */\nlet slow = 0, held = false, speed = 1; try { speed = clamp(+localStorage.getItem("speed") || 1, .3, 2.5); } catch (e) {}\nconst paceAt = t => speed * (t < 7 ? .35 : .42);\nlet note; const setSpeed = v => { speed = clamp(Math.round(v * 10) / 10, .3, 2.5); try { localStorage.setItem("speed", speed); } catch (e) {} $("status").textContent = "● speed " + Math.round(speed * 100) + "%"; clearTimeout(note); note = setTimeout(() => setPaused(paused), 2500); };')
r('  else if (e.key.toLowerCase() === "f") full();','  else if (e.key === "ArrowLeft" || e.key === "ArrowRight") { e.preventDefault(); setSpeed(speed + (e.key === "ArrowRight" ? .1 : -.1)); }      // overall pace\n  else if (e.key.toLowerCase() === "f") full();')
r('* Math.sin((x + shift) / u * .55 - t * 2.6)','* (tv ? .3 : 1) * Math.sin((x + shift) / u * .55 - t * (tv ? 1.3 : 2.6))')
r('gait = t * 7.5 - n * 1.1;','gait = t * (tv ? 4.4 : 7.5) - n * (tv ? .7 : 1.1);')
r('const a = Math.sin(gait + off) * .75,','const a = Math.sin(gait + off) * (tv ? .5 : .75),')
r('Math.sin(t * 9 + ph));','Math.sin(t * (tv ? 2.4 : 9) + ph));')
r('const popEase = p => {','const popEase = p => { if (tv) return smooth(p / 3.4);      // on the wall things unfold quietly, without a bounce\n ')
r('let LOOP = 90, FADE = LOOP - .6;','let LOOP = 90, FADE = LOOP - 2.4;')
r('  for (let n = 0; n < 9; n++) {\n','  for (let n = 0; n < 2; n++) {\n')
r('/* shooting stars: one every few seconds, and a shower twice a minute */','/* shooting stars: one at a time, seldom and unhurried */')
r('const every = n < 3 ? 9 + n * 3.5 : 30, at = n < 3 ? n * 3.1 + 2 : 9 + (n - 3) * .42, q = (t - at + every * 9) % every, k = q / 1.15;','const every = n ? 45 : 22.5, at = n ? 40 : 18, q = (t - at + every * 9) % every, k = q / 1.9;')
r('(q[3] ? 8 : ink) * lineH','(q[3] > .3 ? 8 : ink) * lineH')
r('const gone = clamp((t - FADE) / (LOOP - FADE - .05)), rot','const gone = 1 - Math.pow(1 - clamp((t - FADE) / (LOOP - FADE - .05)), tv ? 3 : 1), rot')
r('  clockNow = t;\n','  clockNow = t; if (tv) veil = smooth((t - .2) / 2.4) * (1 - smooth((t - LOOP + 2) / 1.9));\n')
for a,b in (('+ o + t * .13 * sp)','+ o + t * TAU / 45 * sp)'),('- o + t * .23)','- o + t * TAU / 30)'),('+ o + t * .1)','+ o + t * TAU / 90)'),('+ t * .8 * sp)','+ t * TAU / 9 * sp)'),('- t * .21 * sp)','- t * TAU / 30 * sp)'),('Math.sin(t * .37 + o)','Math.sin(t * TAU / 18 + o)')): r(a,b)      # the aurora closes on itself with every round
r('  PALETTE.forEach((c, m) => {\n    for (let l = 0; l < LEVELS; l++) {\n      const v = .2','  if (!glOn) PALETTE.forEach((c, m) => {\n    for (let l = 0; l < LEVELS; l++) {\n      const v = .2')
r('function paintGlows(out) {\n','function paintGlows(out) {\n  if (glOn && out === ctx) { addLights(); return; }\n')
r('  bctx.clearRect(0, 0, bloom.width, bloom.height);','  if (!glOn) {\n  bctx.clearRect(0, 0, bloom.width, bloom.height);')
r('  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;\n\n  $("hud")','  ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;\n  }\n\n  $("hud")')
r('const c = Math.cos(q[2]), n = Math.sin(q[2]); ctx.setTransform(c, n, -n, c, X, Y);','if (glOn) { letter(2 + grids.length, l.g + 1, inkType[q[3] > .3 ? 8 : ink], X, Y, q[2]); continue; }\n        const c = Math.cos(q[2]), n = Math.sin(q[2]); ctx.setTransform(c, n, -n, c, X, Y);')
r('const draw = () => { drawScene(t); drawCode(t); };','const draw = () => { drawScene(t); drawCode(t); if (glOn) present(); };')
r('    if (fpsCap > 18) { fpsCap -= 4; slow = 1000 / fpsCap; }','    if (fpsCap > 15) { fpsCap = fpsCap > 20 ? 20 : 15; slow = 1000 / fpsCap; }      // always a whole number of screen refreshes apart, or it would stutter')
r('fpsCap = Math.min(FPS, fpsCap + 4);      //','fpsCap = fpsCap < 20 ? 20 : FPS;      //')
r('* 9 / 16))) * quality;','* 9 / 16))) * quality * (!glOn && Math.min(vh, vw * 9 / 16) * (window.devicePixelRatio || 1) > 1500 ? .5 : 1);      // no usable graphics card and a 4K screen: work in Full HD')
r('  vx = (canvas.width * (tv ? P.tx : .5) + X * p) / cw;\n  vy = (canvas.height * (tv ? P.cy : .49) - (Y * CP + Zr * SP) * p) / ch;','  vx = (midX + X * p) / cw;\n  vy = (midY - (Y * CP + Zr * SP) * p) / ch;')
r('let cosR, sinR, vx, vy, vz, vd;','let midX, midY, cosR, sinR, vx, vy, vz, vd;')
r('  cosR = Math.cos(rot); sinR = Math.sin(rot);','  cosR = Math.cos(rot); sinR = Math.sin(rot); midX = canvas.width * (tv ? P.tx : .5); midY = canvas.height * (tv ? P.cy : .49);')
r('function frame(now) {\n  requestAnimationFrame(frame);\n','let work = 12, beat = 33, before = 0, drawn = 0, sixty = true;      // script time per picture, time between two screen refreshes\nfunction frame(now) {\n  requestAnimationFrame(frame); beat += (Math.min(60, now - before) - beat) * .05; before = now;\n')
r('    if (fpsCap > 15) { fpsCap = fpsCap > 20 ? 20 : 15;','    if (fpsCap > FPS) { fpsCap = FPS; sixty = false; slow = 1000 / FPS; setPaused(paused); }\n    else if (fpsCap > 15) { fpsCap = fpsCap > 20 ? 20 : 15;')
r('  // try a little faster again with every round\n  draw();\n','  // try a little faster again with every round\n  const began = performance.now(); draw(); work += (performance.now() - began - work) * .05;\n  if (glOn && tv && sixty && fpsCap === FPS && ++drawn > 120 && work < 7 && beat < 18) { fpsCap = 60; slow = 1000 / 60; setPaused(paused); }      // a computer with time to spare: twice as smooth\n')
r('p ? "● paused" : "● running · 30 fps"','p ? "● paused" : "● running · " + (fpsCap > FPS ? 60 : 30) + " fps"')
r('canvas.style.width = W + "px"; canvas.style.height = sceneH + "px";','for (const c of [canvas, glCanvas]) { c.style.width = W + "px"; c.style.height = sceneH + "px"; }')
# television sets (lean.js): the tree in portions, the lights by themselves, the listing through the graphics chip
r('  if (c < 0 || r < 0 || c >= cols || r >= rows || gate && !gate(c, r)) return;\n','  if (c < 0 || r < 0 || c >= cols || r >= rows || gate && !gate(c, r)) return; if (pen) { pen(c, r, z, mat, bri, w, glyph); return; }\n')
a=s.index('  for (let n = 0, i = 0; n < POINTS; n++, i += STRIDE) {\n'); b=s.index('  // ornaments\n'); c=s.index('  // fairy lights, each with'); d=s.index('  if (!tv || P.star && !P.two) drawStar(t, gone);')
leaves,dress,fairy=s[a:b],s[b:c],s[c:d]
s=s[:a]+'  leaves(t, gone, 0, POINTS); dress(t, gone); on = fairy(t, gone);\n'+s[d:]
r('  // needles, caps, trunk, garland, ground (dimmed a little once the lights are on)\n  const dusk = 1 - .12 * clamp((t - 9) / 2);\n','')
leaves=leaves.replace('for (let n = 0, i = 0; n < POINTS;','for (let n = from, i = from * STRIDE; n < to;'); assert 'n < to;' in leaves
for a,b in (('    if (r >= 0 && c >= 0 && c < cols && r < rows && Z[r * cols + c] === Math.fround(z)) {','    let free = r >= 0 && c >= 0 && c < cols && r < rows && Z[r * cols + c] === Math.fround(z);\n    if (lean) { if (!pen) l.seen = free; else free = (l.lit += ((l.seen ? 1 : 0) - l.lit) * .15) > .03; }      // seen when the cells were worked out\n    if (free) {'),('const near = tv && P.star','const near = (lean ? l.lit : 1) * (tv && P.star'),(' * 1.6) : 1;      // the lights',' * 1.6) : 1);      // the lights')): assert fairy.count(a)==1,a; fairy=fairy.replace(a,b)
r('let clockNow = 0;\n','let clockNow = 0;\n/* needles, caps, trunk, garland, ground (dimmed a little once the lights are on) */\nfunction leaves(t, gone, from, to) {\n  const dusk = 1 - .12 * clamp((t - 9) / 2);\n'+leaves+'}\nfunction dress(t, gone) {\n'+dress+'}\nfunction fairy(t, gone) {\n  let on = 0;\n'+fairy+'  return on;\n}\n')
r('function drawSky(t) {\n','function windows(t) {\n'); r('  if (duet) return;                        // the moon','}\nfunction drawSky(t) {\n  windows(t);\n  if (duet) return;                        // the moon')
r('  cctx.clearRect(0, 0, W, H); glows.length = 0; flares.length = 0;','  if (!lean) cctx.clearRect(0, 0, W, H); glows.length = 0; flares.length = 0;')
r('  Z.fill(1e9); A.fill(0); G.fill(0);\n  if (!duet && !tv) drawSnow(stacked ? 0 : canvas.width, stacked ? canvas.height + barH * px : barH * px, .5);\n  paintCells(cctx, false);\n','  if (!tv) {\n    Z.fill(1e9); A.fill(0); G.fill(0);\n    if (!duet) drawSnow(stacked ? 0 : canvas.width, stacked ? canvas.height + barH * px : barH * px, .5);\n    paintCells(cctx, false);\n  }\n  const panel = $("panel"), ox = tv ? panel.offsetLeft * px : 0, oy = tv ? (panel.offsetTop + barH) * px : 0;\n')
r('  cctx.fillStyle = "rgba(38,52,78,.55)";','  if (lean) { bar(packInk(38, 52, 78) & 0xffffff | 140 << 24, 0, now * lineH - scroll, W, lineH, ox, oy, H); bar(packInk(240, 145, 58), 0, now * lineH - scroll, 2 * px, lineH, ox, oy, H); }\n  else {\n  cctx.fillStyle = "rgba(38,52,78,.55)";')
r('cctx.fillRect(0, now * lineH - scroll, 2 * px, lineH);\n','cctx.fillRect(0, now * lineH - scroll, 2 * px, lineH);\n  }\n')
r(', ox = free ? $("panel").offsetLeft * px : 0, oy = free ? ($("panel").offsetTop + barH) * px : 0;',';')
r('    if (turn) {\n','    if (lean) { listed(l.g + 1, inkType[ink], turn ? x + dx : Math.round(x + ox - tw / 2) + tw / 2 - ox, y + dy, turn, ox, oy, H); continue; }\n    if (turn) {\n')
r('    cctx.fillStyle = "#ffd766";\n','    if (lean) bar(packInk(255, 215, 102), left + (5 + caret) * letterW + px, now * lineH - scroll + lineH * .18, Math.max(2, letterW * .16), lineH * .66, ox, oy, H); else {\n    cctx.fillStyle = "#ffd766";\n')
r('Math.max(1.5 * px, letterW * .16), lineH * .66);\n','Math.max(1.5 * px, letterW * .16), lineH * .66); }\n')
r('  paintGlows(cctx);\n','  if (lean) { for (let i = 0; i < flares.length; i += 5) { flares[i + 3] *= clamp(Math.min(flares[i + 1] / H / .13, (1 - flares[i + 1] / H) / .14)); flares[i] += ox; flares[i + 1] += oy; } addLights(); }\n  else paintGlows(cctx);\n')
r('const draw = () => { drawScene(t);','const draw = () => { if (lean) { drawLean(t); return; } drawScene(t);')
r('for (const c of [canvas, glCanvas]) {','for (const c of [canvas, lean ? lean.canvas : glCanvas]) {')
r('  if (tv && slow > 1.4 * 1000 / fpsCap) {\n','  if ((lean || TVSET) && now - noted > 4000) { noted = now; if (!paused) setPaused(false); }      // the true rate, to be read from the screen\n  if (tv && glOn && !lean) { heavy = work > 26 ? heavy + 1 : 0; if (heavy > 60) { heavy = -1e9; if (goLean()) { layout(); slow = 1000 / fpsCap; } } }      // a slow computer: share the work out as on a television set\n  if (lean && fpsCap < FPS) { easy = lean.live < 14 && slow < 1.15 * 1000 / fpsCap ? easy + 1 : 0; if (easy > patience) { fpsCap = fpsCap < 20 ? 20 : FPS; slow = 1000 / fpsCap; easy = 0; patience *= 2; } }      // it was only a slow start\n  if (tv && slow > 1.4 * 1000 / fpsCap) {\n    if (lean && canvas.height > 1500) { quality = .5; slow = 1000 / fpsCap; layout(); } else\n')
r('let work = 12, beat','let noted = 0, heavy = 0, easy = 0, patience = 100, work = 12, beat')
r('"● running · " + (fpsCap > FPS ? 60 : 30) + " fps"','"● running · " + (lean || TVSET ? Math.min(fpsCap, Math.round(1000 / Math.max(1, slow || 33))) + (lean ? " fps · gl" : " fps · 2d") : (fpsCap > FPS ? 60 : 30) + " fps")')
r('layout(); draw();\nrequestAnimationFrame(now','if (TVSET && !/[?&]2d\\b/.test(location.search)) goLean();\nlayout(); draw();\nrequestAnimationFrame(now')
os.makedirs('out',exist_ok=True)
os.makedirs('../themes/christmas',exist_ok=True); open('../themes/christmas/index.html','w').write(s); print(len(s))
open('out/chk.js','w').write(re.findall(r'<script>(.*?)</script>',s,re.S)[-1])
