import sys,io,os,ast,math,random,datetime,copy,re,json,tempfile,traceback,builtins,unittest
R0=random.Random(7)
DEF={'getValues':lambda r,i:[r.randint(-9,30) for _ in range(r.randint(4,7))],
'getNumbers':lambda r,i:r.sample(range(-9,40),r.randint(4,7)),
'getFirst':lambda r,i:[r.randint(0,20) for _ in range(r.randint(2,4))],
'getSecond':lambda r,i:[r.randint(0,20) for _ in range(r.randint(1,4))],
'getLimit':lambda r,i:[1,5,10,20][i%4],'getStart':lambda r,i:[3,1,6,9][i%4],'getSize':lambda r,i:[1,2,3,4][i%4],
'getNumber':lambda r,i:[1,4,7,10][i%4],'getSeconds':lambda r,i:r.randint(0,5000),
'getWord':lambda r,i:['Python','programare','algoritm','cod42'][i%4],'getText':lambda r,i:['abc','Hello World','a b','Python'][i%4],
'getName':lambda r,i:['Ana','Mihai','Elena','Ion'][i%4],'getGrade':lambda r,i:[9,5,10,7][i%4],'getAge':lambda r,i:[20,17,18,35][i%4],
'getPrice':lambda r,i:[10.5,20,4.5,99.99][i%4],'getQuantity':lambda r,i:[2,11,5,20][i%4],
'getA':lambda r,i:[3,10,5,7][i%4],'getB':lambda r,i:[4,2,5,3][i%4],'getX':lambda r,i:[2.5,7,9.1,1][i%4],'getY':lambda r,i:[16,9,2,25][i%4],
'getTicket':lambda r,i:[True,False,True,False][i%4],'getVip':lambda r,i:[False,True,False,False][i%4],'getLicense':lambda r,i:[True,False,True,True][i%4],
'getLines':lambda r,i:[['a','b'],['x'],['un','doi','trei']][i%3],'getLine':lambda r,i:['nou','x y'][i%2],'getFiles':lambda r,i:[['a.txt','b.txt']][0],
'getProducts':lambda r,i:[['Bread',4.5],['Milk',3]],'getPeople':lambda r,i:['Ana','Bob','Cris','Dan','Eva'],'getRadius':lambda r,i:[1,2.5,10,0.5][i%4],
'getWords':lambda r,i:['ana','bob','dan'],'getTarget':lambda r,i:['bob','eva'][i%2],'getOptional':lambda r,i:[None,'x'][i%2],'getScore':lambda r,i:[95,85,72,40][i%4]}
class Item:
    def __init__(s,d): s.d=d; s.saved=[]
    def __getattr__(s,k):
        if k.startswith('get') and k in s.d:
            v=s.d[k]; return lambda: copy.deepcopy(v)
        if k.startswith('save'): return lambda *a: s.saved.append(a[0] if len(a)==1 else a)
        raise AttributeError(k)
ENV={'math':math,'random':random,'os':os,'sys':sys,'datetime':datetime,'ast':ast,'io':io}
def ev(x): return eval(x,dict(ENV)) if isinstance(x,str) else x
def cases_for(src,spec,n):
    names=sorted(set(re.findall(r'item\.(get\w+)\(',src)))
    g=ev(spec.get('g')) or {}
    r=random.Random(11);out=[]
    for i in range(n):
        d={}
        for k in set(names)|set(g):
            if k in g: d[k]=g[k][i%len(g[k])]
            elif k in DEF: d[k]=DEF[k](r,i)
            else: d[k]=i+1
        out.append(d)
    return out
