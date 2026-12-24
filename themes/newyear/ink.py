# paints the material of the new year (ink mountains with pines and a pavilion, a plum branch, paper, brushed sun, mist) as grey pictures: how much ink lies where. Colour, mist and movement are added on the screen.
# run: python themes/newyear/ink.py   (numpy, scipy, pillow)
import os, numpy as np
from scipy.ndimage import gaussian_filter, map_coordinates, zoom
from PIL import Image, ImageDraw
os.chdir(os.path.dirname(os.path.abspath(__file__))); os.makedirs('ink', exist_ok=True)
W, H = 2112, 1080
rng = np.random.default_rng(27)
def smooth(a, b, x): x = np.clip((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x)
def noise1(n, step, r):                                   # smooth random curve, -1..1
    k = r.uniform(-1, 1, int(n / step) + 4); x = np.arange(n) / step + 1; i = x.astype(int); f = x - i; f = f * f * (3 - 2 * f); return k[i] * (1 - f) + k[i + 1] * f
def noise2(h, w, sy, sx, r):
    k = r.uniform(-1, 1, (int(h / sy) + 4, int(w / sx) + 4)); y, x = np.mgrid[0:h, 0:w]; return map_coordinates(k, [y / sy + 1, x / sx + 1], order=3, mode='nearest')
def fbm2(h, w, sy, sx, r, n=5): return sum(noise2(h, w, max(1, sy / 2**i), max(1, sx / 2**i), r) * .5**i for i in range(n))
def save(name, a, q=86): Image.fromarray(np.uint8(np.clip(a, 0, 1) * 255 + .5)).save(f'ink/{name}.webp', quality=q, method=6)

def ridge(peaks, rough, r):
    x = np.arange(W) / W; y = np.zeros(W)
    for c, h, w, sharp in peaks:                          # each peak: middle, height, width, how pointed
        d = np.abs(x - c) / w; y = np.maximum(y, h * np.exp(-d ** sharp))
    t = 0
    for i in range(7): t = t + (.5 - np.abs(noise1(W, 260 / 2**i, r))) * .56**i
    return y * (1 + rough * t * .9) + rough * .05 * t
# small things of ink on the ridges, drawn four times too large and then reduced
Z = 4
def pine(d, x, y, h, r, lean=0.):
    x, y, h = x * Z, y * Z, h * Z; pts = []; bend = r.uniform(-.10, .10) + lean
    for i in range(12): k = i / 11; pts.append((x + bend * h * np.sin(k * 2.6) + r.normal(0, .006) * h, y - k * h * .92))
    for (a, b), (c, e), k in zip(pts[:-1], pts[1:], range(11)): d.line([(a, b), (c, e)], fill=int(205 + r.uniform(-20, 40)), width=max(3, int(h * .050 * (1 - .07 * k))))
    pads = int(r.integers(4, 7))
    for j in range(pads):
        k = .36 + .64 * j / (pads - 1); px, py = pts[min(11, int(k * 11))]; side = (-1) ** j * r.uniform(.05, .20) * (1.15 - k); w = h * (.40 - .24 * k) * r.uniform(.85, 1.2); cx = px + side * h
        d.line([(px, py + h * .05), (cx, py)], fill=200, width=max(2, int(h * .02)))
        for _ in range(int(46 + w * .5)):                 # a cushion of short needles, flat below, round above
            t = r.uniform(-1, 1); up = np.sqrt(max(0, 1 - t * t)) * r.uniform(-.12, 1) * w * .36; nx, ny = cx + t * w, py - up; q = r.uniform(.035, .075) * h; f = t * .7 + r.normal(0, .35); d.line([(nx, ny), (nx + np.sin(f) * q, ny - np.cos(f) * q)], fill=int(np.clip(120 + 100 * (1 - up / (w * .36 + 1e-6)) + r.uniform(-30, 30), 70, 240)), width=int(r.integers(2, 5)))
def pavilion(d, x, y, h):
    s = h * Z; x *= Z; y *= Z; P = lambda *q: [(x + a * s, y - b * s) for a, b in q]
    d.rectangle(P((-.62, .10), (.62, .0)), fill=170); d.line(P((-.70, .10), (.70, .10)), fill=235, width=int(s * .035))
    for c in (-.50, -.18, .18, .50): d.line(P((c, .10), (c, .52)), fill=235, width=max(3, int(s * .045)))
    d.line(P((-.52, .22), (.52, .22)), fill=190, width=max(2, int(s * .022)))
    n = 24; eave = [(-.92 + 1.84 * i / n, .50 + .16 * abs(-1 + 2 * i / n) ** 3) for i in range(n + 1)]; top = [(.92 - 1.84 * i / n, .54 + .16 * abs(1 - 2 * i / n) ** 3 + .36 * (1 - abs(1 - 2 * i / n)) ** 1.5) for i in range(n + 1)]
    d.polygon(P(*eave, *top), fill=240); d.line(P((-.07, .90), (0, .99), (.07, .90)), fill=240, width=int(s * .05))
def things(top, list_, seed, W=W, H=H):
    r = np.random.default_rng(seed); im = Image.new('L', (W * Z, H * Z), 0); d = ImageDraw.Draw(im)
    for kind, x, h, *more in list_:
        X = x * W; Y = H - top[int(np.clip(X, 0, W - 1))]
        if kind == 'pine': pine(d, X, Y + 3, h, r, *more)
        elif kind == 'grove':
            for _ in range(more[0]): q = X + r.normal(0, more[1]); pine(d, q, H - top[int(np.clip(q, 0, W - 1))] + r.uniform(1, 7), h * r.uniform(.6, 1.1), r)
        else: pavilion(d, X, Y + 5, h)
    return np.asarray(im.resize((W, H), Image.LANCZOS)) / 255.
def mountain(name, peaks, rough, soft, dark, depth, seed, strokes=1., extra=()):
    r = np.random.default_rng(seed); top = ridge(peaks, rough, r) * H; y, x = np.mgrid[0:H, 0:W].astype(float); y = H - y
    warp = fbm2(H, W, 60, 60, r, 4) * 7 + fbm2(H, W, 7, 7, r, 2) * 1.6
    slope = gaussian_filter(np.gradient(gaussian_filter(top, 14)), 10); d = top[None, :] - y + warp                    # how far below the ridge
    inside = smooth(-1.2 * soft, 1.8 * soft + 1, d)
    # texture strokes that run down the slope
    u = x + np.clip(d, 0, 400) * np.clip(slope, -1.2, 1.2)[None, :] * .9; k = r.uniform(-1, 1, (int(H / 46) + 6, int(W / 7) + 60)); cun = map_coordinates(k, [np.clip(d, 0, H) / 46 + 1, u / 7 + 20], order=3, mode='wrap')
    k = r.uniform(-1, 1, (int(H / 90) + 6, int(W / 26) + 60)); cun = .55 * cun + .8 * map_coordinates(k, [np.clip(d, 0, H) / 90 + 1, u / 26 + 20], order=3, mode='wrap')
    wash = fbm2(H, W, 170, 260, r, 5); edge = np.exp(-np.clip(d, 0, None) / (7 + 9 * soft)) * (.65 + .5 * noise1(W, 60, r)[None, :]); body = np.exp(-np.clip(d, 0, None) / (depth * H * (1 + .55 * wash)).clip(20))
    a = inside * (dark * body * (.74 + .32 * wash + .34 * strokes * cun) + dark * .55 * edge)
    dry = noise2(H, W, 2.2, 3.4, r) * .5 + noise2(H, W, 5, 7, r) * .5; a *= 1 + .16 * dry                                # the grain of the paper takes the ink unevenly
    a = gaussian_filter(np.clip(a, 0, 1), .5 + soft * .55); t = things(gaussian_filter(top, 2), extra, seed + 1) if extra else 0; a = np.maximum(a * (1 - .5 * np.asarray(t)), t * min(1, dark * 1.04)); lines = np.where(a.max(1) > .012)[0]; save(name, a); print(name, a.max().round(2), lines[:1], a[-1].max().round(2))
import sys
if 'rest' not in sys.argv and 'plum' not in sys.argv and 'words' not in sys.argv:
  mountain('m1', [(.10, .50, .16, 1.5), (.27, .40, .10, 1.4), (.78, .43, .12, 1.4), (.93, .53, .13, 1.5)], .30, 3.4, .30, .20, 3, .5)
  mountain('m2', [(.02, .43, .13, 1.6), (.19, .33, .09, 1.3), (.37, .17, .10, 1.6), (.66, .19, .09, 1.6), (.86, .36, .09, 1.3), (1., .40, .10, 1.5)], .34, 2.0, .48, .17, 11, .8)
  mountain('m3', [(.07, .31, .10, 1.5), (.26, .20, .10, 1.5), (.46, .13, .10, 1.8), (.62, .145, .09, 1.6), (.77, .22, .08, 1.4), (.95, .29, .09, 1.5)], .36, 1.1, .70, .14, 23, 1., [('grove', .155, 26, 5, 16), ('grove', .335, 24, 4, 14), ('grove', .70, 25, 5, 16), ('grove', .865, 27, 5, 18), ('pine', .235, 30), ('pine', .785, 32)])
  mountain('m4', [(-.02, .20, .14, 1.6), (.20, .115, .12, 1.8), (.335, .070, .055, 3.), (.52, .040, .16, 2.), (.70, .060, .05, 2.6), (.84, .10, .12, 1.8), (1.03, .19, .12, 1.6)], .34, .6, .92, .13, 42, 1.1, [('pavilion', .333, 46), ('pine', .300, 74, .10), ('pine', .366, 58, -.08), ('pine', .284, 44), ('grove', .235, 40, 5, 17), ('grove', .12, 40, 6, 24), ('pine', .06, 62, .08), ('grove', .70, 40, 5, 18), ('pine', .722, 66, -.10), ('grove', .80, 38, 6, 26), ('pine', .90, 60, .06), ('grove', .955, 40, 4, 16)])

# a plum branch, reaching in from the left: red channel ink, green blossom, blue stamens and the hearts of the flowers
def plum(w=720, h=460):
    r = np.random.default_rng(12); S = 3; ink = Image.new('L', (w * S, h * S), 0); petal = np.zeros((h * S, w * S), np.float32); heart = Image.new('L', (w * S, h * S), 0); di, dh = ImageDraw.Draw(ink), ImageDraw.Draw(heart); spots = []
    def stroke(x, y, a, L, wd, curl, depth):
        n = int(L / 5); trail = []
        for i in range(n):
            k = i / n; trail.append((x, y, a)); wide = wd * (1 - .62 * k) * (1 + .16 * np.sin(i * .7 + depth) + r.normal(0, .06))
            for _ in range(int(5 + wide * 1.6)):                 # bristles: many thin hairs side by side, some dry
                o = r.uniform(-.5, .5) * wide; q = 5 * r.uniform(.8, 2.2); X, Y = x - np.sin(a) * o, y + np.cos(a) * o; dry = r.random() < .10 + .22 * k; di.line([(X * S, Y * S), ((X + np.cos(a) * q) * S, (Y + np.sin(a) * q) * S)], fill=int(r.uniform(70, 130) if dry else np.clip(212 + 40 * abs(o) / wide * 2 + r.normal(0, 18), 150, 255)), width=int(max(2, wide * .16 * S)))
            x += np.cos(a) * 5; y += np.sin(a) * 5; a += curl * 5 / L + r.normal(0, .035)
            if depth < 2 and r.random() < .035: a += r.choice([-1, 1]) * r.uniform(.18, .42)           # the knuckles of old wood
        return trail
    main = stroke(-24, 205, .30, 560, 27, -.62, 0); second = stroke(*main[30][:2], 1.02, 235, 13, -.55, 1); third = stroke(*main[44][:2], -.95, 200, 12, .55, 1); fourth = stroke(*main[72][:2], .62, 190, 10, .30, 1); fifth = stroke(*main[14][:2], -1.05, 170, 11, .42, 1)
    for t in (main, second, third, fourth, fifth):
        for i in range(12, len(t) - 1, 7):
            if r.random() < .72: x, y, a = t[i]; tw = stroke(x, y, a + r.choice([-1, 1]) * r.uniform(.6, 1.15), r.uniform(42, 100), 4.6, r.uniform(-.4, .4), 2); spots += [(q[0], q[1], .62 + .38 * r.random()) for q in tw[3::4] if r.random() < .56] + [(tw[-1][0], tw[-1][1], -.8)]
        spots += [(q[0] + r.normal(0, 9), q[1] + r.normal(0, 9), .8 + .35 * r.random()) for q in t[10::9] if r.random() < .62] + [(t[-1][0], t[-1][1], -1)]
    taken = []
    for x, y, s in spots:
        if any((x - a) ** 2 + (y - b) ** 2 < (17 * (abs(s) + c)) ** 2 for a, b, c in taken) or y < -5: continue
        taken.append((x, y, abs(s))); R = 21 * abs(s); turn = r.uniform(0, 7); m = int(R * 1.7 * S); X, Y = int(x * S), int(y * S)
        if X - m < 0 or Y - m < 0 or X + m >= w * S or Y + m >= h * S: continue
        gy, gx = np.mgrid[-m:m, -m:m] / S; squash = r.uniform(.72, 1); ta = r.uniform(0, 3.14); u = gx * np.cos(ta) + gy * np.sin(ta); v = (-gx * np.sin(ta) + gy * np.cos(ta)) / squash; box = (slice(Y - m, Y + m), slice(X - m, X + m)); a = 0
        if s < 0:                                              # a bud
            q = np.hypot(u, v) / (R * .42); a = smooth(1.06, .92, q) * (.72 + .25 * q); petal[box] = np.maximum(petal[box], a); continue
        for j in range(5):                                     # five petals, each a wet drop: pale inside, the colour gathered at the rim
            t = turn + j * 1.2566 + r.normal(0, .07); cx, cy = np.cos(t) * R * .52, np.sin(t) * R * .52; q = np.hypot(u - cx, v - cy) / (R * r.uniform(.47, .54)) * (1 + .05 * np.sin(5 * np.arctan2(v - cy, u - cx) + j)); one = smooth(1.03, .95, q) * (.34 + .42 * np.clip(q, 0, 1) ** 3 + .30 * np.exp(-(np.hypot(u, v) / (R * .34)) ** 2)); a = np.maximum(a, one)
        petal[box] = petal[box] * (1 - smooth(.02, .2, a)) + a
        ca, sa = np.cos(ta), np.sin(ta)
        for j in range(13):
            t = r.uniform(0, 6.28); L = R * r.uniform(.34, .62); U, V = np.cos(t) * L, np.sin(t) * L * squash; ex, ey = U * ca - V * sa, U * sa + V * ca; dh.line([(X, Y), (X + ex * S, Y + ey * S)], fill=165, width=2); q = 1.25 * S; dh.ellipse([X + ex * S - q, Y + ey * S - q, X + ex * S + q, Y + ey * S + q], fill=255)
    f = lambda im: im.resize((w, h), Image.LANCZOS); G = f(Image.fromarray(np.uint8(np.clip(petal, 0, 1) * 255))); I = gaussian_filter(np.asarray(f(ink)) / 255., .7); g = np.asarray(G) / 255.; dry = noise2(h, w, 2.2, 2.6, r); I = np.clip(I * (1 + .12 * dry), 0, 1) * (1 - smooth(.05, .3, g))
    Image.merge('RGB', [Image.fromarray(np.uint8(I * 255)), G, f(heart)]).save('ink/plum.webp', lossless=True, method=6); print('plum', len(taken), os.path.getsize('ink/plum.webp') // 1024, 'KB')
if 'rest' not in sys.argv and 'words' not in sys.argv: plum()

# the greeting, written downwards in two columns, the right one first. Red channel ink, green when the brush gets there, blue the seal beside the name
def words(name, columns, font, size=86, w=300, h=680):
    from PIL import ImageFont
    F = ImageFont.truetype(font, size * 2); ink, when = np.zeros((h, w)), np.ones((h, w)); n = sum(len(c.replace(' ', '')) for c in columns); k = 0; X = w - 62; r = np.random.default_rng(4); y, x = np.mgrid[0:h, 0:w]
    for i, col in enumerate(columns):
        Y = 46 + i * 58
        for ch in col:
            if ch == ' ': Y += size * .22; continue
            im = Image.new('L', (w * 2, h * 2), 0); ImageDraw.Draw(im).text((X * 2 + r.normal(0, 4), Y * 2), ch, font=F, fill=255, anchor='mm'); a = np.asarray(im.resize((w, h), Image.LANCZOS)) / 255.; m = a > .02
            along = np.clip(((x - X) * .35 + (y - Y)) / (size * 1.25) + .5, 0, 1); when = np.where(m, (k + along) / n, when); ink = np.maximum(ink, a); k += 1; Y += size * .76
        X -= 104; last = Y
    q = 42; sx, sy = X + 104 - q // 2, int(last - size * .76 + size * .72); seal = np.zeros((h, w)); im = Image.new('L', (q * 4, q * 4), 0); d = ImageDraw.Draw(im); d.rounded_rectangle([6, 6, q * 4 - 6, q * 4 - 6], 14, fill=235); G = ImageFont.truetype(font, 92); d.text((q * 2, q * 1.05), '세', font=G, fill=0, anchor='mm'); d.text((q * 2, q * 2.95), '화', font=G, fill=0, anchor='mm'); seal[sy:sy + q, int(sx):int(sx) + q] = np.asarray(im.resize((q, q), Image.LANCZOS)) / 255.
    dry = noise2(h, w, 2.4, 3., r); ink *= 1 + .10 * dry; Image.merge('RGB', [Image.fromarray(np.uint8(np.clip(c, 0, 1) * 255)) for c in (ink, when, seal * (1 + .12 * dry))]).save(f'ink/{name}.webp', lossless=True, method=6); print(name, os.path.getsize(f'ink/{name}.webp') // 1024, 'KB')
# the font of the greeting is East Sea Dokdo (OFL), only needed here: python ink.py words east-sea-dokdo.ttf
if 'words' in sys.argv: words('old', ['올 한 해도', '고맙습니다'], sys.argv[-1]); words('new', ['새해 복', '많이 받으세요'], sys.argv[-1]); sys.exit()
if 'plum' in sys.argv: sys.exit()

# paper: long mulberry fibres in a cloudy sheet
def paper(S=1024):
    r = np.random.default_rng(5); a = np.zeros((S, S)); k = np.fft.fftfreq(S) * S; f = np.hypot(*np.meshgrid(k, k)); f[0, 0] = 1
    cloud = np.real(np.fft.ifft2(np.fft.fft2(r.normal(size=(S, S))) / f ** 1.35)); cloud /= cloud.std(); fine = gaussian_filter(r.normal(size=(S, S)), .8, mode='wrap'); fine /= fine.std()
    im = Image.new('L', (S * 2, S * 2), 0); d = ImageDraw.Draw(im)
    for _ in range(900):
        x, y, t, l = *r.uniform(0, S * 2, 2), r.uniform(0, np.pi), r.uniform(40, 260); b = r.normal(0, .02); pts = []
        for i in range(24): pts.append((x, y)); t += b + r.normal(0, .035); x += np.cos(t) * l / 24; y += np.sin(t) * l / 24
        for ox in (-2 * S, 0, 2 * S):
            for oy in (-2 * S, 0, 2 * S): d.line([(p + ox, q + oy) for p, q in pts], fill=int(r.uniform(60, 220)), width=int(r.choice([1, 2, 2, 3])))
    fib = np.asarray(im.resize((S, S), Image.LANCZOS)) / 255.; a = .5 + .050 * cloud + .022 * fine + .16 * (gaussian_filter(fib, .6, mode='wrap') - .1); save('paper', a, 88); print('paper', a.mean().round(3), a.std().round(3))
paper()

# the sun, laid down with a broad brush going round: uneven edge, streaks along the stroke
def sun(S=900):
    r = np.random.default_rng(9); y, x = (np.mgrid[0:S, 0:S] - S / 2) / (S / 2); q = np.hypot(x, y); t = np.arctan2(y, x); n = 1440; edge = .955 + .0035 * noise1(n + 1, 120, r) + .0008 * noise1(n + 1, 30, r); edge[-60:] = edge[-60:] * np.linspace(1, 0, 60) + edge[0] * np.linspace(0, 1, 60)
    e = np.interp((t + np.pi) / (2 * np.pi) * n, np.arange(n + 1), edge); w = fbm2(S, S, 40, 40, r, 3) * .0030; ins = 1 - smooth(-.006, .010, q - e + w)
    k = r.uniform(-1, 1, (90, 40)); streak = map_coordinates(k, [(q * 70 + 4 * noise2(S, S, 120, 120, r)) % 89, ((t + np.pi) * 3 + 5 * q) % 39], order=1, mode='wrap'); wash = fbm2(S, S, 260, 260, r, 4); grain = noise2(S, S, 2.4, 2.4, r)
    a = ins * np.clip(.90 + .07 * wash + .018 * streak + .05 * grain + .09 * smooth(.90, .955, q), 0, 1); save('sun', a, 90)
sun()

# drifting mist: soft clouds that repeat without a seam
def mist(S=512):
    r = np.random.default_rng(31); k = np.fft.fftfreq(S) * S; f = np.hypot(*np.meshgrid(k, k)); f[0, 0] = 1; a = np.real(np.fft.ifft2(np.fft.fft2(r.normal(size=(S, S))) / f ** 1.75)); a = (a - a.mean()) / a.std(); save('mist', .5 + a * .19, 90)
mist()
