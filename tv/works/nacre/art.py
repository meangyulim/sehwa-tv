# the inlay: every piece of shell is cut by itself and has a direction of its own. Sheets: R how much shell, G its direction (half a turn = 0..1), B 0 shell, 1 red lacquer
import numpy as np, sys
from PIL import Image, ImageDraw
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
K=3; W,H=2346,1080; rng=np.random.default_rng(5); TAU=2*np.pi
class Sheet:
    def __init__(s,w,h,cx=0,cy=0): s.w,s.h,s.cx,s.cy=w,h,cx,cy; s.m=Image.new('L',(w*K,h*K),0); s.o=Image.new('L',(w*K,h*K),0); s.r=Image.new('L',(w*K,h*K),0); s.D=[ImageDraw.Draw(q) for q in (s.m,s.o,s.r)]
    def pts(s,p): return [((x+s.cx)*K,(y+s.cy)*K) for x,y in p]
    def piece(s,p,a,red=0,on=255):
        q=s.pts(p); v=int((a/np.pi%1)*255)
        s.D[0].polygon(q,fill=on); s.D[1].polygon(q,fill=v); s.D[2].polygon(q,fill=255*red)
    def cut(s,p): q=s.pts(p); [d.polygon(q,fill=0) for d in s.D]
    def shards(s,mask,cell,dirs,gap=1.0,x0=0,y0=0,spread=.35,red=0):                             # a larger form, broken into small pieces as the craftsmen do; mask: array at K times the size, its corner at x0,y0
        h,w=mask.shape; ys,xs=np.nonzero(mask>.5)
        if not len(xs): return
        n=max(1,int(len(xs)/(cell*K)**2*1.25)); i=rng.choice(len(xs),n,replace=False); sx,sy=xs[i].astype(float),ys[i].astype(float)
        for _ in range(3): j=cKDTree(np.stack([sx,sy],1)).query(np.stack([xs,ys],1))[1]; c=np.maximum(np.bincount(j,minlength=n),1); sx=np.bincount(j,xs,n)/c*.72+sx*.28; sy=np.bincount(j,ys,n)/c*.72+sy*.28
        T=cKDTree(np.stack([sx,sy],1)); d,j=T.query(np.stack([xs,ys],1),k=min(2,n)); 
        if n>1: keep=(d[:,1]-d[:,0])>gap*K*.9; j=j[:,0]
        else: keep=np.ones(len(xs),bool); j=j.ravel()
        a=(dirs(sx/K+x0,sy/K+y0)+rng.normal(size=n)*spread)/np.pi%1; X=xs+int((x0+s.cx)*K); Y=ys+int((y0+s.cy)*K); ok=keep&(X>=0)&(X<s.w*K)&(Y>=0)&(Y<s.h*K)
        for im,val in ((s.m,mask[ys,xs][ok]*255),(s.o,a[j][ok]*255),(s.r,np.full(ok.sum(),255*red))):
            q=np.array(im); q[Y[ok],X[ok]]=val; im.paste(Image.fromarray(q.astype('u1')))
        s.D=[ImageDraw.Draw(q) for q in (s.m,s.o,s.r)]
    def strip(s,p,w,seg=26,gap=1.4,red=0,taper=None,jit=.10):                                    # a line of narrow strips, laid end to end
        p=np.asarray(p,float); L=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]
        if L[-1]<2: return
        at=lambda t:np.array([np.interp(t,L,p[:,0]),np.interp(t,L,p[:,1])]); t=0
        while t<L[-1]-.5:
            e=min(L[-1],t+seg*rng.uniform(.7,1.3)); m=max(2,int((e-t)/5)+1); u=np.linspace(t,max(t+.5,e-gap),m); q=np.array([at(k) for k in u]); d=np.gradient(q,axis=0) if m>1 else np.array([[1,0]]); d/=np.hypot(*d.T)[:,None]+1e-6; nrm=np.stack([-d[:,1],d[:,0]],1)
            ww=(w if taper is None else np.array([max(.25,taper(k/L[-1]))*w for k in u])[:,None])/2; mid=d[len(d)//2]; s.piece(np.r_[q+nrm*ww,(q-nrm*ww)[::-1]],np.arctan2(mid[1],mid[0])+rng.normal()*jit,red); t=e
    def save(s,f,size=None,q=90):
        a=[np.asarray(i).reshape(s.h*K//1,s.w*K).astype('f4')/255 for i in (s.m,s.o,s.r)]; box=lambda x:x.reshape(s.h,K,s.w,K).mean((1,3)); m=box(a[0]); w=np.maximum(m,1e-3)
        c=box(np.cos(a[1]*TAU)*a[0])/w; n=box(np.sin(a[1]*TAU)*a[0])/w; r=box(a[2]*a[0])/w                                    # directions are averaged as directions
        k=gaussian_filter(m,1.2)+1e-3; c2=gaussian_filter(c*m,1.2)/k; n2=gaussian_filter(n*m,1.2)/k; c=np.where(m>.02,c,c2); n=np.where(m>.02,n,n2)
        out=np.stack([m,c*.5+.5,n*.5+.5],-1); im=Image.fromarray((np.clip(out,0,1)*255+.5).astype('u1')); 
        if size: im=im.resize(size,Image.LANCZOS)
        im.save(f,quality=q,method=6); return im
def arc(cx,cy,r,a0,a1,n=40): t=np.linspace(a0,a1,n); return np.stack([cx+r*np.cos(t),cy+r*np.sin(t)],1)
def noise1(x,seed,scales): q=np.random.default_rng(seed); return sum(a*np.interp(x/s%64,np.arange(65),np.r_[(v:=q.normal(size=64)),v[:1]]) for s,a in scales)
def smooth_line(p,n=60):
    from scipy.interpolate import CubicSpline
    p=np.asarray(p,float); t=np.r_[0,np.cumsum(np.hypot(*np.diff(p,axis=0).T))]; u=np.linspace(0,t[-1],n); return np.stack([CubicSpline(t,p[:,0])(u),CubicSpline(t,p[:,1])(u)],1)
