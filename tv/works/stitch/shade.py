# shade.webp: the shade of a tree in front of a window. Without a seam; red: leaves near the window, green: leaves farther off, which are softer
import numpy as np,sys
from PIL import Image,ImageDraw
from scipy.ndimage import gaussian_filter
n=768; r=np.random.default_rng(int(sys.argv[2]) if len(sys.argv)>2 else 4)
def layer(branches,size,blur):
    im=Image.new('L',(n*3,n*3)); d=ImageDraw.Draw(im)
    def leaf(x,y,a,l):
        t=np.linspace(0,1,14); w=np.sin(np.pi*t**.8)*l*.24; up=[(x+l*u*np.cos(a)-v*np.sin(a),y+l*u*np.sin(a)+v*np.cos(a)) for u,v in zip(t,w)]; lo=[(x+l*u*np.cos(a)+v*np.sin(a),y+l*u*np.sin(a)-v*np.cos(a)) for u,v in zip(t,w)][::-1]; return up+lo
    for _ in range(branches):
        x,y=r.uniform(n,2*n,2); a=r.uniform(-.5,.9); steps=int(r.uniform(9,16)); p=[]
        for k in range(steps):
            a+=r.normal(0,.12); x+=np.cos(a)*size*.42; y+=np.sin(a)*size*.42; p.append((x,y,a))
        for dx in (-n,0,n):
            for dy in (-n,0,n):
                d.line([(q[0]+dx,q[1]+dy) for q in p],fill=255,width=max(2,int(size*.05)))
        for k,(x_,y_,a_) in enumerate(p):
            for s in (-1,1):
                l=size*r.uniform(.7,1.1); q=leaf(x_,y_,a_+s*r.uniform(.5,1.0),l)
                for dx in (-n,0,n):
                    for dy in (-n,0,n): d.polygon([(u+dx,v+dy) for u,v in q],fill=255)
    z=np.asarray(im,float)[n:2*n,n:2*n]/255; return gaussian_filter(z,blur,mode='wrap')
a=layer(4,74,5); b=layer(4,96,15); print(a.mean(),b.mean()); Image.fromarray((np.stack([a,b,a*0],-1)*255).astype('u1')).resize((512,512),Image.LANCZOS).save(sys.argv[1],quality=74,method=6)