def execute(src,d=None,files=None,argv=(),stdin=None,subs=None):
    wd=tempfile.mkdtemp();os.chdir(wd)
    for k,v in (files or {}).items(): open(k,'w').write(v)
    for name,val in (subs or {}).items():
        src=re.sub(r'(?m)^%s\s*=.*$'%re.escape(name),lambda m:'%s = %r'%(name,val),src,count=1)
    item=Item(d or {});ns={'item':item,'__name__':'__main__'}
    out=io.StringIO();old=(sys.stdout,sys.stderr,sys.stdin,sys.argv,builtins.input)
    sys.stdout=out;sys.stderr=io.StringIO();sys.stdin=io.StringIO('\n'.join(stdin or [])+'\n');sys.argv=['task.py']+list(argv)
    def _inp(p=''):
        l=sys.stdin.readline()
        if l=='': raise EOFError('EOF when reading a line')
        return l.rstrip('\n')
    builtins.input=_inp;err=None
    try: exec(compile(src,'task.py','exec'),ns)
    except SystemExit: pass
    except BaseException as e:
        ln=None
        if isinstance(e,SyntaxError): ln=e.lineno; err='SyntaxError: %s (line %s)'%(e.msg,ln)
        else:
            tb=[f for f in traceback.extract_tb(e.__traceback__) if f.filename=='task.py']
            err='%s: %s%s'%(type(e).__name__,e,' (line %d)'%tb[-1].lineno if tb else '')
    finally: sys.stdout,sys.stderr,sys.stdin,sys.argv,builtins.input=old
    return ns,out.getvalue(),err,item
def readf(names):
    return {n:(open(n).read() if os.path.exists(n) else None) for n in names}
def same(a,b):
    if isinstance(a,float) or isinstance(b,float):
        try: return abs(float(a)-float(b))<1e-6
        except Exception: return False
    if isinstance(a,(list,tuple)) and isinstance(b,(list,tuple)): return type(a)==type(b) and len(a)==len(b) and all(same(x,y) for x,y in zip(a,b))
    return a==b
def prelude(starter,outs,subs):
    keep=[l for l in starter.split('\n') if re.match(r'^(import \w+(, ?\w+)*$|\w+\s*=\s*(item\.\w+\(\)|[\d.\[\]\'"{(\-]+.*)$)',l)]
    keep=[l for l in keep if l.split('=')[0].strip() not in outs or 'item.' in l]
    def ok(l):
        try: ast.parse(l);return True
        except SyntaxError: return False
    keep=[l for l in keep if ok(l)]
    return '\n'.join(keep)
