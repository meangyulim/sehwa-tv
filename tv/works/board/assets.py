# the slate: where it was wiped (board.webp), and its tooth, which takes the chalk (tooth.webp)
import numpy as np, sys
from PIL import Image
from scipy.ndimage import gaussian_filter, map_coordinates
out=sys.argv[1]; r=np.random.default_rng(5); W,H=1920,1080
def noise(s,wrap=False): g=gaussian_filter(r.standard_normal((H,W)),s,mode='wrap'); return g/g.std()
Y,X=np.mgrid[0:H,0:W].astype(float); b=np.zeros((H,W))
b+=.55*noise((90,160))+.35*noise((30,70))
# the eraser: broad sweeps in arcs, each with fine streaks along its way and a rim of dust
for i in range(46):
    cx=r.uniform(-.1,1.1)*W; cy=r.uniform(-.1,1.1)*H; R=r.uniform(500,1500); a=r.uniform(-.5,.5)+(np.pi/2 if r.random()<.5 else -np.pi/2); ox,oy=cx-R*np.cos(a),cy-R*np.sin(a); d=np.hypot(X-ox,Y-oy)-R; t=(np.arctan2(Y-oy,X-ox)-a+np.pi)%(2*np.pi)-np.pi; w=r.uniform(38,58); L=r.uniform(.18,.5)
    line=gaussian_filter(r.standard_normal(400),1.2); line/=line.std(); s=np.interp(d,np.linspace(-w,w,400),line,left=0,right=0); m=np.clip((w-np.abs(d))/5,0,1)*np.clip((L-np.abs(t))/.09,0,1); rim=np.exp(-((np.abs(d)-w)/4.5)**2)*np.clip((L-np.abs(t))/.09,0,1)
    b=b*(1-.34*m)+m*(.20*s+r.uniform(-.25,.35))+rim*.34
# what was written yesterday and will not quite go
from PIL import ImageDraw
g=Image.new('L',(W,H),0); D=ImageDraw.Draw(g)
for i in range(70):
    x,y=r.uniform(0,W),r.uniform(0,H); p=[(x,y)]; a=r.uniform(0,6.28)
    for k in range(r.integers(14,60)): a+=r.normal(0,.35); x+=9*np.cos(a); y+=9*np.sin(a); p.append((x,y))
    D.line(p,fill=int(r.uniform(60,160)),width=4)
b+=gaussian_filter(np.asarray(g)/255.,2.4)*.8; b+=.10*noise((1.2,1.2))+.10*noise((9,.8))
b=(b-b.mean())/b.std(); Image.fromarray(np.clip(112+30*b,0,255).astype('u1')).save(out+'/board.webp',quality=72)
n=512; f=lambda s:(lambda g:g/g.std())(gaussian_filter(r.standard_normal((n,n)),s,mode='wrap')); t=.62*f(.75)+.50*f(1.5)+.30*f((.8,3.))+.22*f(6); t=(t-t.min())/(t.max()-t.min()); u=np.sort(t.ravel()); t=np.interp(t,u,np.linspace(0,1,u.size))      # every height equally often
Image.fromarray((t*255).astype('u1')).save(out+'/tooth.webp',quality=92)
