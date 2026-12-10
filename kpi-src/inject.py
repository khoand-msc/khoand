import json
def tbpk(t):
    if not t or 'list' not in t or t.get('pk'): return t
    C=[1,2,6,8];D=[{} for _ in C];A=[[] for _ in C];L=[]
    for x in t['list']:
        y=list(x)
        for j,c in enumerate(C):
            v=x[c] if c<len(x) else None;k=json.dumps(v,ensure_ascii=False)
            if k not in D[j]:D[j][k]=len(A[j]);A[j].append(v)
            y[c]=D[j][k]
        L.append(y)
    o=dict(t);o['list']=L;o['pk']=C;o['d']=A;return o
s=json.load(open('/home/claude/kpi/state_live.json',encoding='utf8'))
def sfpk(a,b):
    if not a or not b or b.get('_df'): return b
    o={'_df':1,'pos':{}}
    for k in b:
        if k!='pos' and b[k]!=a.get(k): o[k]=b[k]
    for p_,x in b['pos'].items():
        y=a['pos'].get(p_)
        if y is None: o['pos'][p_]={'__f':1,'v':x};continue
        d={q:v for q,v in x.items() if y.get(q)!=v or q not in y}
        rm=[q for q in y if q not in x]
        if rm: d['__x']=rm
        if d: o['pos'][p_]=d
    o['__np']=list(b['pos'].keys());return o
if s.get('salesF') and s.get('sales'): s['salesF']=sfpk(s['sales'],s['salesF'])
for m,a in (s.get('arch') or {}).items():
    if a and a.get('tbbh'):a['tbbh']=tbpk(a['tbbh'])
    if a and a.get('salesF') and a.get('sales'):a['salesF']=sfpk(a['sales'],a['salesF'])
if s.get('tbbh'):s['tbbh']=tbpk(s['tbbh'])
h=open('/home/claude/kpi/kpi-dashboard.html',encoding='utf8').read()
st=json.dumps(s,ensure_ascii=False,separators=(',',':')).replace('</','<\\/')
i=h.index('<script id="kpi-state"');i=h.index('>',i)+1;j=h.index('</script>',i)
h=h[:i]+st+h[j:]
e=open('/home/claude/kpi/engine.js',encoding='utf8').read()
i=h.index('<script id="kpi-engine">')+len('<script id="kpi-engine">');j=h.index('</script>',i);h=h[:i]+e+h[j:]
u=open('/home/claude/kpi/ui.js',encoding='utf8').read()
i=h.index('<script id="kpi-ui">')+len('<script id="kpi-ui">');j=h.index('</script>',i);h=h[:i]+u+h[j:]
open('/home/claude/kpi/kpi-dashboard.html','w',encoding='utf8').write(h);print('injected',len(h.encode()))
