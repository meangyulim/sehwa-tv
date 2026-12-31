# linen.webp: a piece of linen without a seam. Red: how high the threads lie, green: the light and dark of single threads
import numpy as np,sys
from PIL import Image
from scipy.ndimage import gaussian_filter
n=1024; N=128; r=np.random.default_rng(8); Y,X=np.mgrid[0:n,0:n]/n
def threads(P):                                                 # P: across, Q: along; every thread with its own strength, bending a little
    Q=X if P is Y else Y; k=np.arange(1,4); bend=sum(r.normal(0,.10/i)*np.sin(2*np.pi*(i*Q+r.random())) for i in k)
    a=P*N+bend+.10*gaussian_filter(r.standard_normal((n,n)),(3,30) if P is Y else (30,3),mode='wrap')*8; i=np.floor(a).astype(int)%N; f=a-np.floor(a)-.5; w=r.uniform(.40,.50,N); w[r.random(N)<.07]=.56; tone=r.normal(0,1,N); h=np.sqrt(np.clip(1-(f/w[i])**2,0,1)); return i,h,tone[i]
iy,hy,ty=threads(Y); ix,hx,tx=threads(X); over=(ix+iy)%2==0
wave=.5+.5*np.cos(2*np.pi*(X*N)); wy=.5+.5*np.cos(2*np.pi*(Y*N))
top=np.where(over,hx*(.62+.38*wy),hy*(.62+.38*wave)); tone=np.where(over,tx,ty); fine=r.standard_normal((n,n)); fine=gaussian_filter(fine,.7,mode='wrap'); fine/=fine.std()
h=np.clip(.15+.72*top+.05*fine,0,1); slub=gaussian_filter(r.standard_normal((n,n)),(1.2,26),mode='wrap')+gaussian_filter(r.standard_normal((n,n)),(26,1.2),mode='wrap'); slub/=slub.std()
t=np.clip(.5+.10*tone+.07*slub+.03*fine,0,1); z=np.stack([h,t,h*0],-1); Image.fromarray((z*255).astype('u1')).save(sys.argv[1],quality=82,method=6)
