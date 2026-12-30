# paving in rings around the dial: height, colour, moss. x,y from -5.2..5.2 (wide) and -3.4..3.4
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, zoom
rng=np.random.default_rng(7); W,H=6240,4080; X=5.2; Y=3.4
x=((np.arange(W)+.5)/W*2-1)*X; y=(1-(np.arange(H)+.5)/H*2)*Y; x,y=np.meshgrid(x.astype('f4'),y.astype('f4')); r=np.hypot(x,y); a=np.arctan2(x,y)
def noise(s,seed,o=5):
    q=np.random.default_rng(seed); out=np.zeros((H,W),'f4'); amp=1; 
    for k in range(o):
        n=max(2,int(H/s*2**k)); m=int(n*W/H)+3; 
        if n>H: break
        z=zoom(q.normal(size=(n+3,m)).astype('f4'),(H/n,W/(m-3)),order=1)[:H,:W]; out+=amp*z; amp*=.55
    return out/out.std()
wob=noise(700,1,3)*.006; rr=r+wob; aa=a+noise(600,2,3)*.004/np.maximum(r,.6)
edge=np.array([0,1.02,1.62,2.22,2.86,3.54,4.26,5.02,5.8,6.6]); count=[1,10,16,24,32,38,44,52,60,68]
i=np.clip(np.searchsorted(edge,rr.ravel(),side='right').reshape(rr.shape)-1,0,len(edge)-1)
n=np.array(count)[i]; off=np.array([0,.5,.0,.5,.25,.6,.1,.45,.3,.7])[i]; t=aa/(2*np.pi)*n+off; j=np.floor(t); ft=t-j
lo=edge[i]; hi=np.append(edge,7.4)[i+1]
d=np.minimum(np.minimum(rr-lo,hi-rr),np.minimum(ft,1-ft)*2*np.pi*r/n); d=np.where(i==0,hi-rr,d)          # to the nearest joint
key=(i*97+(j%n)).astype(int); tone=rng.normal(size=int(key.max())+1).astype('f4'); warm=rng.normal(size=int(key.max())+1).astype('f4'); lift=rng.normal(size=int(key.max())+1).astype('f4'); tx=rng.normal(size=int(key.max())+1).astype('f4'); ty=rng.normal(size=int(key.max())+1).astype('f4')
grain=noise(9,3,3); speck=noise(5,4,2); big=noise(900,5,4); mid=noise(120,6,4)
round_=1-np.exp(-np.maximum(d-.007,0)/.012)
hgt=.030*round_+.0035*lift[key]+(tx[key]*(x-0)+ty[key]*y)*0+.0016*mid*round_+.0004*grain*round_
moss=np.clip((.015+.009*mid+.009*big-d)/.012,0,1)*np.clip(.55+.5*big,0,1); hgt+=moss*(.012+.004*speck)
stone=np.stack([.50+.034*tone[key]+.012*warm[key],.482+.034*tone[key],.452+.034*tone[key]-.014*warm[key]],-1)
stone*=(1+.055*grain+.05*np.minimum(speck,0)+.05*mid+.05*big)[...,None]; stain=np.clip(big*.5+mid*.4-.6,0,1)[...,None]; stone*=1-.22*stain
joint=np.array([.155,.140,.115],'f4'); k=np.clip((d-.005)/.007,0,1)[...,None]; col=joint*(1-k)+stone*k
green=np.stack([.150+.028*speck,.172+.030*speck,.088+.014*speck],-1); col=col*(1-moss[...,None])+green*moss[...,None]
# the round stone with the emblem lies in front, at (0,-1.40)
med=np.asarray(Image.open('medal.png').convert('L').resize((680,680),Image.LANCZOS)).astype('f4')/255; MR=.325; cy=-1.40; q=np.hypot(x,y-cy); u=(x/MR+1)/2*679; v=(1-(y-cy)/MR)/2*679
ins=q<MR; from scipy.ndimage import map_coordinates; e=np.zeros_like(x); e[ins]=map_coordinates(med,[v[ins],u[ins]],order=1)
D=.362-q; dd=np.clip(D/.007,0,1); disk=q<.362; base=(np.array([.105,.112,.125],'f4')*(1+.05*grain+.06*mid)[...,None]); col=np.where(disk[...,None],joint*(1-dd[...,None])+base*dd[...,None],col); hgt=np.where(disk,.030*(1-np.exp(-np.maximum(D-.004,0)/.010))+.0003*grain*(1-G(e,3)),hgt); moss=np.where(disk,0,moss)
np.savez_compressed('ground.npz',e=(e*255).astype('u1')); hgt=(hgt-hgt.min()); print('height',hgt.max()); Image.fromarray((np.clip(hgt/.06,0,1)*65535).astype('uint16')).save('g_h.png'); Image.fromarray((np.clip(col,0,1)**(1/2.2)*255).astype('u1')).save('g_c.png'); Image.fromarray((e*255).astype('u1')).save('g_e.png')
