# the parts that stay where they are: emblem, mountains, water, pine, and on the right the plant of the season
import sys; sys.path.insert(0,sys.path[0])
from art import *
season=sys.argv[1]; s=Sheet(W,H,W/2,0); EX,EY,ER=0,432,176
# ── mountains, far to near: a ridge of broader strips, under it finer lines that follow it ──
x=np.arange(-1190,1191,3.)
def peak(cx,base,h,w,rows,sw,lean=0,p=1.9):                                                      # one mountain: its outline and, inside, the same line again and again
    f=lambda k:(base-h*(1-k)*np.exp(-np.abs((x-cx-lean*(1-k)*0)/(w*(1-.62*k)))**p*(1+.10*np.sin((x-cx)/w*4+cx)))+k*10)
    y=f(0); on=y<base-2; s.cut(list(zip(x[on],y[on]))+[(x[on][-1],base+70),(x[on][0],base+70)]); s.strip(np.stack([x[on],y[on]],1),sw*1.7,22,jit=.42)
    for j in range(1,rows):
        k=j/rows; z=f(k**.9); q=z<base-3
        if q.sum()<8: continue
        p2=np.stack([x[q],z[q]],1); a,b=sorted(rng.uniform(0,1,2)); a,b=(.0,.5+.5*b) if j%2 else (.5*a,1.); n=len(p2); s.strip(p2[int(a*n):max(int(a*n)+6,int(b*n))],sw*(1-.5*k),18,taper=lambda t:min(1,7*t,7*(1-t)),jit=.38)
for q in [(-430,800,236,150,13,1.9),(452,800,250,158,13,1.9),(-800,806,226,165,12,2.0),(790,806,210,160,12,2.0),(-1130,810,180,150,10,2.),(1130,810,190,150,10,2.),(0,808,150,190,10,2.1),(-215,812,112,120,8,2.2),(236,812,104,118,8,2.2),(-610,816,96,120,7,2.3),(618,816,102,122,7,2.3)]: peak(*q)
# ── water: long lines, a little curved ──
for j in range(7):
    y=822+j*6.4+j*j*.4; q=-1180+rng.uniform(0,80)
    while q<1180:
        l=rng.uniform(60,230); u=np.linspace(q,min(q+l,1185),24); s.strip(np.stack([u,y+1.8*np.sin((u-q)/l*np.pi*2+j)],1),1.6-.12*j,17,taper=lambda t:min(1,5*t,5*(1-t)),jit=.4); q+=l+rng.uniform(18,60)+j*13
# ── the emblem ──
E=np.asarray(Image.open('../dial/medal.png').convert('L').resize((int(2*ER*K*1024/1024*104/99.6),)*2,Image.LANCZOS)).astype('f4')/255; n=E.shape[0]; c0=(n-1)/2; yy,xx=np.mgrid[0:n,0:n]; rr=np.hypot(xx-c0,yy-c0)/K; inner=E*(rr<ER*.83)
s.D[0].ellipse([((EX-ER-16)+s.cx)*K,(EY-ER-16)*K,((EX+ER+16)+s.cx)*K,(EY+ER+16)*K],fill=0)
low=inner.copy(); low[:int(n*.70)]=0; high=inner.copy(); high[int(n*.70):]=0
s.shards(low,9,lambda a,b:a*0+1.05,.45,EX-n/2/K,EY-n/2/K,.16); s.shards(high,13,lambda a,b:np.arctan2(b-EY,a-EX)*.5+.6,1.0,EX-n/2/K,EY-n/2/K,.42)
for r,w,m in ((ER,8.5,64),(ER*.865,2.0,90),(ER+11,1.6,110)):
    for k in range(m):
        a0,a1=k/m*TAU,(k+1)/m*TAU-1.3/r; t=np.linspace(a0,a1,7); o=np.stack([EX+(r+w/2)*np.cos(t),EY+(r+w/2)*np.sin(t)],1); i=np.stack([EX+(r-w/2)*np.cos(t[::-1]),EY+(r-w/2)*np.sin(t[::-1])],1); s.piece(np.r_[o,i],(a0+a1)/2+np.pi/2+rng.normal()*.12)
