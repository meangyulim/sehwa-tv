# the contour lines of Jeju: every 150 m, as strokes for a piece of chalk (jeju.json, the list in themes/board/jeju.js)
import sys,os,json; sys.path.insert(0,os.path.dirname(os.path.abspath(__file__))+'/..'); sys.path.append(sys.path[0])
import numpy as np, contourpy, math
from scipy.ndimage import gaussian_filter
from tiles import dem,xy
z=10; a,b=xy(126.10,33.60,z),xy(127.02,33.16,z); x0,x1,y0,y1=int(a[0]),int(b[0]),int(a[1]),int(b[1]); H=dem(z,x0,x1,y0,y1); print(H.shape,H.max())
px=lambda lon,lat:((xy(lon,lat,z)[0]-x0)*256,(xy(lon,lat,z)[1]-y0)*256); cx,cy=px(126.555,33.385); k=118/(px(126.98,33.3)[0]-px(126.13,33.3)[0])
def lines(level,sig,least):
    G=gaussian_filter(np.where(H<0,-30 if level<5 else H,H),sig); out=[]
    for l in contourpy.contour_generator(z=G,line_type='Separate').lines(level):
        n=np.hypot(*np.diff(l,axis=0).T).sum()
        if n<least: continue
        p=l[::1]; q=[p[0]]                                   # points two and a half apart
        for r in p[1:]:
            if np.hypot(*(r-q[-1]))>3.2: q.append(r)
        q.append(p[-1]); q=(np.array(q)-[cx,cy])*[k,-k]; out.append(q)
    return sorted(out,key=len,reverse=True)
R=[]
for lv,s,m in [(1,1.2,60)]+[(h,2.2,34) for h in range(150,1900,150)]:
    for q in lines(lv,s,m): R.append([lv]+[int(round(v*10)) for v in q.ravel()])
top=np.unravel_index(H.argmax(),H.shape); print('top',(top[1]-cx)*k,-(top[0]-cy)*k,'lines',len(R),'points',sum(len(r)//2 for r in R))
xs=np.concatenate([np.array(r[1::2]) for r in R])/10; ys=np.concatenate([np.array(r[2::2]) for r in R])/10; print(xs.min(),xs.max(),ys.min(),ys.max())
# written small: the first point, then the steps
s=json.dumps([[r[0],r[1],r[2]]+[int(v) for v in np.diff(np.array(r[1:]).reshape(-1,2),axis=0).ravel()] for r in R],separators=(',',':')); open('jeju.json','w').write(s); print(len(s))
