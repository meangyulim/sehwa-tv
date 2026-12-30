# the shade of a tree, as it falls on stone: R with leaves, G bare branches, B soft noise. Tiles
import numpy as np
from PIL import Image, ImageDraw
rng=np.random.default_rng(11); N=1024; K=2; M=N*K
def disc(img,r):                                                                                 # every gap becomes a round picture of the sun
    y,x=np.mgrid[0:N,0:N]; d=np.hypot(np.minimum(x,N-x),np.minimum(y,N-y)); k=np.clip(r-d+.5,0,1); return np.fft.irfft2(np.fft.rfft2(img)*np.fft.rfft2(k/k.sum()),(N,N))
def wrap(draw,pts,**k):
    p=np.asarray(pts); 
    for ox in (-M,0,M):
        for oy in (-M,0,M):
            q=p+[ox,oy]
            if q[:,0].max()<0 or q[:,1].max()<0 or q[:,0].min()>M or q[:,1].min()>M: continue
            draw(q)
im=Image.new('L',(M,M),0); D=ImageDraw.Draw(im); br=Image.new('L',(M,M),0); B=ImageDraw.Draw(br); tips=[]
def limb(p,a,l,w,n):
    q=[p]; 
    for i in range(6): a+=rng.normal()*.10; p=p+np.array([np.cos(a),np.sin(a)])*l/6; q.append(p)
    q=np.array(q)
    for i in range(6): 
        ww=max(1,int(w*(1-.06*i)*(min(1,(i+.4)/5) if n==6 else 1))); wrap(None and 0 or (lambda s,ww=ww:B.line([tuple(s[0]),tuple(s[1])],fill=255,width=ww)),q[i:i+2])
    if n==0 or w<2: tips.append((p,a)); return
    for s in ([-1,1] if rng.random()<.85 else [-1,1,.2]): limb(p,a+s*rng.uniform(.28,.75),l*rng.uniform(.66,.86),w*rng.uniform(.58,.74),n-1)
    if rng.random()<.7: limb(q[3],a+rng.choice([-1,1])*rng.uniform(.6,1.1),l*.55,w*.42,max(0,n-2))
for p,a in (((200,300),.5),((1300,1500),2.6),((1100,250),1.9),((300,1500),-.6)): limb(np.array(p,float),a,430,22,6)
def leaf(p,a,s): t=np.linspace(0,1,9); w=np.sin(np.pi*t**.8)*.26; up=np.stack([t,w],1); lo=np.stack([t[::-1],-w[::-1]],1); q=np.concatenate([up,lo])*s; c,sn=np.cos(a),np.sin(a); q=q@np.array([[c,sn],[-sn,c]])+p; wrap(lambda z:D.polygon([tuple(v) for v in z],fill=255),q)
for p,a in tips:
    
    if rng.random()<.5: continue
    for k in range(3): leaf(p+rng.normal(size=2)*34,a+rng.normal()*1.0,rng.uniform(34,66))
lv=np.maximum(np.asarray(im),np.asarray(br)).reshape(N,K,N,K).mean((1,3))/255; b=np.asarray(br).reshape(N,K,N,K).mean((1,3))/255
L=1-(.55*disc(lv,7)+.45*disc(lv,15)); G=1-(.6*disc(b,3.5)+.4*disc(b,9)); L=np.clip((L-.12)/.80,0,1); 
f=np.fft.rfft2(rng.normal(size=(N,N))); ky=np.fft.fftfreq(N)[:,None]*N; kx=np.fft.rfftfreq(N)[None]*N; k=np.hypot(kx,ky); k[0,0]=1; n=np.fft.irfft2(f*k**-1.6*(k>1.5),(N,N)); n=np.clip(.5+n/n.std()*.2,0,1)
Image.fromarray((np.stack([L,G,n],-1)*255).astype('u1')).save('../../../themes/dial/shade.webp',quality=84); Image.fromarray((np.stack([L,G,n],-1)*255).astype('u1')).save('shade.png'); print('light through leaves',L.mean(),'branches',G.mean())
Image.fromarray(np.concatenate([(q*255).astype('u1') for q in (L,G,n)],1)).resize((1800,600)).save('a.png')
