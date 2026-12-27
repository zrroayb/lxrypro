# the mark: a lintel over four arches that open wider and wider; the widest is the red one
W=[9,14,21,31];P=6;H=62;TOP=7
def arch(x,w,h=H,top=TOP):r=w/2;return f'M{x} {h}V{top+r}A{r} {r} 0 0 1 {x+w} {top+r}V{h}Z'
def mark(ink='currentColor',red='#c92d18'):
    x=P;d='';xs=[]
    for w in W:xs.append((x,w));d+=arch(x,w);x+=w+P
    tot=x
    return tot,f'<path fill="{ink}" fill-rule="evenodd" d="M0 0H{tot}V{H}H0Z{d}"/>'+(f'<path fill="{red}" d="{arch(*xs[-1])}"/>' if red else '')
def svg(ink='#1c1f20',red='#c92d18',extra=''):
    t,b=mark(ink,red);return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {t} {H}"{extra}>{b}</svg>'
if __name__=='__main__':
    print(mark()[0]);open('t/logo.html','w').write('<style>@font-face{font-family:A;src:url(../live/fonts/archivo-latin.woff2);font-weight:100 900;font-stretch:62% 125%}body{margin:0;font-family:A;display:grid;grid-template-columns:1fr 1fr}div{height:300px;display:flex;align-items:center;justify-content:center;gap:26px;font-size:92px;font-weight:650;font-stretch:88%;letter-spacing:-.045em}svg{height:92px}</style>'
    +f'<div style="background:#e4e7e6">{svg()}Revakta</div><div style="background:#1c1f20;color:#e4e7e6">{svg("#e4e7e6")}Revakta</div><div style="background:#c92d18;color:#fff">{svg("#fff",None)}Revakta</div><div style="background:#e4e7e6"><span style="display:contents">{svg(extra=" style=height:24px")}{svg(extra=" style=height:44px")}{svg(extra=" style=height:180px")}</span></div>')