# ── trees ──
def wood(p,w0,w1,cell=11):
    p=smooth_line(p,70); d=np.gradient(p,axis=0); d/=np.hypot(*d.T)[:,None]; nn=np.stack([-d[:,1],d[:,0]],1); t=np.linspace(0,1,len(p)); w=(w0*(1-t)+w1*t)*(1+.16*np.sin(t*23+w0)+.08*np.sin(t*51)); q=np.r_[p+nn*w[:,None]/2,(p-nn*w[:,None]/2)[::-1]]; lo=q.min(0)-4; hi=q.max(0)+4
    im=Image.new('L',tuple(int(v) for v in (hi-lo)*K),0); ImageDraw.Draw(im).polygon([tuple(v) for v in (q-lo)*K],fill=255); 
    s.cut([tuple(v) for v in np.r_[p+nn*(w[:,None]/2+2.4),(p-nn*(w[:,None]/2+2.4))[::-1]]]); T=cKDTree(p); ang=np.arctan2(d[:,1],d[:,0]); s.shards(np.asarray(im)/255.,cell if w0>9 else 7,lambda a,b:ang[T.query(np.stack([a,b],1))[1]],1.0,lo[0],lo[1],.22); return p
def needles(x,y,a,r=36,n=19,wide=2.5):
    s.cut([(x,y)]+list(map(tuple,arc(x,y,r*.93,a-wide/2,a+wide/2,16))))
    for k in range(n): b=a+(k/(n-1)-.5)*wide; e=r*(1-.10*abs(k/(n-1)-.5)*2); c,q=np.cos(b),np.sin(b); w=1.05; s.piece([(x+c*5-q*w,y+q*5+c*w),(x+c*e,y+q*e),(x+c*5+q*w,y+q*5-c*w)],b)
    s.piece(arc(x,y,3.4,0,TAU,10),a)
def pine(flip=1,ox=0,oy=0,k=1.):
    f=lambda *q:[((ox+flip*a*k),oy+b*k) for a,b in q]; tw=[]
    for p,w0,w1,m in ([(-250,470),(-196,390),(-176,300),(-120,214),(-128,120),(-70,40),(-10,-10)],40,13,0),([(-150,250),(-60,226),(30,240),(110,206)],16,5,5),([(-126,130),(-210,84),(-250,20)],14,5,4),([(-100,80),(-10,96),(70,70),(150,84)],13,4,5),([(-176,300),(-90,330),(-10,322),(60,340)],14,4,4): 
        q=wood(f(*p),w0*k,w1*k); tw+=[(q[int(len(q)*u)],q[min(len(q)-1,int(len(q)*u)+3)]-q[int(len(q)*u)]) for u in (np.linspace(.42,.99,m) if m else (.99,.90))]
    out=[]
    for p,d in tw:
        for j in range(4): out.append((p[0]+rng.normal()*25*k+(j-1.5)*21*k,p[1]-9*k+rng.normal()*7*k-abs(j-1.5)*-6*k))
    for a,b in sorted(out,key=lambda q:q[1]): needles(a,b,-np.pi/2+rng.normal()*.16,rng.uniform(31,41)*k)
pine(1,-694,372,1.0)
def petal(cx,cy,a,r,w,notch=0): 
    t=np.linspace(0,1,12); v=np.sin(np.pi*t**.75)**.8*w; u=np.stack([t*r,v],1); q=np.r_[u,(u*[1,-1])[::-1]]; c,n=np.cos(a),np.sin(a); 
    if notch: q[11]=[r*.86,0]; q[12]=[r*.86,0]
    return q@np.array([[c,n],[-n,c]])+[cx,cy]
