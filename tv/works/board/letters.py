# only the letters that are written on the board: python3 letters.py themes/board/lessons.js themes/board FOLDER, with the two typefaces in that folder; to be run again when a text changes
import sys,re,subprocess
src=open(sys.argv[1],encoding='utf8').read(); out=sys.argv[2]; T=sys.argv[3]; chars=set(src)|set('0123456789 .,도교시시작다음')
from fontTools import subset
for f,name,keep in (('nanumpenscript_NanumPenScript-Regular.ttf','chalk.woff2',lambda c:ord(c)<0x2100 or 0xac00<=ord(c)<=0xd7a3 or c in '—…'),('kai.ttf','kai.woff2',lambda c:c in '溫故知新你好こんにちはXin chào')):
    t=''.join(sorted(c for c in chars if keep(c) and ord(c)>=32)); o=subset.Options(); o.flavor='woff2'; o.layout_features=['kern']; o.name_IDs=['*']; ft=subset.load_font(f'{T}/{f}',o); s=subset.Subsetter(o); s.populate(text=t); s.subset(ft); subset.save_font(ft,f'{out}/{name}',o); miss=[c for c in t if ord(c) not in ft.getBestCmap()]; print(name,len(t),'missing',miss)
