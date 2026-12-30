"""EXR -> open.webp (sky light x colour), base.webp (colour), form.webp (four grey panels one above the other at half size: nx, ny, depth, mask), lamp.webp. pack.py [height]"""
import sys,os,numpy as np,OpenEXR
from PIL import Image
D=os.path.dirname(os.path.abspath(__file__))+'/'; O=sys.argv[2] if len(sys.argv)>2 else D; H=int(sys.argv[1]) if len(sys.argv)>1 else 1296
def read(f):
    ch={}
    for p in OpenEXR.File(D+f).parts:
        for k,c in p.channels.items(): ch[k.split('.',1)[1]]=np.nan_to_num(np.asarray(c.pixels,'f4'),posinf=0,neginf=0)[:c.pixels.shape[0]//2*2,:c.pixels.shape[1]//2*2]
    return ch
q=lambda x:(np.sqrt(np.clip(x,0,1))*255+.5).astype('u1'); half=lambda a:a.reshape(a.shape[0]//2,2,a.shape[1]//2,2,-1).mean((1,3)); near=lambda a:a[::2,::2]
s=read(f'sky_{H}.exr'); C=s['Combined']; a=np.clip(C[...,3:],0,1); fill=lambda c:np.where(a>.02,c/np.maximum(a,.02),0)
from scipy.ndimage import distance_transform_edt as E
hole=a[...,0]<.5; ix=E(hole,return_distances=False,return_indices=True); ext=lambda c:c[ix[0],ix[1]]
def key(*n): return next(s[k] for k in s if k in n)
n=np.stack([s['Normal.X'],s['Normal.Y'],s['Normal.Z']],-1) if 'Normal.X' in s else s['Normal']; t=np.radians(13); up=np.array([0,np.sin(t),np.cos(t)]); back=np.array([0,-np.cos(t),np.sin(t)]); nx=n[...,0]; ny=(n*up).sum(-1); z=key('Depth.Z','Depth.V','Depth','Z'); z=z[...,0] if z.ndim==3 else z; m=key('Object Index.X','IndexOB.X','Object Index','IndexOB'); m=m[...,0] if m.ndim==3 else m
sky=ext(fill(C[...,:3])); base=ext(fill(s['Diffuse Color'][...,:3])); print('depth',np.percentile(z[~hole],[0,1,50,99,100]),'sky',np.percentile(sky[~hole],[1,50,99]),'masks',np.unique(np.round(m[~hole]),return_counts=True))
near_,far_=8.6,15.2; d=1-np.clip((z-near_)/(far_-near_),0,1); d=np.where(hole,0,np.maximum(d,1/255))
mask=.25+.1875*np.round(m); mask=np.where(np.abs(m-3)<.5,.25,mask); mask=ext(mask)                    # .25 as it is, .44 leaves, .62 the near hills, 1 the mountains
rgba=lambda c:Image.fromarray(np.concatenate([q(c),(a*255+.5).astype('u1')],2),'RGBA')
rgba(sky).save(O+'open.webp',quality=86,alpha_quality=95,method=6,exact=True); Image.fromarray(q(base)).save(O+'base.webp',quality=84,method=6)
Image.fromarray((np.stack([half(np.clip(ext(v)*.5+.5,0,1)[...,None])[...,0] for v in (nx,ny,ny)],-1)*255+.5).astype('u1')).save(O+'form.webp',quality=94,method=6); Image.fromarray((mask*255+.5).astype('u1')).save(O+'kind.webp',lossless=True,method=6)
v=np.round(near(d)*4095).astype(int); Image.fromarray(np.stack([v>>4,(v&15)*17,v*0],-1).astype('u1')).save(O+'depth.webp',lossless=True,method=6)      # twelve bits: eight in red, four in green
if os.path.exists(D+'lamp_648.exr'): l=read('lamp_648.exr')['Combined'][...,:3]; k=np.percentile(l,99.6); print('lamp',np.percentile(l,[50,99,99.6])); Image.fromarray(q(l/k)).save(O+'lamp.webp',quality=84,method=6)
for f in ('open','base','form','kind','depth','lamp'):
    if os.path.exists(O+f+'.webp'): print(f,os.path.getsize(O+f+'.webp'))