def blossom(x,y,r,a=0,n=5,notch=1):
    s.cut(arc(x,y,r*1.10,0,TAU,30)); 
    for k in range(n): b=a+k*TAU/n; q=petal(x,y,b,r,r*.40,notch); s.piece(q,b+.25)
    s.cut(arc(x,y,r*.20,0,TAU,14)); 
    for k in range(9): b=a+k*TAU/9; s.piece(arc(x+np.cos(b)*r*.36,y+np.sin(b)*r*.36,1.3,0,TAU,6),b); 
    s.piece(arc(x,y,r*.12,0,TAU,10),a)
def leaf(x,y,a,r,w,rib=True):
    q=petal(x,y,a,r,w); s.cut(q+(q-q.mean(0))*.10); m=len(q)//2; mid=np.linspace(q[0],q[m-1],5); g=np.array([-np.sin(a),np.cos(a)])*.7
    if rib: s.piece(np.r_[q[:m],(mid+g)[::-1]],a+.35); s.piece(np.r_[q[m:],(mid-g)],a-.35)
    else: s.piece(q,a)
if season=='spring':
    br=[([(270,470),(200,400),(150,300),(60,220),(40,120),(-40,50)],30,7,12),([(150,300),(60,300),(-40,260),(-120,280)],12,3,11),([(60,220),(120,140),(110,60),(160,0)],11,3,10),([(44,130),(-50,150),(-130,120)],9,2.5,10),([(-10,72),(20,0),(-10,-60)],7,2.5,8)]
    pts=[]
    for p,a,b,m in br: q=wood([(712+u*1.08,392+v*.92) for u,v in p],a,b); pts+=[q[int((len(q)-1)*t)] for t in np.linspace(.32,1,m)]
    for p in pts:
        x0,y0=p+rng.normal(size=2)*13; 
        if rng.random()<.80: blossom(x0,y0,rng.uniform(19,33),rng.uniform(0,6))
        else: s.cut(arc(x0,y0,7.5,0,TAU,14)); s.piece(arc(x0,y0,6,0,TAU,14),rng.uniform(0,3))
elif season=='summer':                                                                          # lotus
    s.cx-=214
    def lotus(x,y,r,a0=-np.pi/2):
        for ring,(m,sp,rr,w) in enumerate([(9,2.7,1.0,.25),(7,1.9,.96,.25),(5,1.1,.90,.26),(3,.46,.84,.27)]):
            for k in sorted(range(m),key=lambda k:-abs(k-(m-1)/2)): b=a0+(k/(m-1)-.5)*sp; q=petal(x,y,b,r*rr,r*w); s.cut(q+(q-q.mean(0))*.07); s.piece(q[:12].tolist()+[q[0].tolist()],b+.3); s.piece(q[12:].tolist()+[q[-1].tolist()],b-.3)
    def pad(x,y,r,sq=.40,tilt=0,n=15):
        q=arc(0,0,1,0,TAU,60); s.cut([(x+r*1.05*u,y+r*sq*1.08*v+tilt*u*r) for u,v in q])
        for k in range(n):
            a=np.linspace(k/n*TAU+.02,(k+1)/n*TAU-.02,7); rim=1+.05*np.sin(a*5+x); o=np.stack([x+r*rim*np.cos(a),y+r*sq*rim*np.sin(a)+tilt*np.cos(a)*r],1); i=np.array([[x+r*.10*np.cos(a.mean()),y+r*sq*.10*np.sin(a.mean())]]); m=.52; mid=np.stack([x+r*m*np.cos(a),y+r*sq*m*np.sin(a)+tilt*np.cos(a)*r*m],1); s.piece(np.r_[o,mid[::-1]],a.mean()); s.piece(np.r_[(mid-i)*.96+i,i],a.mean()+.2)
    for (x,y,bx,by) in ((840,520,850,800),(1010,440,980,800),(700,640,740,820),(920,690,900,820),(1110,610,1080,820)): s.strip(smooth_line([(x,y),((x+bx)/2+14,(y+by)/2),(bx,by)],40),4.2,22)
    for q in ((1060,705,120,.36,.02),(780,742,128,.34,-.02),(930,768,110,.30,0),(620,800,86,.28,0),(1120,540,96,.44,-.16),(700,628,84,.42,.12)): pad(*q)
    lotus(1010,440,92); lotus(842,540,74,-1.72); lotus(926,672,52,-1.4)