def grade(task):
    src=task['src'];spec=task['spec'];starter=task['starter'];k=spec['k'];res=[]
    def add(name,ok,detail=''): res.append({'name':name,'passed':bool(ok),'detail':detail})
    err=None;stdout=''
    try: ast.parse(src)
    except SyntaxError as e:
        return {'ratio':0,'cases':[{'name':'Sintaxă','passed':False,'detail':'SyntaxError: %s (line %s)'%(e.msg,e.lineno)}],'stdout':'','error':'SyntaxError: %s (line %s)'%(e.msg,e.lineno)}
    if k in('v','io'):
        outs=set(spec.get('o') or [])
        subd=ev(spec.get('sub')) or {}
        files=ev(spec.get('files'));argv=ev(spec.get('argv'));stdins=ev(spec['i']) if k=='io' else None
        n=len(stdins) if stdins else (len(files) if files and not subd and not spec.get('g') else spec.get('n',4))
        if subd: n=max(len(v) for v in subd.values())
        cs=cases_for(starter+'\n'+src,spec,n)
        for i in range(n):
            sb={a:b[i%len(b)] for a,b in subd.items()}
            fl=files[i%len(files)] if files else None
            av=[argv[i%len(argv)]] if argv else []
            si=ev(stdins[i%len(stdins)]) if stdins else None
            ns,out,e,it=execute(src,cs[i],fl,av,si,sb)
            sf=readf(spec.get('rf') or [])
            ref=prelude(starter,outs,sb)+'\n'+spec['s']
            for a,b in sb.items(): ref=re.sub(r'(?m)^%s\s*=.*$'%re.escape(a),lambda m:'%s = %r'%(a,b),ref,count=1)
            rn,rout,re_,rit=execute(('import math,random,os,sys,datetime\n'+ref),cs[i],fl,av,si,{})
            rf=readf(spec.get('rf') or [])
            if e: err=err or e
            ok=e is None;det=e or ''
            if ok:
                for o in outs:
                    if o=='__saved__': good=same(it.saved,rit.saved)
                    else: good=o in ns and same(ns[o],rn.get(o))
                    if not good: ok=False;det='%s = %r, așteptat %r'%(o,it.saved if o=='__saved__' else ns.get(o,'<lipsește>'),rit.saved if o=='__saved__' else rn.get(o));break
                if ok and k=='io' or ok and spec.get('p'):
                    if out.strip()!=rout.strip(): ok=False;det='ieșire: %r, așteptat %r'%(out.strip(),rout.strip())
                if ok and sf!=rf: ok=False;det='conținutul fișierului diferă'
            stdout=stdout or out
            add('Test %d'%(i+1),ok,det)
    elif k=='f':
        ns,out,e,it=execute(src,cases_for(src,{},1)[0],None,(),None,None);stdout=out;err=e
        f=ns.get(spec['f']);rn={'__builtins__':builtins}
        rn.update(ENV)
        rs=spec['s']
        ref=eval(rs,rn) if rs.startswith('lambda') else (exec(rs,rn) or rn['f'])
        if not callable(f): add('Funcția %s există'%spec['f'],False,'Funcția nu este definită')
        else:
            add('Funcția %s există'%spec['f'],True)
            if spec.get('doc'):
                d=f.__doc__ or ''
                add('Docstring',bool(d.strip()) and (spec['doc']is True or spec['doc'] in d))
            for j,args in enumerate(ev(spec['calls'])):
                def call(fn):
                    try: return fn(*copy.deepcopy(args))
                    except BaseException as ex: return ('EXC',type(ex).__name__)
                a=call(f);b=call(ref)
                add('%s%r'%(spec['f'],args),same(a,b),'' if same(a,b) else 'rezultat %r, așteptat %r'%(a,b))
    elif k=='c':
        ns,out,e,it=execute(src,cases_for(src,{},1)[0],None,(),None,None);stdout=out;err=e
        def Rr(sub=None):
            r2,_,_,_=execute(src,cases_for(src,{},1)[0],None,(),None,{a:b[0] if isinstance(b,list) and len(b)==1 else b for a,b in (sub or {}).items()})
            return r2
        env=dict(ENV);exec(spec['c'],env)
        if e: add('Rulare',False,e)
        else:
            try:
                for nm,ok in env['check'](src,ns,ast.parse(src),Rr): add(nm,ok)
            except BaseException as ex: add('Verificare',False,'%s: %s'%(type(ex).__name__,ex))
    if spec.get('must'):
        add('Cerință structurală',re.search(spec['must'],src) is not None)
    tot=len(res) or 1
    return {'ratio':sum(1 for r in res if r['passed'])/tot,'cases':res,'stdout':stdout,'error':err or ''}
def run_job(js):
    job=json.loads(js);out={}
    for t in job['tasks']:
        if job['mode']=='run':
            sp=t['spec'];stdin=None
            if sp['k']=='io': stdin=ev(ev(sp['i'])[0])
            fl=(ev(sp.get('files')) or [None])[0] if sp.get('files') else None
            cs=cases_for(t['starter']+'\n'+t['src'],sp,1)[0]
            sb={a:b[0] for a,b in (ev(sp.get('sub')) or {}).items()} if sp['k']!='io' else {}
            ns,o,e,it=execute(t['src'],cs,fl,(),stdin,None)
            out[t['id']]={'stdout':o,'error':e or ''}
        else:
            try: out[t['id']]=grade(t)
            except BaseException as ex: out[t['id']]={'ratio':0,'cases':[{'name':'Evaluare','passed':False,'detail':str(ex)}],'stdout':'','error':''}
    return json.dumps(out)
