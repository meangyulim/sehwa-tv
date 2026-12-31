# python3 bake.py themes/wind, next to the raw.npz of get.py. land.webp: three grey pictures one above the other: slope to the east, slope to the north, height (sea below .5). lights.webp: towns by night. All in the frame of the page
import sys,os,math,numpy as np; from PIL import Image,ImageDraw; from scipy.ndimage import gaussian_filter,map_coordinates
D=os.getcwd()+'/'; out=sys.argv[1]; d=np.load(D+'raw.npz'); H=d['H'].astype(float); L=d['L'].astype(float)[...,1:].mean(-1); x0,x1,y0,y1,z=d['box']; n=2**z*256
W,Hh=1920,1080; mer=lambda f:math.degrees(math.asinh(math.tan(math.radians(f)))); LON,LO,HI=127.55,32.1,43.45; span=mer(HI)-mer(LO); wide=span*W/Hh; print('lon',LON-wide/2,LON+wide/2,'mer',mer(LO),span)
lon=LON+((np.arange(W)+.5)/W-.5)*wide; m=mer(HI)-(np.arange(Hh)+.5)/Hh*span; px=(lon+180)/360*n-x0*256-.5; py=(.5-m/360)*n-y0*256-.5; P=np.meshgrid(py,px,indexing='ij')
S=gaussian_filter(H,.75); h=map_coordinates(S,P,order=1); l=map_coordinates(gaussian_filter(L,.5),P,order=1)
at=lambda lo,la:(((lo-LON)/wide+.5)*W,(mer(HI)-mer(la))/span*Hh)
# the two small islands in the East Sea are larger here than they are, so that they are seen at all
Y,X=np.mgrid[0:Hh,0:W]
for lo,la,top,r in ((130.865,37.505,980,5.2),(131.868,37.243,420,3.0)): x,y=at(lo,la); q=np.hypot(X-x,Y-y); h=np.maximum(h,np.where(q<r,top*(1-q/r)**.8+30,-9999))
# land and sea: the coast sharp
sea=h<.5; land=np.where(sea,0,h); g=gaussian_filter(land,.6); km=span/Hh*111.32*.79; gx=np.gradient(g,axis=1)/km/1000; gy=-np.gradient(g,axis=0)/km/1000; k=9; sx,sy=gx*k,gy*k; norm=np.sqrt(1+sx**2+sy**2); sx,sy=sx/norm,sy/norm
lift=np.where(sea,.47-.45*np.clip((-h/3800),0,1)**.42,.53+.47*np.clip(land/2700,0,1)**.62)
# our own land a little brighter than the others
poly=[(123.6,39.4),(124.32,39.92),(124.75,40.35),(125.3,40.62),(126.0,40.95),(126.6,41.38),(126.95,41.78),(127.4,41.45),(128.1,41.38),(128.28,41.98),(129.0,42.08),(129.75,42.42),(130.0,42.96),(130.45,42.75),(130.62,42.42),(131.2,42.0),(131.4,40.0),(132.6,38.0),(132.6,36.7),(130.2,35.3),(129.35,34.95),(128.9,34.3),(127.9,32.9),(125.2,32.6),(123.8,34.2),(123.8,37.5)]
M=Image.new('L',(W,Hh),0); ImageDraw.Draw(M).polygon([at(*p) for p in poly],fill=255); own=gaussian_filter(np.asarray(M)/255.,5)
u8=lambda a:np.clip(a*255+.5,0,255).astype('u1')
Image.fromarray(np.concatenate([u8(sx*.5+.5),u8(sy*.5+.5),u8(lift)],0)).save(out+'/land.webp',quality=88,method=6)
l=np.clip((l-34)/216,0,1); l=.70*l**1.7+.55*gaussian_filter(l,5)**1.2; Image.fromarray(np.concatenate([u8(l),u8(own)],0)).save(out+'/lights.webp',quality=84,method=6)
for f in ('land','lights'): print(f,os.path.getsize(f'{out}/{f}.webp'))
for n_,lo,la in (('Seoul',127,37.5),('Dokdo',131.868,37.243),('Jeju',126.5,33.4)): x,y=at(lo,la); print(n_,round((x-W/2)/Hh,3),round(.5-y/Hh,3))
