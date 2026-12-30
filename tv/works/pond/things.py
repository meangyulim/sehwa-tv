"""What lies on and in the water. Output: things.webp (1024 x 1024 RGBA): four lily leaves, two lotus flowers from above, petals, maple and ginkgo leaves; light.webp (512, tileable): the net of light on the bottom (R) and the slope of the water surface (G,B)"""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, map_coordinates as mc
rng=np.random.default_rng(5); K=2; N=1024*K; TAU=2*np.pi
img=np.zeros((N,N,3),'f4'); al=np.zeros((N,N),'f4'); S=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
n0=G(rng.standard_normal((N,N)).astype('f4'),14,mode='wrap'); n0/=n0.std(); n1=G(rng.standard_normal((N,N)).astype('f4'),3,mode='wrap'); n1/=n1.std()
def field(x,y,w,h): sl=np.s_[y*K:(y+h)*K,x*K:(x+w)*K]; yy,xx=np.mgrid[0:h*K,0:w*K].astype('f4'); return sl,(xx/K-w/2+.25),(yy/K-h/2+.25)
def put(sl,c,a): img[sl]=np.where((a+al[sl]>0)[...,None],(c*a[...,None]+img[sl]*(al[sl]*(1-a))[...,None])/np.maximum(a+al[sl]*(1-a),1e-4)[...,None],img[sl]); al[sl]=a+al[sl]*(1-a)
# leaves of the lotus and the water lily, from above
for (x,y,r,notch,seed,tone) in ((0,0,150,.0,1,0),(304,0,150,.32,2,1),(0,304,116,.36,3,2),(240,304,96,.0,4,0)):
    sl,X,Y=field(x,y,int(r*2+4),int(r*2+4)); a=np.arctan2(Y,X); q=np.hypot(X,Y); wav=1-.030*(1+np.cos(a*7+seed*2))-.020*(1+np.sin(a*11+seed)); R=(r-2)*wav; t=q/R; m=np.clip((R-q)*K*.8+.5,0,1)
    if notch: m*=np.clip((np.abs(a)-notch*(.25+.75*t))*q*K*.8+.5,0,1)
    k=19 if not notch else 16; v=np.abs(((a/TAU*k+.5)%1)-.5)*TAU/k*q; fork=np.abs(((a/TAU*k*2+.5)%1)-.5)*TAU/k/2*q; vein=np.exp(-(v/(1.9-1.0*t))**2)+.55*np.exp(-(fork/1.1)**2)*S(.55,.75,t); net=.5+.5*n1[sl]*.4
    base=np.array([[.115,.27,.115],[.10,.235,.085],[.155,.26,.075]][tone]); c=base*(1+.10*n0[sl]+.05*n1[sl])[...,None]; fold=np.cos((a/TAU*k)*TAU)*.10*S(.1,.6,t); c=c*(1+fold-.10*np.sin(a+2.2)*t)[...,None]; c=c+vein[...,None]*np.array([.12,.15,.055])*.8; c=c*(1-.28*S(.0,.12,.14-t))[...,None]; c=c+np.exp(-(t/.05)**2)[...,None]*np.array([.30,.33,.16]); c=c+S(.955,1.,t)[...,None]*np.array([.12,.10,.03]); 
    if notch: c=c+S(.90,1,t)[...,None]*np.array([.12,.0,.0])
    for _ in range(9 if not notch else 5):                                                                          # drops of water on it
        da,dr,rr=rng.uniform(0,TAU),r*rng.uniform(.12,.8),rng.uniform(2.,5.4); X2,Y2=X-dr*np.cos(da),Y-dr*np.sin(da); d=np.hypot(X2,Y2); b=np.clip((rr-d)*K+.5,0,1); sh=np.exp(-((np.hypot(X2-rr*.35,Y2-rr*.35)-rr)/2.0)**2)*(1-b); c=c*(1-.35*sh)[...,None]; g=b*(.10+.55*S(-.2,1.,(X2+Y2)/rr/1.4)); c=c+g[...,None]*np.array([.40,.50,.36])*.6+(b*S(1.5,.4,np.hypot(X2+rr*.38,Y2+rr*.38)))[...,None]*.95
    put(sl,np.clip(c,0,1),m)
