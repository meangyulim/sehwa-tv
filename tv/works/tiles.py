# heights from the open Terrain Tiles on AWS, a rectangle of tiles as one array. What was fetched is kept in the folder it is run from
import sys,os,io,math,urllib.request,concurrent.futures as cf,numpy as np
from PIL import Image
D=os.getcwd()+'/tiles/'; os.makedirs(D,exist_ok=True)
def xy(lon,lat,z): n=2**z; return (lon+180)/360*n,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
def get(url,name):
    f=D+name
    if not os.path.exists(f):
        for k in range(4):
            try: b=urllib.request.urlopen(url,timeout=25).read(); open(f,'wb').write(b); break
            except Exception as e:
                if k==3: raise
    return Image.open(f)
def grid(z,x0,x1,y0,y1,url,name,conv):
    with cf.ThreadPoolExecutor(12) as p: r=list(p.map(lambda q:conv(get(url.format(z=z,x=q[0],y=q[1]),f'{name}_{z}_{q[0]}_{q[1]}')),[(x,y) for y in range(y0,y1+1) for x in range(x0,x1+1)]))
    w=x1-x0+1; return np.concatenate([np.concatenate(r[i*w:(i+1)*w],1) for i in range(y1-y0+1)],0)
def dem(z,x0,x1,y0,y1):
    def c(i): a=np.asarray(i.convert('RGB')).astype(float); return a[...,0]*256+a[...,1]+a[...,2]/256-32768
    return grid(z,x0,x1,y0,y1,'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png','dem',c)
