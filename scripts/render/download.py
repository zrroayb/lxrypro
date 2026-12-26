import sys,glob,os,urllib.request,hashlib
from concurrent.futures import ThreadPoolExecutor as T
want=dict(a.split(':') for a in sys.argv[1:]);J=[]
for f in glob.glob('man/*.tsv'):
    for l in open(f).read().splitlines()[1:]:
        p,b,sha,*_=l.split('\t');a=p.split('/')
        if a[0] in want and (a[1]==want[a[0]] or f'_{want[a[0]]}.' in a[-1]) and not '..' in p:J.append((os.path.basename(f)[:-4],p,int(b),sha))
def go(j):
    r,p,b,s=j;o='as/'+p
    if not os.path.exists(o):
        os.makedirs(os.path.dirname(o),exist_ok=True);urllib.request.urlretrieve(f'https://raw.githubusercontent.com/zuujis-cc0/{r}/HEAD/{p}',o)
    return hashlib.sha256(open(o,'rb').read()).hexdigest()==s,p,b
R=list(T(12).map(go,J));print(len(R),'dosya',sum(r[2] for r in R)//1000000,'MB, bozuk:',[r[1] for r in R if not r[0]]);print({w for w in want}-{j[1].split('/')[0] for j in J})
