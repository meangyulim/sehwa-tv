# From the renders to what the page needs. python glass.py <folder with day, night, mask, dist .exr> <out folder>
import bpy,sys,numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter,zoom
from scipy.signal import fftconvolve
T,O=sys.argv[1]+'/',sys.argv[2]+'/'
def load(n):
    i=bpy.data.images.load(T+n+'.exr'); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1]
day,night,mask,dist=[load(n) for n in ('day','night','mask','dist')]; A=day[...,3:]; W,H=day.shape[1],day.shape[0]
def disc(r): y,x=np.mgrid[-int(r)-2:int(r)+3,-int(r)-2:int(r)+3]; d=np.hypot(x,y); k=np.clip(r+.5-d,0,1)*(1+.35*np.clip(d/r,0,1)**6); return k/k.sum()
def blur(a,r): p=int(r)+4; a=np.pad(a,((p,p),(p,p),(0,0)),'edge'); return np.stack([fftconvolve(a[...,i],disc(r),'same') for i in range(a.shape[2])],-1)[p:-p,p:-p]
def small(a,w): h=round(w*H/W); i=[np.asarray(Image.fromarray(a[...,k].astype('f4')).resize((w,h),Image.BOX)) for k in range(a.shape[2])]; return np.stack(i,-1)
def save(a,n,q=84): Image.fromarray((np.clip(a,0,1)*255+.5).astype('u1')).save(O+n,quality=q,method=6)
root=lambda a:np.sqrt(np.clip(a,0,1))
# air between here and there: farther things are paler; what is behind the sky's edge takes the colour of the haze, the page paints the sky itself
d=np.where(A>0,dist[...,:1]/np.maximum(A,1e-3),9); air=1-np.exp(-np.maximum(d-.06,0)*1.25); air=np.minimum(air,.62); D=day[...,:3]/np.maximum(A,1e-3); D=np.where(A>0,D,0)
save(root(D*A),'day.webp',86); M=np.concatenate([mask[...,:1],mask[...,1:2],1-A],-1); M[...,0]*=np.where(d[...,0]>.45,.25,1); save(M,'mask.webp',88)
R=27*W/1920; soft=blur(np.concatenate([D*A,M,air*A,np.clip(d,0,1)],-1),R); save(root(small(soft[...,:3],480)),'day2.webp',90); save(small(soft[...,3:6],480),'mask2.webp',90)
save(small(np.concatenate([soft[...,6:7],soft[...,7:8]*0,soft[...,6:7]*0],-1),480),'far2.webp',90)
far=np.concatenate([np.clip(air*A,0,1),np.where(A>0,np.clip(d*4,0,1),1),A*0],-1); save(small(far,960),'far.webp',88)
N=night[...,:3]*1.; save(root(np.minimum(N,1.4)/1.4),'night.webp',86); halo=gaussian_filter(np.minimum(N,30),(60,60,0)); B=blur(np.minimum(N,26),R*1.05); B=1-np.exp(-(B*2.1+halo*.45)); save(root(small(B,960)),'night2.webp',88)
