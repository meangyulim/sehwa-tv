# the engraving of the bowl: hour lines and the lines of the solar terms, thrown through the centre of the sphere. Azimuthal: middle = straight down, edge = rim
import numpy as np, json
from PIL import Image
N=4096; R=np.pi/180; phi=37.502*R; eps=23.4393*R
y,x=np.mgrid[0:N,0:N].astype(np.float32); x=(x+.5)/N*2-1; y=1-(y+.5)/N*2
r=np.hypot(x,y); th=np.minimum(r,1.02)*np.pi/2; a=np.arctan2(y,x)
d=np.stack([np.sin(th)*np.cos(a),np.sin(th)*np.sin(a),-np.cos(th)],-1); s=-d                    # x east, y north, z up; s: where the sun stands
pole=np.array([0,np.cos(phi),np.sin(phi)]); mer=np.array([0,-np.sin(phi),np.cos(phi)])
de=np.arcsin(np.clip(s@pole,-1,1)); H=np.arctan2(-s[...,0],s@mer)/R                             # hour angle, west positive
D=de/R; cd=np.cos(de)
px=90/(N/2)                                                                                     # degrees in a texel
def line(dist,w): return np.clip((w/2-dist)/px+.5,0,1)
inside=np.clip((23.4393+.18-np.abs(D))/px+.5,0,1)*(np.abs(H)<90.3)
m=np.zeros((N,N),np.float32)
for k in range(-24,25):                                                                         # a quarter of an hour = 3.75 degrees
    h=k*3.75; w=.62 if k%8==0 else .36 if k%4==0 else .17; m=np.maximum(m,line(cd*np.abs(H-h),w)*inside)
terms=[]
for k in range(13):
    l=(270+15*k)*R; t=np.arcsin(np.sin(eps)*np.sin(l))/R; terms.append(t); w=.62 if k in(0,6,12) else .36 if k%2==0 else .2; m=np.maximum(m,line(np.abs(D-t),w)*(np.abs(H)<90.3))
m*=r<1.0
Image.fromarray((m*255).astype('uint8')).save('lines.png')
# where the lines meet the rim
def rim(H,de): s=np.cos(de)*np.cos(H)*mer+np.sin(de)*pole+np.cos(de)*np.sin(H)*np.array([-1,0,0]); return -s
out={'hours':[],'terms':[]}
for h,c in zip(range(-90,91,30),'卯辰巳午未申酉'):
    H0=h*R; de0=np.arctan(-np.cos(H0)/np.tan(phi)); p=rim(H0,de0); out['hours'].append([c,float(np.arctan2(p[1],p[0])/R)])
for k,(m1,e1) in enumerate(zip(['冬至','大寒','雨水','春分','穀雨','小滿','夏至'],['冬至','小雪','霜降','秋分','處暑','大暑','夏至'])):
    de0=terms[k*2]*R; H0=np.arccos(-np.tan(phi)*np.tan(de0))
    for c,h in ((m1,-H0),(e1,H0)): p=rim(h,de0); out['terms'].append([c,float(np.arctan2(p[1],p[0])/R)])
json.dump(out,open('rim.json','w'),ensure_ascii=False); print(out)