# lotus flowers from above
for (x,y,R0,seed) in ((612,0,150,1),(612,304,112,2)):
    sl,X,Y=field(x,y,int(R0*2+4),int(R0*2+4)); q=np.hypot(X,Y); a=np.arctan2(Y,X)
    for ring,(cnt,l,wd,li) in enumerate(((9,1.,.30,.70),(9,.86,.29,.82),(8,.66,.25,.92),(7,.45,.19,1.))):
        for i in range(cnt):
            an=TAU*(i+.5*(ring%2)+.1*rng.normal())/cnt+seed*.4+ring*.17; L=R0*.98*l*rng.uniform(.93,1.02); u=(X*np.cos(an)+Y*np.sin(an))/L; w=(-X*np.sin(an)+Y*np.cos(an))/(R0*wd); e=np.sqrt(np.maximum(np.clip(u,0,1)**.62*(1-np.clip(u,0,1)**3.4),0))*1.02; ins=(e-np.abs(w)); m=np.clip(ins*R0*wd*K*.8+.4,0,1)*(u>0)*(u<1)
            z=np.clip(np.abs(w)/np.maximum(e,1e-3),0,1); tip=S(.42,1.,u); col=np.array([.93,.80,.80])*(1-tip[...,None])+np.array([.86,.33,.47])*tip[...,None]; col=col*(li*(.80+.20*(1-z**2)))[...,None]; col*=(1-.10*(.5+.5*np.cos(w/np.maximum(e,.05)*26))*S(.1,.5,u))[...,None]; col*=(1-.45*S(.30,.0,u))[...,None]; col*=(1+.08*np.cos(an-2.4))
            sh=np.clip((e*1.12+.03-np.abs((-(X-3)*np.sin(an)+(Y-4)*np.cos(an))/(R0*wd)))*9,0,1)*(u>0.02)*(u<1.03); img[sl]*= (1-.22*sh*(1-m)*al[sl])[...,None]; put(sl,np.clip(col,0,1),m)
    for i in range(70): an,rr=rng.uniform(0,TAU),R0*rng.uniform(.17,.31); d=np.hypot(X-rr*np.cos(an),Y-rr*np.sin(an)); put(sl,np.ones(X.shape+(3,))*np.array([.90,.62,.13])*rng.uniform(.75,1.05),np.clip((R0*.020-d)*K+.5,0,1))
    c=np.ones(X.shape+(3,))*np.array([.66,.68,.20]); c*= (1-.25*S(.6,1.,q/(R0*.15)))[...,None]
    for i in range(9): an=TAU*i/8; rr=0 if i==8 else R0*.092; c*=(1-.55*S(R0*.022,R0*.012,np.hypot(X-rr*np.cos(an),Y-rr*np.sin(an))))[...,None]
    put(sl,c,np.clip((R0*.15-q)*K+.5,0,1))
# cherry petals, 4 of 60 x 60
for i in range(4):
    sl,X,Y=field(8+i*68,545,60,60); u=(Y+25)/50; w=X/25; e=np.sqrt(np.clip(np.sin(np.pi*np.clip(u,0,1)**.80),0,1))*.80*(1-.10*i/3); cut=S(.0,.09,1-u-.13*np.exp(-(w/.13)**2)); m=np.clip((e-np.abs(w))*25*K*.8+.5,0,1)*(u>0)*(u<1)*(cut>.02); c=np.array([.99,.86,.89])*(1-S(.55,.0,u)[...,None])+np.array([.95,.60,.70])*S(.55,.0,u)[...,None]; c=c*(.86+.14*np.cos(w*2.2+i)+.03*np.cos(w*34))[...,None]; put(sl,np.clip(c,0,1),m)
