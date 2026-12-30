"""Six koi seen from above, straight, looking to the right: kohaku, sanke, showa, tancho, ogon, asagi. Output koi.webp (RGBA, 2048 x 2016, a fish in every 1024 x 336 field... two columns of three), colour not premultiplied. The page bends them."""
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter as G, distance_transform_edt as D
W,H,K=1024,400,2; w,h=W*K,H*K
Y,X=np.mgrid[0:h,0:w].astype('f4'); u=(X/w); v=(Y-h/2)/K                      # u along the picture, v pixels across
S=lambda a,b,x:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
def noise(seed,sx,sy):
    r=np.random.default_rng(seed); n=G(r.standard_normal((h//4,w//4)).astype('f4'),(sy*K/4,sx*K/4),mode='wrap'); n=np.asarray(Image.fromarray(n/n.std()).resize((w,h),Image.BICUBIC)); return n
# the outline: half width along the body. s: 0 at the root of the tail, 1 at the nose
x0,x1=.235,.965; s=(u-x0)/(x1-x0)
P=np.array([[-.06,8],[0,10.5],[.1,15.5],[.22,27],[.36,42],[.5,53],[.62,57],[.72,55],[.80,50.5],[.87,43.5],[.93,35.5],[.965,27],[.985,18.5],[.996,9],[1.,0]]); from scipy.interpolate import PchipInterpolator as I
half=np.where((s>-.06)&(s<1),I(P[:,0],P[:,1])(np.clip(s,-.06,1)),0).astype('f4'); half=half*(1.13+.05*S(.7,1.,s)); body=np.where(half>0,np.clip((half-np.abs(v))*K+.5,0,1),0)*S(-.055,.03,s); q=np.clip(v/np.maximum(half,1),-1,1); dome=np.sqrt(np.maximum(1-q*q,0))
def fin(root,ang,length,spread,seed,rays=15,bow=.0,curl=0.):
    """a fan from a root (u,v) with rays; ang in degrees, 0 to the right, positive downwards"""
    rx,ry=root[0]*W,root[1]; dx,dy=X/K-rx,v-ry; r=np.hypot(dx,dy)+1e-3; a=np.degrees(np.arctan2(dy,dx))-ang; a=(a+180)%360-180; a=a-curl*r/length; t=a/spread; edge=length*(1-.42*np.abs(t)**2.2+bow*t)*(1+.006*np.cos(t*rays*np.pi)); on=np.clip((edge-r)*K*.16+.5,0,1)*np.clip((1-np.abs(t))*spread/57*r*K+.5,0,1)
    ray=.5+.5*np.cos(t*rays*np.pi); d=np.clip(r/edge,0,1); return on, .80-.42*d+.26*ray*(1-d*.4), ray, d
fins=[]
def allfins(k):
    f=[]; f.append(fin((.255,0),180-15,218,13,1,9,.10,-10)); f.append(fin((.255,0),180+17,206,13,2,9,-.10,12)); f.append(fin((.255,0),180,150,16,8,9))
    f.append(fin((x0+.735*(x1-x0),47),118,112,33,3,13,.26,-9)); f.append(fin((x0+.735*(x1-x0),-47),-118,112,33,4,13,-.26,9)); f.append(fin((x0+.40*(x1-x0),40),142,52,22,5,8)); f.append(fin((x0+.40*(x1-x0),-40),-142,52,22,6,8)); return f
FN=allfins(0)
# scales: rows of arcs, smaller to the tail; not on the head
sc=9.5*K; sx,sy=X/sc,(np.arcsin(q)*52*K)/(sc*.62); col=np.floor(sx); row=np.round(sy); 
best=np.full((h,w),9.,'f4')
for i in range(-1,2):
    r_=row+i; ox=(r_%2)*.5; cx=np.round(sx-ox-.18)+ox; d=np.hypot(sx-cx,(sy-r_)*.80); best=np.where((d<.72)&(sx-cx<.5),np.minimum(best,np.abs(d-.62)),best)
scale=np.exp(-(best/.10)**2)*S(.02,.10,s)*(1-S(.74,.79,s-.035*q*q))
def patch(seed,sx,sy,t,soft=.10,sharp=None): return S(t-soft,t+soft,noise(seed,sx,sy))
def fish(name):
    white=np.array([.93,.90,.85],'f4'); red=np.array([.80,.150,.035],'f4'); ink=np.array([.045,.045,.055],'f4'); c=np.ones((h,w,3),'f4')*white; mixc=lambda c,k,t:c*(1-k[...,None])+np.array(t,'f4')*k[...,None]
    c*= (1+.05*noise(90,60,12))[...,None]; finc=np.array([.93,.91,.88],'f4'); finink=0.
    if name=='kohaku': r=np.maximum.reduce([S(1.02,.90,np.hypot((s-.60)/.115,(q+.05)/1.0)+.18*noise(3,30,16)),S(1.02,.90,np.hypot((s-.33)/.105,(q-.1)/1.05)+.18*noise(4,26,14)),S(1.02,.9,np.hypot((s-.10)/.055,q/1.1)+.15*noise(5,20,9)),S(1.02,.9,np.hypot((s-.845)/.062,(q)/.62)+.10*noise(6,18,12))]); c=mixc(c,r,red)
    if name=='sanke': r=np.maximum.reduce([S(1.02,.9,np.hypot((s-.70)/.17,(q-.10)/.95)+.2*noise(13,34,16)),S(1.02,.9,np.hypot((s-.28)/.16,(q+.15)/1.0)+.2*noise(14,30,14))]); c=mixc(c,r,red); k=patch(15,17,9,1.42)*S(.72,.66,s); c=mixc(c,k,ink); finink=.25
    if name=='showa': k=S(-.25,.0,noise(23,58,20)+.35*np.sin(s*17)); r=S(.15,.42,noise(24,52,26)+.2)*(1-k); c=mixc(c,r,red); c=mixc(c,k,ink); finink=.8
    if name=='tancho': r=S(1.02,.93,np.hypot((s-.83)/.055,q/.60)); c=mixc(c,r,[.84,.10,.045])
    if name=='ogon': c=np.ones((h,w,3),'f4')*np.array([.96,.62,.17],'f4')*(1+.05*noise(91,40,10))[...,None]; finc=np.array([.96,.70,.30],'f4')
    if name=='asagi': c=np.ones((h,w,3),'f4')*np.array([.33,.44,.56],'f4'); c=c*(1+.10*noise(92,30,8))[...,None]; c=mixc(c,S(.80,.92,np.abs(q))*S(.05,.2,s),[.84,.36,.16]); c=mixc(c,S(.77,.83,s)*.75,[.80,.82,.83]); finc=np.array([.90,.62,.45],'f4')
    head=S(.765,.80,s-.035*q*q); net={'asagi':.95,'ogon':.55}.get(name,.30); c*= (1-scale*net*.55*(1-head))[...,None]
    if name=='asagi': c+=(.20*np.exp(-((best-.30)/.14)**2)*(1-head)*S(.02,.1,s)*(1-S(.74,.79,s)))[...,None]
    # the form: round, brighter on the ridge; gill covers, eyes, mouth, the fold of the back fin
    sh=.36+.64*dome**.72; sh*=1+.10*np.exp(-(q/.16)**2); gill=np.exp(-((s-(.785-.055*np.abs(q)**2.2))/.0042)**2)*S(.25,.6,np.abs(q)); sh*=1-.34*gill; sh*=1-.10*np.exp(-((s-.93)/.012)**2)*S(.9,.2,np.abs(q))
    c=c*sh[...,None]
    dors=S(1.,.7,np.abs(v+1.2*np.sin(s*9))/np.maximum(4.2*S(.20,.30,s)*S(.62,.54,s),.01)); ray=.5+.5*np.cos((X/K*1.0+np.abs(v)*2.2)*.75); c=mixc(c,dors*.85,finc*(.70)); c*=(1-.25*dors*ray)[...,None]; c*= (1-.35*np.exp(-((np.abs(v+1.2*np.sin(s*9))-5.5)/1.8)**2)*S(.20,.30,s)*S(.62,.54,s))[...,None]
    for sg in (-1,1):
        e=np.hypot((s-.905)*(x1-x0)*W,(v-sg*36)); c=mixc(c,S(7.0,6.0,e),[.62,.52,.30]); c=mixc(c,S(4.8,3.9,e),[.02,.02,.025]); c=mixc(c,S(1.9,1.0,np.hypot((s-.905)*(x1-x0)*W-1.6,(v-sg*37.3))),[.95,.95,.95])
        n=np.hypot((s-.955)*(x1-x0)*W,(v-sg*11)); c*=(1-.6*S(2.8,1.4,n))[...,None]; b=np.abs(np.hypot((s-.962)*(x1-x0)*W-2,(v-sg*24))-11); 
    a=body.copy(); out=c; 
    fa=np.zeros((h,w),'f4'); fcx=np.zeros((h,w,3),'f4')
    for i,(on,al,ry,d) in enumerate(FN):
        col=finc*(.62+.34*ry)[...,None]*(1-.10*d)[...,None]; ik=finink*S(.62,.30,d+.10*noise(40+i,14,14)); col=mixc(col,ik,ink); al=np.clip(al*(1+.35*ik),0,.96)*on; na=al+fa*(1-al); fcx=np.where((na>0)[...,None],(col*al[...,None]+fcx*(fa*(1-al))[...,None])/np.maximum(na,1e-4)[...,None],fcx); fa=na
    A=a+fa*(1-a); C=(out*a[...,None]+fcx*(fa*(1-a))[...,None])/np.maximum(A,1e-4)[...,None]
    P=np.concatenate([C*A[...,None],A[...,None]],2); P=P.reshape(H,K,W,K,4).mean((1,3)); A=P[...,3]; C=P[...,:3]/np.maximum(A,1e-3)[...,None]
    # the colour runs on under the edge
    m=A<.02; idx=D(m,return_distances=False,return_indices=True); C=C[idx[0],idx[1]]; return np.concatenate([np.clip(C,0,1)**(1/2.2),A[...,None]],2)
N=['kohaku','sanke','showa','tancho','ogon','asagi']; F=[fish(n) for n in N]; sheet=np.concatenate([np.concatenate(F[:3],0),np.concatenate(F[3:],0)],1); pm=np.concatenate([sheet[...,:3],sheet[...,3:]],2); Image.fromarray((pm*255+.5).astype('u1'),'RGBA').resize((2048,1024),Image.LANCZOS).save('koi.webp',quality=86,alpha_quality=90,method=6,exact=True)
bgc=np.array([.10,.17,.16]); Image.fromarray(((sheet[...,:3]*sheet[...,3:]+bgc*(1-sheet[...,3:]))*255).astype('u1')).save('koi_look.png'); import os; print(os.path.getsize('koi.webp'))
