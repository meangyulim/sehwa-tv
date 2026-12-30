# from the renderings to the pictures the page loads. Light is kept as its square root; normals and kinds lie in one grey sheet of three pictures
import OpenEXR,numpy as np,sys
from PIL import Image
O='../../../themes/dial/'
def read(f):
    ch={}
    for p in OpenEXR.File(f).parts:
        for k,c in p.channels.items(): ch[k.split('.',1)[1]]=c.pixels
    return ch
q=lambda x:(np.sqrt(np.clip(x,0,1))*255+.5).astype('u1')
def half(a): h,w=a.shape[:2]; return a[:h//2*2,:w//2*2].reshape(h//2,2,w//2,2,-1).mean((1,3))
def main():
    s=read('sky_1296.exr'); H,W=1296,2816; sky=s['Combined'][...,:3]; base=np.clip(s['Diffuse Color']+s['Glossy Color']-.035,0,1)
    n=np.stack([s['Normal.X'],s['Normal.Y'],s['Normal.Z']],-1); print('sky',np.percentile(sky,[1,50,99]),'base',np.percentile(base,[1,50,99]))
    Image.fromarray(q(sky)).save(O+'open.webp',quality=88,method=6); Image.fromarray(q(base)).save(O+'base.webp',quality=86,method=6)
    metal=np.clip(s['Glossy Color'].mean(-1)*3.2-.12,0,1); m=half(n)*.5+.5; k=half(metal[...,None])[...,0]
    sheet=np.concatenate([m[...,0],m[...,1],k],0); Image.fromarray((np.clip(sheet,0,1)*255+.5).astype('u1')).save(O+'form.webp',quality=92,method=6)
    l=read('lamp_648.exr')['Combined'][...,:3]; print('lamp',np.percentile(l,[1,50,99,99.9])); Image.fromarray(q(l/np.percentile(l,99.7))).save(O+'lamp.webp',quality=84,method=6)
main()
