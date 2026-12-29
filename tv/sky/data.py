# the sky for the screen: bright stars, the lines of the constellations with their Korean names, the band of the Milky Way. From d3-celestial (BSD-3-Clause, Olaf Frohn)
import json,math,numpy as np
from PIL import Image,ImageDraw,ImageFilter
P='npm/package/data/'; J=lambda f:json.load(open(P+f)); OUT='../../themes/sky/'
S=[]
for f in J('stars.6.json')['features']:
    m=f['properties']['mag']; ra,de=f['geometry']['coordinates']
    if m<=4.9 and de>-52: S.append((round(ra%360,2),round(de,2),round(m,1),round(float(f['properties']['bv'] or .6),1),f['id']))
S.sort(key=lambda q:q[2]); names=J('starnames.json')
bright=[]
for s in S:
    if s[2]<=1.6:
        n=names.get(str(s[4]),{}); bright.append([{'베가':'직녀성','알타이르':'견우성','아크투루스':'아르크투루스'}.get(n.get('ko'),n.get('ko')) or n.get('name'),s[0],s[1],s[2]])
L=[]
C={c['id']:c for c in J('constellations.json')['features']}
for f in J('constellations.lines.json')['features']:
    c=C[f['id']]; c['properties']['ko']={'고니자리':'백조자리','허큘리스자리':'헤르쿨레스자리'}.get(c['properties']['ko'],c['properties']['ko']); lines=[[[round(p[0]%360,1),round(p[1],1)] for p in l] for l in f['geometry']['coordinates']]; pts=[p for l in lines for p in l]
    if max(p[1] for p in pts)<-45: continue
    v=np.array([[math.cos(math.radians(b))*math.cos(math.radians(a)),math.cos(math.radians(b))*math.sin(math.radians(a)),math.sin(math.radians(b))] for a,b in pts]).mean(0); 
    L.append([c['properties']['ko'],int(f['properties']['rank']),round(math.degrees(math.atan2(v[1],v[0]))%360,1),round(math.degrees(math.asin(v[2]/np.linalg.norm(v))),1),[[x for p in l for x in p] for l in lines]])
js='/* 밝은 별, 별자리 선과 이름. d3-celestial 0.7.35 (© 2015 Olaf Frohn, BSD-3-Clause; LICENSE-d3-celestial.txt)에서 추렸다.\n   STARS: 적경, 적위, 등급, 색(B−V)이 이어진다. FIGURES: [이름, 중요도, 이름 자리(적경, 적위), 선(적경, 적위, …)] */\n'
js+='const STARS = '+json.dumps([x for s in S for x in s[:4]],separators=(',',':'))+';\nconst NAMED = '+json.dumps(bright,ensure_ascii=False,separators=(',',':'))+';\nconst FIGURES = '+json.dumps(L,ensure_ascii=False,separators=(',',':'))+';\n'
open(OUT+'stars.js','w',encoding='utf8').write(js); print(len(S),'stars',len(L),'figures',len(js)//1024,'KB'); print([b[0] for b in bright]); print([(l[0],l[1]) for l in L])
import shutil; shutil.copy('npm/package/LICENSE',OUT+'LICENSE-d3-celestial.txt')

# Milky Way, right ascension across (0 at the left), declination from 75 at the top to -60: a band round the plane of the galaxy, brightest towards its middle, with clouds and the dark rift in it
from scipy.ndimage import gaussian_filter
W,H=1024,384; a=np.radians((np.arange(W)+.5)/W*360)[None,:]; d=np.radians(75-(np.arange(H)+.5)/H*135)[:,None]; ap,dp,lp=map(math.radians,(192.859,27.128,122.932))
b=np.arcsin(np.sin(d)*math.sin(dp)+np.cos(d)*math.cos(dp)*np.cos(a-ap)); l=(lp-np.arctan2(np.cos(d)*np.sin(a-ap),np.sin(d)*math.cos(dp)-np.cos(d)*math.sin(dp)*np.cos(a-ap)))%(2*np.pi); b=np.degrees(b); l=np.degrees(l); c=np.minimum(l,360-l)
r=np.random.default_rng(4); xyz=[np.cos(d)*np.cos(a),np.cos(d)*np.sin(a),np.sin(d)*np.ones_like(a)]
from scipy.ndimage import map_coordinates
def noise(f,k):          # on the sphere, so there is no seam
    n=int(2*f)+4; v=np.random.default_rng(k).random((n,n,n)); return map_coordinates(v,[(q+1)*f+1 for q in xyz],order=1)
f1=sum(noise(f,k)*w for f,k,w in ((5,1,.4),(11,2,.28),(23,3,.18),(47,4,.14))); f2=sum(noise(f,k)*w for f,k,w in ((7,5,.45),(15,6,.33),(33,7,.22)))
wide=7+7*np.exp(-(c/34)**2); br=.34+.66*np.exp(-(c/42)**2)+.30*np.exp(-((l-78)/16)**2); band=np.exp(-(np.abs(b+1.0)/wide)**1.5)*br*(.35+1.3*f1)
rift=np.exp(-((b-1.2+6*(f2-.5))/(2.2+2.2*np.exp(-(c/40)**2)))**2)*np.clip((f2-.36)*4,0,1)*np.clip((100-np.minimum(c,110))/40,0,1); m=np.clip(band*(1-.72*rift),0,1); m=gaussian_filter(m,1.0)
Image.fromarray((np.clip(m*1.05,0,1)*255).astype(np.uint8)).save('raw/mw.png'); Image.fromarray((np.clip(m*1.05,0,1)*255).astype(np.uint8)).save('out/mw.png')
# the face of the moon, as the earth sees it (NASA, CGI Moon Kit): half of the map, on a ball
t=np.asarray(Image.open('raw/moon.jpg').convert('L')).astype(float); N=256; y,x=np.mgrid[0:N,0:N]; x=(x+.5)/N*2-1; y=1-(y+.5)/N*2; q=np.sqrt(np.clip(1-x*x-y*y,0,1)); lat=np.arcsin(np.clip(y,-1,1)); lon=np.arctan2(x,q); h,w=t.shape
f=map_coordinates(t,[(.5-lat/np.pi)*h,(.5+lon/(2*np.pi))*w],order=1,mode='nearest'); f=np.where(x*x+y*y<=1.03,f,0); lo,hi=np.percentile(f[x*x+y*y<.95],[1,99]); f=np.clip((f-lo)/(hi-lo),0,1)*.78+.22; Image.fromarray((f*255).astype(np.uint8)).save('raw/moonface.png')
