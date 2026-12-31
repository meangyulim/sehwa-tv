# The maps for the page of the Earth. python -I maps.py <folder of three-globe's example/img> <out folder>
# The pictures come from the npm package three-globe (MIT); they are NASA's Blue Marble and Earth at Night, free for all to use. The clouds are made here.
import sys,numpy as np
from PIL import Image
Image.MAX_IMAGE_PIXELS=None; A,O=sys.argv[1],sys.argv[2]; W,H=2048,1024
day=Image.open(A+'/earth-blue-marble.jpg').convert('RGB'); print(day.size); day.resize((W,H),Image.LANCZOS).save(O+'/day.webp',quality=84,method=6)
n=np.asarray(Image.open(A+'/earth-night.jpg').convert('RGB').resize((W,H),Image.LANCZOS)).astype(float); sea=np.asarray(Image.open(A+'/earth-water.png').convert('L').resize((W,H),Image.LANCZOS)).astype(float); top=np.asarray(Image.open(A+'/earth-topology.png').convert('L').resize((W,H),Image.LANCZOS)).astype(float)
print('night',n.mean((0,1)),np.percentile(n,[50,90,99]),'sea',np.percentile(sea,[5,50,95]),'top',np.percentile(top,[5,50,95])); red=n[:,:,0]-.55*n[:,:,2]*.5; print('red',np.percentile(red,[50,90,98,99.5])); warm=np.clip((red-9)/120,0,1)**.62*255
Image.fromarray(np.stack([warm,sea,top],2).astype('u1')).save(O+'/more.webp',quality=80,method=6)
# clouds on the ball itself, so that there is no seam: noise in space, bent by the winds
rng=np.random.default_rng(12); w,h=1024,512; lat=np.pi/2-(np.arange(h)+.5)/h*np.pi; lon=(np.arange(w)+.5)/w*2*np.pi-np.pi; lo,la=np.meshgrid(lon,lat); P=np.stack([np.cos(la)*np.sin(lo),np.sin(la),np.cos(la)*np.cos(lo)],-1)
from scipy.ndimage import map_coordinates
def noise(p,s,seed): g=np.random.default_rng(seed).random((32,32,32)); q=(p*s)%32; return map_coordinates(g,q.reshape(-1,3).T,order=1,mode='grid-wrap').reshape(p.shape[:-1])
def fbm(p,s,seed,o=5,k=.55): return sum(noise(p+7.3*i,s*2.03**i,seed+i)*k**i for i in range(o))/sum(k**i for i in range(o))
B=P.copy()
for _ in range(16):                                                 # whirls: storms of the middle latitudes turn, and wind the clouds up
    a=rng.choice([-1,1])*rng.uniform(.55,1.05); b=rng.uniform(-np.pi,np.pi); c=np.array([np.cos(a)*np.sin(b),np.sin(a),np.cos(a)*np.cos(b)]); d=np.arccos(np.clip(P@c,-1,1)); t=(1 if a>0 else -1)*2.6*np.exp(-(d/.20)**2); ct,st=np.cos(t)[...,None],np.sin(t)[...,None]; B=B*ct+np.cross(np.broadcast_to(c,B.shape),B)*st+c*(B@c)[...,None]*(1-ct)
wv=np.stack([fbm(B,3,90+i) for i in range(3)],-1)-.5; Q=B+wv*.55; Q=Q*np.array([1,1.9,1]); f=fbm(Q,3.2,3,7,.58); fine=fbm(Q+wv*.3,13,40,5,.62); belt=.055*np.exp(-((la-.10)/.13)**2)+.075*np.exp(-((np.abs(la)-.92)/.26)**2)-.075*np.exp(-((np.abs(la)-.42)/.16)**2); c=np.clip((f+belt-.475)/.15,0,1)*(.35+.9*np.clip((fine-.32)/.34,0,1)); Image.fromarray((np.clip(c,0,1)**.9*255).astype('u1')).save(O+'/cloud.webp',quality=82,method=6)
