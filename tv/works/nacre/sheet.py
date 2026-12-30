# what moves: clouds, the body of the crane, one feather. 2048 x 1024
from art import *
s=Sheet(2048,1024)
def cloud(ox,oy,lobes,tails,w):
    for cx,cy,r,d in lobes:
        s.cut(arc(ox+cx,oy+cy,r,0,TAU,40)); t=np.linspace(0,1,90); a=(-.15 if d>0 else np.pi+.15)-d*t*2*np.pi*1.55; k=r*(1-.80*t**.9); s.strip(np.stack([ox+cx+k*np.cos(a),oy+cy+k*np.sin(a)],1),w*1.0,17,taper=lambda u:1.05-.55*u,jit=.25)
    for p in tails: s.strip(smooth_line([(ox+a,oy+b) for a,b in p],60),w,24,taper=lambda u:min(1,5*u,3*(1-u)),jit=.25)
cloud(300,150,[(-60,-14,62,1),(40,-44,78,-1),(128,0,54,-1)],[[(-250,58),(-120,62),(20,50),(150,60),(290,52)],[(-180,78),(-40,82),(110,74),(230,80)],[(-90,98),(20,100),(130,94)],[(-230,38),(-160,44),(-112,34)]],6.2)
cloud(900,140,[(-40,-20,58,1),(46,-6,46,-1)],[[(-210,42),(-90,46),(40,40),(220,46)],[(-120,60),(10,64),(130,58)]],5.6)
cloud(1420,150,[(-120,4,46,1),(-34,-36,70,1),(66,-22,60,-1),(146,14,38,-1)],[[(-290,54),(-150,58),(0,50),(160,58),(300,48)],[(-200,74),(-60,78),(90,72),(220,78)],[(-60,92),(60,95),(150,90)]],6.)
# the crane, flying to the right. body, neck, head, legs. box 760 x 220 at (40,340); the shoulder is at 400,110 in it
B=(40,340); at=lambda p:[(B[0]+a,B[1]+b) for a,b in p]
def solid(p,cell,dirs,gap=1.2,spread=.2):
    q=np.array(smooth_line(at(p)+[at(p)[0]],120)); lo=q.min(0)-3; hi=q.max(0)+3; im=Image.new('L',tuple(int(v) for v in (hi-lo)*K),0); ImageDraw.Draw(im).polygon([tuple(v) for v in (q-lo)*K],fill=255); s.cut([tuple(v) for v in q]); s.shards(np.asarray(im)/255.,cell,dirs,gap,lo[0],lo[1],spread)
for dy in (-4,7): s.strip(smooth_line(at([(262,118+dy),(170,126+dy*1.3),(84,132+dy*1.6),(20,138+dy*2.2)]),40),5,24,taper=lambda u:1-.35*u); s.strip(at([(24,138+dy*2.1),(2,133+dy*2.6)]),2.6,20); s.strip(at([(24,138+dy*2.1),(3,143+dy*2.6)]),2.6,20)
for k in range(7): a=np.pi+(k-3)*.13; q=[(268-0*k,112+(k-3)*5),(268+66*np.cos(a),112+(k-3)*5-66*np.sin(a)*.8)]; p=np.array(at(q)); d=p[1]-p[0]; n=np.array([-d[1],d[0]])/np.hypot(*d); u=np.linspace(0,1,9)[:,None]; w=np.sin(np.pi*u**.6)*7; s.piece(np.r_[p[0]+d*u+n*w,(p[0]+d*u-n*w)[::-1]],np.arctan2(d[1],d[0]))
solid([(250,116),(300,86),(370,80),(440,88),(486,92),(470,108),(420,130),(350,146),(290,140)],17,lambda a,b:a*0+.1)
solid([(452,86),(500,84),(560,72),(612,52),(652,42),(676,44),(672,56),(640,62),(590,80),(530,100),(470,108)],13,lambda a,b:a*0-.3)
s.cut(at([(668,42),(690,34),(706,42),(700,56),(676,60)])); s.piece(np.array(at([(666,46),(676,36),(692,34),(704,42),(700,52),(684,57),(670,55)])),-.2); s.piece(at([(703,41),(752,50),(702,50)]),.15); s.cut(arc(B[0]+690,B[1]+43,2.4,0,TAU,12))
# the feather, box 400 x 64 at (900,400), pointing right from its left end
t=np.linspace(0,1,30); w=26*np.sin(np.pi*np.clip(t*.93+.04,0,1)**.55)**.75; p=np.stack([900+8+t*384,432+0*t],1); up=p-np.stack([0*w,w],1); lo=p+np.stack([0*w,w],1); s.piece(np.r_[up,(p-[0,1.3])[::-1]],.16); s.piece(np.r_[lo,(p+[0,1.3])[::-1]],-.16)
# a flake of shell
s.shards(np.ones((60*K,60*K)),60,lambda a,b:a*0,0,1400,400); 
im=s.save('sheet.webp',q=92); im.save('sheet.png')