# maple leaves, 3 of 150 x 150: seven pointed lobes with teeth
for i,(col1,col2) in enumerate((((.78,.10,.045),(.52,.035,.03)),((.88,.30,.05),(.72,.10,.035)),((.86,.50,.09),(.80,.24,.05)))):
    sl,X,Y=field(8+i*158,600,150,150); Y=Y-12; m=np.zeros_like(X); vein=np.zeros_like(X)
    for j,(an,l) in enumerate(((-90,68),(-52,62),(-128,62),(-14,49),(-166,49),(24,29),(156,29))):
        an=np.radians(an+rng.normal()*3); L=l*rng.uniform(.95,1.05); u=(X*np.cos(an)+Y*np.sin(an))/L; w=(-X*np.sin(an)+Y*np.cos(an)); uu=np.clip(u,0,1); e=L*.235*np.sin(np.pi*uu**.62)**.9*(1-uu**5); saw=((uu*11)%1); e=e*(1+.17*(saw-.5)); m=np.maximum(m,np.clip((e-np.abs(w))*K*.8+.5,0,1)*(u>-.02)*(u<1)); vein=np.maximum(vein,np.exp(-(w/(1.5-1.1*uu))**2)*(u>0)*(u<.97)); s2=np.abs(np.abs(w)-(uu*L*1.0%9)*.7); vein=np.maximum(vein,.35*np.exp(-(s2/.8)**2)*(u>.12)*(u<.9)*(np.abs(w)<e))
    q=np.hypot(X,Y); t=S(8,64,q); c=np.array(col1)*(1-t[...,None])+np.array(col2)*t[...,None]; c=c*(1+.10*n0[sl])[...,None]; c=c+vein[...,None]*np.array([.22,.13,.05]); put(sl,np.clip(c,0,1),m); st=np.clip((1.5-np.abs(X-2*np.sin(Y/14)))*K+.5,0,1)*(Y>0)*(Y<58); put(sl,np.ones(X.shape+(3,))*np.array([.45,.10,.05]),st)
# ginkgo, 2 of 120
for i in range(2):
    sl,X,Y=field(490+i*128,610,120,120); Y=Y-34; q=np.hypot(X,Y); a=np.arctan2(X,-Y); R=66*(1-.06*np.cos(a*9+i))*(1-.30*np.exp(-((a-.05)/.05)**2)); m=np.clip((R-q)*K+.5,0,1)*np.clip((.98-.10*np.cos(q/9)-np.abs(a))*q*K+.5,0,1)*S(1,5,q); c=np.array([.93,.68,.10])*(1+.10*np.cos(a*46)*S(10,40,q)+.06*n0[sl]-.12*S(54,66,q))[...,None]; put(sl,np.clip(c,0,1),m); put(sl,np.ones(X.shape+(3,))*np.array([.75,.60,.16]),np.clip((1.3-np.abs(X))*K+.5,0,1)*(Y>-3)*(Y<24))
P=np.concatenate([img*al[...,None],al[...,None]],2).reshape(1024,K,1024,K,4).mean((1,3)); A=P[...,3]; C=P[...,:3]/np.maximum(A,1e-3)[...,None]
from scipy.ndimage import distance_transform_edt as D
ix=D(A<.02,return_distances=False,return_indices=True); C=C[ix[0],ix[1]]; out=np.concatenate([np.clip(C,0,1)**(1/2.2),A[...,None]],2); Image.fromarray((out*255+.5).astype('u1'),'RGBA').save('things.webp',quality=86,alpha_quality=92,method=6,exact=True)
bg=np.array([.12,.20,.20]); Image.fromarray(((out[...,:3]*out[...,3:]+bg*(1-out[...,3:]))*255).astype('u1')).save('things_look.png')
# light through a moving surface: rays through a tileable surface of waves, gathered on the bottom
n=512; q=2048; h=np.zeros((q,q),'f8'); y,x=np.mgrid[0:q,0:q]/q*TAU
for kx in range(-9,10):
    for ky in range(-9,10):
        k=np.hypot(kx,ky)
        if 1.5<k<9.2: h+=rng.normal()*k**-1.75*np.cos(kx*x+ky*y+rng.uniform(0,TAU))
h/=h.std(); gy,gx=[np.roll(h,-1,i)-np.roll(h,1,i) for i in (0,1)]; s=np.hypot(gx,gy).std(); f=18.0; X=(np.arange(q)[None,:]-f*gx/s*1.1)%q; Y=(np.arange(q)[:,None]-f*gy/s*1.1)%q; H=np.bincount(((Y/4).astype(int)%n*n+(X/4).astype(int)%n).ravel(),minlength=n*n).reshape(n,n)/16.; H=G(H,.9,mode='wrap'); H=np.clip((H-.35)/3.2,0,1)**.62
g=lambda a:np.clip(.5+a.reshape(n,4,n,4).mean((1,3))/s*.17,0,1); Image.fromarray((np.stack([H,g(gx),g(gy)],-1)*255+.5).astype('u1')).save('light.webp',quality=90,method=6); Image.fromarray((H*255).astype('u1')).save('light_look.png')
import os; print(os.path.getsize('things.webp'),os.path.getsize('light.webp'))
