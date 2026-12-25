# a browser may keep a file for ten minutes: a new page together with an old script shows nothing. So every page names its scripts and styles with a mark of what is in them.
# run it before every commit: python3 tv/stamp.py        only look: python3 tv/stamp.py --check
import glob, hashlib, os, re, sys
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
late = []
for page in ['index.html'] + glob.glob('preview/*.html') + glob.glob('themes/**/*.html', recursive=True):
    text = open(page, encoding='utf8', newline='').read()
    def mark(m):
        f = os.path.normpath(os.path.join(os.path.dirname(page), m[2]))
        return f'{m[1]}="{m[2]}?v={hashlib.sha1(open(f, "rb").read()).hexdigest()[:8]}"' if os.path.exists(f) else m[0]
    new = re.sub(r'\b(src|href)="([\w./-]+\.(?:js|css))(?:\?v=\w+)?"', mark, text)
    if new != text:
        late.append(page)
        if '--check' not in sys.argv: open(page, 'w', encoding='utf8', newline='').write(new)
print(('not marked: ' if '--check' in sys.argv else 'marked: ') + ', '.join(late) if late else 'all well')
sys.exit(bool(late) and '--check' in sys.argv)
