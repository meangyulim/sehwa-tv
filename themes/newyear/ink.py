# paints the material of draft 2 (ink mountains, paper, brushed sun, mist) as grey pictures: how much ink lies where. Colour, mist and movement are added on the screen.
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
def mountain(name, peaks, rough, soft, dark, depth, seed, strokes=1.):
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
    a = gaussian_filter(np.clip(a, 0, 1), .5 + soft * .55); lines = np.where(a.max(1) > .012)[0]; save(name, a); print(name, a.max().round(2), lines[:1], a[-1].max().round(2))
import sys
if 'rest' not in sys.argv:
  mountain('m1', [(.10, .50, .16, 1.5), (.27, .40, .10, 1.4), (.78, .43, .12, 1.4), (.93, .53, .13, 1.5)], .30, 3.4, .30, .20, 3, .5)
  mountain('m2', [(.02, .43, .13, 1.6), (.19, .33, .09, 1.3), (.37, .17, .10, 1.6), (.66, .19, .09, 1.6), (.86, .36, .09, 1.3), (1., .40, .10, 1.5)], .34, 2.0, .48, .17, 11, .8)
  mountain('m3', [(.07, .31, .10, 1.5), (.26, .20, .10, 1.5), (.46, .13, .10, 1.8), (.62, .145, .09, 1.6), (.77, .22, .08, 1.4), (.95, .29, .09, 1.5)], .36, 1.1, .70, .14, 23, 1.)
  mountain('m4', [(-.02, .20, .14, 1.6), (.20, .115, .12, 1.8), (.52, .055, .16, 2.), (.84, .10, .12, 1.8), (1.03, .19, .12, 1.6)], .40, .6, .92, .13, 42, 1.1)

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