elif season=='autumn':                                                                          # chrysanthemums
    s.cx-=226
    def mum(x,y,r,sq=1.):
        s.cut(arc(x,y,r*1.03,0,TAU,40))
        for m,a,b,w in ((26,.60,1.0,.085),(22,.42,.80,.085),(16,.25,.60,.08),(10,.10,.40,.07)):
            o=rng.uniform(0,1)
            for k in range(m):
                c=(k+o)/m*TAU; l=(b-a)*r*rng.uniform(.93,1.05); q=petal(x+np.cos(c)*a*r*.4,y+np.sin(c)*a*r*.4,c,b*r-a*r*.4,w*r); s.cut(q+(q-q.mean(0))*.10); s.piece(q,c+rng.normal()*.10)
        s.cut(arc(x,y,r*.13,0,TAU,16)); s.piece(arc(x,y,r*.10,0,TAU,12),1.)
    F=[(1000,470,94),(838,548,78),(1104,610,80),(934,668,70),(744,672,52),(1096,396,52),(1010,770,56)]
    for x,y,r in F: s.strip(smooth_line([(x,y),(x*.6+960*.4+20,y*.5+430),(1000,860)],40),4,20)
    for x,y,a,r in ((900,440,3.6,70),(930,560,.6,74),(790,600,2.6,64),(1030,520,1.2,70),(860,720,2.4,70),(1120,480,-1.2,60),(980,560,2.2,60),(700,720,2.9,54),(1110,700,.4,70),(930,392,-2.5,52),(820,760,2.9,58)):
        for d,l in ((0,1),(.75,.72),(-.75,.72)): leaf(x,y,a+d,r*l,r*.20*l)
    for f in F: mum(*f)
else:                                                                                            # winter: bamboo
    s.cx-=176
    for x0,x1,y0,w in ((1010,960,372,19),(1100,1066,322,22),(890,872,450,14),(1160,1150,420,15),(1236,1250,350,18),(1300,1290,440,14)):
        n=8 if w>16 else 7; p=np.linspace([x0+8,870],[x1,y0],n+1)
        for a,b in zip(p[:-1],p[1:]): 
            d=(b-a)/np.hypot(*(b-a)); t=np.array([-d[1],d[0]]); u=np.linspace(0,1,9); prof=1+.16*(np.abs(u-.5)*2)**6; c=a+d*2.4+(b-a-d*4.8)*u[:,None]
            q=np.r_[c+t*(w/2*prof)[:,None],(c-t*(w/2*prof)[:,None])[::-1]]; s.cut(q+(q-q.mean(0))*.06); im=q; s.piece(np.r_[q[:9],(c+t*w*.12)[::-1]],np.arctan2(d[1],d[0])+.12); s.piece(np.r_[c+t*w*.02,q[9:]],np.arctan2(d[1],d[0])-.14)
    for x,y,a in ((960,412,2.7),(975,500,2.3),(1066,366,.5),(1070,360,2.5),(872,478,2.8),(880,520,2.4),(1010,560,.9),(985,520,2.5),(1150,440,2.4),(1080,420,.7),(1090,560,2.2),(890,640,2.7),(1000,660,2.5),(1155,520,2.6),(1250,400,2.5),(1246,500,.6),(1244,420,2.7),(1240,640,2.4)):
        for d,l in ((-.62,.74),(-.24,.96),(.10,1),(.48,.82)): leaf(x+rng.normal()*3,y+rng.normal()*3,a+d+rng.normal()*.06,rng.uniform(84,112)*l,9.6*l)
im=s.save(f'{season}.webp',(2816,1296),90); im.save(f'{season}.png'); print(season,im.size)
