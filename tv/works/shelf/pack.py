# From the lights rendered one by one to pictures for the page: python pack.py <folder with .exr> <out folder>. A picture holds the root of the light, 1 stands for the value in FULL
import bpy,sys,os,numpy as np
from PIL import Image
T,O=sys.argv[1]+'/',sys.argv[2]+'/'; FULL={'sky':1.2,'left':2.4,'right':2.4,'lantern':2.4,'candle':3.0}
def load(n):
    i=bpy.data.images.load(T+n+'.exr'); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,'f4'); i.pixels.foreach_get(a); return a.reshape(h,w,4)[::-1,:,:3]
for s in range(4):
    row=[]
    for l,k in FULL.items():
        a=load(l+str(s)+('c' if s else '')); print(l,s,a.shape,np.percentile(a,99.8)); im=Image.fromarray((np.sqrt(np.clip(a/k,0,1))*255+.5).astype('u1'))
        if s: row.append(im)
        else: im.save(O+l+'.webp',quality=86,method=6)
    if s: w,h=row[0].size; b=Image.new('RGB',(w*5,h)); [b.paste(q,(i*w,0)) for i,q in enumerate(row)]; b.save(O+'branch%d.webp'%s,quality=86,method=6)
