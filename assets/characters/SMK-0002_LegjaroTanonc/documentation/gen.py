import numpy as np, json, struct, os, hashlib
from skimage.measure import marching_cubes
OUT='/home/claude/b/pkg2/assets'; D=OUT+'/characters/SMK-0002_LegjaroTanonc'
for s in ['model','config','animations','textures','materials','previews','documentation','tests']: os.makedirs(D+'/'+s,exist_ok=True)
def hx(h): return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)])
SKIN=hx('#F6BC97');HAIR=hx('#CDBBEA');HAIR2=hx('#E6DCF8');TEAL=hx('#B5A0E0');CLOTH=hx('#1B2791');CL2=hx('#4A2FA8');GOLD=hx('#F7B92D');GEM=hx('#4FF3FD');SMOKE=hx('#A892F5');GLOW=hx('#D1F6FD')
WHITE=hx('#FBF7FF');IRIS=hx('#08666E');IRIS2=hx('#35D6D0');DARK=hx('#1A0B33');LIP=hx('#B9536A');MOUTH=hx('#5A1830');BROW=hx('#8A6A96');BLUSH=hx('#F08C86');FRECK=hx('#C97B5E')
BONES=[('root',None,(0,0,0)),('hips','root',(0,.93,0)),('chest','hips',(0,1.08,0)),('head','chest',(0,1.27,0))]
for s,n in ((1,'L'),(-1,'R')):
    BONES+=[('shoulder'+n,'chest',(s*.17,1.17,0)),('elbow'+n,'shoulder'+n,(s*.31,.99,.03)),('wrist'+n,'elbow'+n,(s*.44,.88,.10))]
TAILCP=np.array([(0,1.02,0),(0,.86,-.01),(.04,.68,-.07),(.16,.52,-.12),(.13,.36,-.05),(-.07,.27,.02),(-.17,.17,-.02),(-.07,.07,-.08),(.10,.06,-.08),(.21,.14,-.05)])
def catmull(P,t):
    P=np.asarray(P,float);n=len(P)-1;x=np.clip(t,0,1)*n;i=np.minimum(x.astype(int),n-1);u=(x-i)[:,None]
    p0=P[np.maximum(i-1,0)];p1=P[i];p2=P[i+1];p3=P[np.minimum(i+2,n)]
    return .5*(2*p1+(-p0+p2)*u+(2*p0-5*p1+4*p2-p3)*u*u+(-p0+3*p1-3*p2+p3)*u**3)
tp=catmull(TAILCP,np.linspace(0,.9,8))
for k in range(8): BONES.append(('tail%d'%(k+1),'hips' if k==0 else 'tail%d'%k,tuple(tp[k])))
BONES.append(('orb','wristL',(.535,.965,.17)))
BI={b[0]:i for i,b in enumerate(BONES)}
Q=1.0
def normals(V,F):
    N=np.zeros_like(V);fn=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]])
    for k in range(3): np.add.at(N,F[:,k],fn)
    # weld normals across seams
    _,inv=np.unique(np.round(V,5),axis=0,return_inverse=True);inv=inv.ravel()
    S=np.zeros((inv.max()+1,3));np.add.at(S,inv,N);N=S[inv]
    return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def mesh(V,F,col,mat='matte',bone='head',tag='',extra=None,alpha=None):
    V=np.asarray(V,float);C=np.ones((len(V),4));C[:,:3]=col
    if alpha is not None:C[:,3]=alpha
    J=np.zeros((len(V),4),int);W=np.zeros((len(V),4))
    if isinstance(bone,str):J[:,0]=BI[bone];W[:,0]=1
    else:J,W=bone
    return dict(V=V,F=np.asarray(F,int),C=C,mat=mat,J=J,W=W,tag=tag,extra=extra)
def sweep(cp,rad,col,seg=24,ring=12,flat=1.0,up=(0,0,1),**kw):
    seg=max(5,int(seg*Q));ring=max(5,int(ring*Q));t=np.linspace(0,1,seg);P=catmull(cp,t)
    T=np.gradient(P,axis=0);T/=np.linalg.norm(T,axis=1,keepdims=True)
    R=np.interp(t,np.linspace(0,1,len(rad)),rad)
    u=np.cross(T,np.array(up,float));u/=np.linalg.norm(u,axis=1,keepdims=True)+1e-9;v=np.cross(u,T)
    a=np.linspace(0,2*np.pi,ring,endpoint=False)
    V=P[:,None]+R[:,None,None]*(np.cos(a)[None,:,None]*u[:,None]+flat*np.sin(a)[None,:,None]*v[:,None]);V=V.reshape(-1,3)
    F=[]
    for i in range(seg-1):
        for j in range(ring):
            p=i*ring+j;q=i*ring+(j+1)%ring;F+=[(p,q,p+ring),(q,q+ring,p+ring)]
    a0=len(V);V=np.vstack([V,P[0],P[-1]])
    for j in range(ring):F+=[((j+1)%ring,j,a0),((seg-1)*ring+j,(seg-1)*ring+(j+1)%ring,a0+1)]
    F=np.array(F)
    if np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()<0:F=F[:,::-1]
    tv=np.concatenate([np.repeat(t,ring),[0,1]])
    c=col(V,tv) if callable(col) else col
    m=mesh(V,F,c,**kw);m['t']=tv;return m
def ell(c,r,col,n=20,**kw):
    n=max(6,int(n*Q));m=n*2
    th=np.linspace(0,np.pi,n);ph=np.linspace(0,2*np.pi,m,endpoint=False)
    V=np.array([(np.sin(a)*np.sin(b),np.cos(a),np.sin(a)*np.cos(b)) for a in th for b in ph])
    F=[]
    for i in range(n-1):
        for j in range(m):
            p=i*m+j;q=i*m+(j+1)%m;F+=[(p,p+m,q),(q,p+m,q+m)]
    P=V*np.array(r)+np.array(c)
    return mesh(P,F,col(P,V) if callable(col) else col,**kw)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1);return b*(1-h)+a*h-k*h*(1-h)
def sdE(P,c,r):
    q=(P-c)/r;k0=np.linalg.norm(q,axis=-1);k1=np.linalg.norm(q/r,axis=-1);return k0*(k0-1)/(k1+1e-9)
def headsdf(P):
    d=sdE(P,(0,1.60,0),(.345,.335,.31))
    d=smin(d,sdE(P,(0,1.46,.05),(.245,.18,.235)),.09)
    for s in (-1,1):d=smin(d,sdE(P,(s*.17,1.49,.15),(.12,.10,.11)),.07)
    d=smin(d,sdE(P,(0,1.355,.17),(.08,.055,.08)),.06)
    return smin(d,sdE(P,(0,1.27,-.01),(.09,.10,.09)),.05)
def surf(x,y,lift=0.):
    z=np.linspace(.5,-.1,601);P=np.stack([np.full_like(z,x),np.full_like(z,y),z],1);i=np.argmax(headsdf(P)<0);return np.array([x,y,z[i]+lift])
EY=1.57;EX=.135;ER=np.array([.088,.100,.055])
EZ=surf(EX,EY)[2]-.028
LEATHER=hx('#5E3825');TUNIC=hx('#154650');SCARF=hx('#178B87');MARK=hx('#55E8F0')
def build():
    parts={k:[] for k in ['MagicEffect','Head','Face','Eyes','Eyebrows','Nose','Mouth','Hair','HairAccessories','UpperBody','Clothing','ChestAccessory','SmokeBody']}
    # head
    h=.0105/max(Q,.28)
    ax=[np.arange(-.45,.45+h,h),np.arange(1.13,2.0+h,h),np.arange(-.4,.42+h,h)]
    P=np.stack(np.meshgrid(*ax,indexing='ij'),-1);V,F,_,_=marching_cubes(headsdf(P),0,spacing=(h,h,h));V+=[a[0] for a in ax];F=F[:,::-1]
    if np.einsum('ij,ij->i',V[F[:,0]],np.cross(V[F[:,1]],V[F[:,2]])).sum()<0:F=F[:,::-1]
    col=np.tile(SKIN,(len(V),1))
    front=np.clip((V[:,2]-.1)/.1,0,1)
    for s in (-1,1):
        w=np.exp(-(((V[:,0]-s*.2)/.065)**2+((V[:,1]-1.48)/.04)**2))*front*.6;col=col*(1-w[:,None])+BLUSH*w[:,None]
    rng=np.random.default_rng(3)
    for s in (-1,1):
        for _ in range(9):
            f=surf(s*rng.uniform(.07,.21),rng.uniform(1.465,1.51))
            w=np.exp(-((np.linalg.norm(V-f,axis=1)/.007)**2))*.8;col=col*(1-w[:,None])+FRECK*w[:,None]
    parts['Head'].append(mesh(V,F,col,tag='head'))
    for s in (-1,1):
        parts['Head'].append(sweep([(s*.30,1.55,-.01),(s*.40,1.58,-.03),(s*.47,1.65,-.06),(s*.53,1.73,-.09)],[.07,.085,.05,.004],SKIN,flat=.45,tag='head'))
        parts['Head'].append(sweep([(s*.33,1.555,.022),(s*.40,1.59,.012),(s*.465,1.65,-.028)],[.018,.038,.004],hx('#E58F7D'),flat=.25,tag='head'))
    # forehead gem and teal markings
    def line(pts,r,col,mat='matte'):
        P=[surf(a,b,.007) for a,b in catmull(np.array([(x,y,0) for x,y in pts]),np.linspace(0,1,12))[:,:2]]
        parts['Face'].append(sweep(P,[r*.4,r,r*.2],col,seg=20,ring=6,mat=mat,tag='head'))
    g=surf(0,1.775,.014)
    for w,h_,col,mat,z in ((.047,.070,GOLD,'gold',0),(.028,.047,GEM*.85,'glow',.012)):
        V=np.array([g+(0,h_,z),g+(w,0,z),g+(0,-h_,z),g+(-w,0,z),g+(0,0,z+.022),g+(0,0,z-.015)])
        F=np.array([(0,3,4),(3,2,4),(2,1,4),(1,0,4),(3,0,5),(2,3,5),(1,2,5),(0,1,5)])
        parts['Face'].append(mesh(V[F].reshape(-1,3),np.arange(24).reshape(8,3),col,mat=mat,tag='head'))
    line([(0,1.70),(0,1.665),(0,1.64)],.007,MARK,'glow')
    for k in (-1,1):
        line([(k*.015,1.70),(k*.06,1.735),(k*.075,1.79)],.006,MARK,'glow')
        line([(k*.19,1.50),(k*.235,1.485),(k*.255,1.51),(k*.232,1.525),(k*.222,1.508)],.0055,MARK,'glow')
    # eyes
    for s in (-1,1):
        c=np.array([s*EX,EY,EZ])
        def ecol(P,U,s=s):
            x=(P[:,0]-s*EX)/ER[0]+s*.06;y=(P[:,1]-EY)/ER[1]+.02;r=np.sqrt(x*x+(y*.93)**2);C=np.tile(WHITE,(len(P),1))
            fz=U[:,2]>0
            ir=fz&(r<.70);g=np.clip((-y+.35),0,1)[:,None];C[ir]=(IRIS*(1-g)+IRIS2*g)[ir]
            C[fz&(r<.70)&(r>.60)]=hx('#043A46');C[fz&(r<.36)]=DARK
            C[fz&(((x+.22)**2+(y-.27)**2)<.028)]=(1,1,1);C[fz&(((x-.2)**2+(y+.22)**2)<.006)]=(1,1,1)
            C[(y>.6)]*=.82
            return C
        parts['Eyes'].append(ell(c,ER,ecol,n=56,mat='gloss',tag='eye'))
        # eyelid patch: open = narrow rim, closed = covers eye
        nu=max(8,int(22*Q));nv=max(4,int(9*Q));u=np.linspace(-1.08,1.08,nu);v=np.linspace(0,1,nv)
        def lidpos(low):
            out=[]
            for vv in v:
                for uu in u:
                    e=np.sqrt(max(0,1-(uu/1.09)**2));top=e*1.04;bot=low(e,uu)
                    y=top+(bot-top)*vv;z=np.sqrt(max(0,1-(uu/1.12)**2-(y/1.08)**2))
                    out.append(c+np.array([uu*ER[0],y*ER[1],z*ER[2]*1.07+.004]))
            return np.array(out)
        op=lidpos(lambda e,uu:e*.74+.02);cl=lidpos(lambda e,uu:-1.04*e)
        F=[]
        for i in range(nv-1):
            for j in range(nu-1):
                p=i*nu+j;F+=[(p,p+nu,p+1),(p+1,p+nu,p+nu+1)]
        parts['Eyes'].append(mesh(op,F,SKIN*.97,tag='lid',extra=(cl-op,s)))
        for P0,P1,r in ((op,cl,.0085),):
            a=P0[-nu:];b=np.array([c+np.array([uu*ER[0],-.3*np.sqrt(max(0,1-(uu/1.09)**2))*ER[1],np.sqrt(max(0,1-(uu/1.12)**2-.08*max(0,1-(uu/1.09)**2)))*ER[2]*1.07+.009]) for uu in u])
            m=sweep(a[1:-1],[.002,r,r,.003],DARK,seg=nu-2,ring=7,tag='lid')
            m2=sweep(b[1:-1],[.002,r,r,.003],DARK,seg=nu-2,ring=7);m['extra']=(m2['V']-m['V'],s);parts['Eyes'].append(m)
        # brows
        pts=[surf(s*x,y,.014) for x,y in ((.055,1.695),(.11,1.718),(.17,1.718),(.21,1.70))]
        parts['Eyebrows'].append(sweep(pts,[.012,.017,.012,.003],BROW,flat=.6,tag='brow',extra=s))
    parts['Nose'].append(ell(surf(0,1.488,-.008),(.033,.027,.030),SKIN*np.array([1,.93,.92]),n=16,tag='nose'))
    # mouth: filled smile
    nx=max(10,int(28*Q));ny=max(4,int(10*Q));MW=.078;my=1.425
    V=[];rel=[]
    for j,v in enumerate(np.linspace(0,1,ny)):
        for u in np.linspace(-1,1,nx):
            top=.004+.012*u*u;bot=-.040*(1-u*u)+.012*u*u;y=my+top*(1-v)+bot*v
            V.append(surf(u*MW,y,.007));rel.append((u,v))
    F=[]
    for i in range(ny-1):
        for j in range(nx-1):
            p=i*nx+j;F+=[(p,p+nx,p+1),(p+1,p+nx,p+nx+1)]
    rel=np.array(rel);col=np.tile(MOUTH,(len(V),1));col[(rel[:,1]<.2)&(np.abs(rel[:,0])<.7)]=(1,.97,.95);col[(rel[:,1]>.65)&(np.abs(rel[:,0])<.6)]=hx('#E86A82')
    parts['Mouth'].append(mesh(V,F,col,tag='mouth',extra=rel))
    for row in (0,ny-1):
        parts['Mouth'].append(sweep(np.array(V)[row*nx:(row+1)*nx][::max(1,nx//9)].tolist()+[V[row*nx+nx-1]],[.002,.0065,.002],LIP,seg=nx,ring=7,tag='mouth',extra='lip'))
    # hair: cap + locks
    C=np.array([0,1.63,-.02]);R=np.array([.372,.36,.345])
    def sph(th,ph,k=1.0): th,ph=np.radians(th),np.radians(ph);return C+R*k*np.array([np.sin(th)*np.sin(ph),np.cos(th),np.sin(th)*np.cos(ph)])
    m=ell(C,R*.985,HAIR,n=40,mat='hair')
    U=(m['V']-C)/R;th=np.degrees(np.arccos(np.clip(U[:,1]/np.linalg.norm(U,axis=1),-1,1)));ph=np.degrees(np.arctan2(U[:,0],U[:,2]))
    lim=np.interp(np.abs(ph),[0,30,60,80,110,180],[38,42,58,70,114,122])
    keep=(th<=lim+9)[m['F']].any(1);m['F']=m['F'][keep]
    t2=np.radians(np.minimum(th,lim));p2=np.radians(ph);m['V']=C+R*.985*np.stack([np.sin(t2)*np.sin(p2),np.cos(t2),np.sin(t2)*np.cos(p2)],1);parts['Hair'].append(m)
    rng=np.random.default_rng(11)
    def lock(path,w,col,k=0):
        pts=[sph(*p) for p in path]
        def c(V,t,col=col):
            g=(t**1.5)[:,None]
            return col*(1-g*.4)+HAIR2*g*.4 if col is not TEAL else HAIR2*(1-np.clip(t*2,0,1))[:,None]+TEAL*np.clip(t*2,0,1)[:,None]
        parts['Hair'].append(sweep(pts,[w*.55,w,w*.75,.003],c,seg=22,ring=10,flat=.55,up=tuple((pts[1]-C)),mat='hair'))
    def strand(pts,w,col=HAIR,flat=.5):
        def c(V,t):return col*(1-t[:,None]*.7)+hx('#F8F4FF')*t[:,None]*.7
        pts=[np.array(p,float) for p in pts]
        parts['Hair'].append(sweep(pts,[w*.45,w,w*.7,.002],c,seg=22,ring=9,flat=flat,up=tuple(pts[1]-C),mat='hair'))
    # swept fringe and temples
    for i,col in enumerate([HAIR2,HAIR,TEAL,HAIR2,HAIR]):
        lock([(6+i*3,44,1.03),(20+i*5,16-i*5,1.16),(33+i*5,-14-i*8,1.17),(44+i*7,-42-i*6,1.16),(38+i*9,-62-i*8,1.28)],.058,col)
    for i in range(3):
        lock([(12+i*5,48,1.04),(30+i*6,46+i*6,1.15),(44+i*9,44+i*9,1.16),(56+i*10,50+i*9,1.16),(54+i*12,62+i*10,1.28)],.048,(HAIR2,HAIR,TEAL)[i])
    for k in (-1,1):
        for i,(w,e) in enumerate(((.046,0),(.032,8),(.024,-6))):
            lock([(30,k*(58+i*6),1.06),(62+e,k*(66+i*5),1.14),(92+e,k*(58+i*7),1.17),(112+e,k*(50+i*6),1.2),(124+e,k*(62+i*6),1.34)],w,HAIR2 if i else HAIR)
        lock([(25,k*80,1.03),(55,k*105,1.12),(80,k*120,1.1),(100,k*125,1.1),(104,k*108,1.24)],.075,HAIR)
    for i,a in enumerate(range(100,265,20)):
        lock([(45,a,1.0),(78,a+4,1.09),(100,a+8,1.08),(118,a,1.08),(122,a-12,1.2)],.07,HAIR if i%2 else HAIR2)
    # high ponytail
    base=np.array([0,1.955,-.17])
    rng=np.random.default_rng(5)
    for i in range(20):
        a=i*2.4;r=.03+.09*rng.random();o=np.array([np.cos(a)*r,np.sin(a)*r*.6,0])
        drop=.20+.22*rng.random();curl=np.cos(a)*.14
        strand([base+o*.15,base+(o[0]*1.3,.14+o[1]*.5,-.09),base+(o[0]*2.4,.07+o[1],-.26),base+(o[0]*3.0,-drop*.55,-.30),base+(o[0]*2.6+curl,-drop,-.22)],.062+.025*rng.random(),(HAIR,HAIR2,TEAL)[i%3],.65)
    for k in (-1,1,0):
        strand([base,base+(k*.08,.17,-.01),base+(k*.20,.20,-.05),base+(k*.29,.11,-.06),base+(k*.27,.06,-.04)],.045,HAIR2)
    def ring(y,rx,rz,r,col,mat='gold',bone='chest',x=0,z=0,a0=0,a1=360,wave=0,r2=None):
        pts=[(x+rx*np.sin(np.radians(a)),y+wave*np.sin(np.radians(a*2+y*900)),z+rz*np.cos(np.radians(a))) for a in np.linspace(a0,a1,29)]
        return sweep(pts,[r,r2 or r,r],col,seg=44,ring=9,up=(0,1,0),mat=mat,bone=bone)
    A=parts['HairAccessories']
    A.append(ring(1.955,.085,.07,.028,LEATHER,'matte','head',z=-.17));A.append(ring(1.975,.082,.068,.009,GOLD,bone='head',z=-.17))
    for a in (-50,0,50):
        A.append(ell((.105*np.sin(np.radians(a)),1.962,-.17+.09*np.cos(np.radians(a))),(.025,.025,.018),GEM,n=12,mat='glow'))
    for k in (-1,1):
        x,z=k*.375,.03
        A.append(sweep([(x,1.545,z),(x+k*.005,1.48,z)],[.005,.005],GOLD,ring=6,mat='gold'))
        A.append(ell((x+k*.005,1.47,z),(.019,.019,.019),GOLD,n=10,mat='gold'))
        A.append(ell((x+k*.005,1.41,z),(.026,.048,.02),GEM*.75,n=12,mat='gloss'))
        A.append(ell((x+k*.005,1.355,z),(.009,.013,.009),GOLD,n=8,mat='gold'))
    # body
    U=parts['UpperBody'];Cl=parts['Clothing']
    U.append(sweep([(0,1.31,0),(0,1.25,0)],[.075,.08],SKIN,seg=6,ring=20,bone='chest'))
    U.append(sweep([(0,1.26,0),(0,1.17,0),(0,1.04,.005),(0,.93,0),(0,.86,-.01)],[.08,.148,.128,.118,.09],TUNIC,seg=30,ring=32,flat=.8,bone='chest'))
    for i,(y,rx,col) in enumerate(((1.255,.108,SCARF),(1.228,.135,SCARF*.85),(1.198,.145,SCARF*1.12))):
        Cl.append(ring(y,rx,rx*.86,.028,col,'cloth2',wave=.012,r2=.036,a0=i*40,a1=360+i*40))
    Cl.append(sweep([(-.09,1.2,.11),(-.16,1.14,.10),(-.19,1.03,.08),(-.17,.96,.09)],[.02,.043,.035,.012],SCARF,flat=.3,mat='cloth2',bone='chest'))
    Cl.append(sweep([(.13,1.17,.10),(.05,1.09,.136),(-.05,1.01,.125),(-.12,.95,.085)],[.019,.019],hx('#D9CFC0'),flat=.45,mat='cloth2',bone='chest'))
    for y,r,col,mat in ((.945,.026,LEATHER,'matte'),(.975,.008,GOLD,'gold'),(.915,.008,GOLD,'gold')):
        Cl.append(ring(y,.127,.104,r,col,mat,'hips'))
    def panel(grid,col,bone,trim=.009):
        G=np.array(grid);nh,na,_=G.shape;V=G.reshape(-1,3);F=[]
        for j in range(nh-1):
            for i in range(na-1):
                p=j*na+i;F+=[(p,p+na,p+1),(p+1,p+na,p+na+1)]
        Cl.append(mesh(V,F,col,mat='cloth2',bone=bone))
        for path in (G[-1],G[:,0],G[:,-1]):
            Cl.append(sweep(path.tolist(),[trim,trim],GOLD,seg=28,ring=7,mat='gold',bone=bone))
    # tabard flaps
    for a,wd,ln,col in ((0,24,.24,TUNIC),(50,22,.20,LEATHER),(-50,22,.20,LEATHER),(105,26,.17,TUNIC),(-105,26,.17,TUNIC),(180,34,.2,TUNIC)):
        G=[]
        for v in np.linspace(0,1,8):
            row=[]
            for u in np.linspace(-1,1,9):
                t=np.radians(a+u*wd*(1-.2*v));grow=1+.55*v
                row.append((.133*grow*np.sin(t),.93-v*ln-(1-abs(u))*.045*v,.112*grow*np.cos(t)))
            G.append(row)
        panel(G,col,'hips',.007)
        if abs(a)<60:
            p=np.array(G[4][4])*(1,1,1.04)+(0,0,.008)
            Cl.append(ell(p,(.016,.026,.009),GEM,n=10,mat='glow',bone='hips'))
    Cl.append(ell((0,.945,.132),(.045,.05,.018),GOLD,n=14,mat='gold',bone='hips'))
    Cl.append(ell((0,.945,.149),(.025,.031,.012),GEM,n=12,mat='glow',bone='hips'))
    def boxy(c,r,col,**kw):
        m=ell((0,0,0),(1,1,1),col,n=20,**kw);m['V']=np.sign(m['V'])*np.abs(m['V'])**.55*r+np.array(c);return m
    Cl.append(boxy((.16,.87,.09),(.066,.066,.042),LEATHER,bone='hips'))
    Cl.append(boxy((.16,.905,.112),(.072,.036,.036),LEATHER*1.3,bone='hips'))
    Cl.append(ell((.16,.875,.15),(.016,.016,.008),GOLD,n=10,mat='gold',bone='hips'))
    # chest brooch
    B=parts['ChestAccessory'];g=np.array([0,1.11,.15])
    B.append(ell(g,(.043,.058,.016),GOLD,n=14,mat='gold',bone='chest'));B.append(ell(g+(0,0,.015),(.025,.039,.012),GEM,n=12,mat='glow',bone='chest'))
    # back cloak with glowing spiral
    def cloak(u,v):
        return np.array([u*(.15+.14*v),1.22-.55*v-.035*(1-u*u)*v,-.115-.17*v-.03*(1-u*u)+.018*np.sin(u*7)*v])
    G=[[cloak(u,v) for u in np.linspace(-1,1,15)] for v in np.linspace(0,1,14)]
    panel(G,SCARF*.92,'chest',.011)
    pts=[]
    for t in np.linspace(0,1,40):
        a=t*11;r=.012+.088*t
        p=cloak(r*np.cos(a)/.23,.47+r*np.sin(a)/.55);p[2]-=.016;pts.append(p)
    B.append(sweep(pts,[.004,.013,.008],MARK,seg=70,ring=7,mat='glow',bone='chest'))
    # arms
    for s,n in ((1,'L'),(-1,'R')):
        sh,el,wr=[np.array(BONES[BI[k+n]][2]) for k in ('shoulder','elbow','wrist')]
        def skinw(V,a=sh,b=el,c=wr,n=n):
            d=c-a;t=np.clip((V-a)@d/(d@d),0,1);tm=((b-a)@d)/(d@d)
            J=np.zeros((len(V),4),int);W=np.zeros((len(V),4));w=np.clip((t-tm)/.24+.5,0,1)
            J[:,0]=BI['shoulder'+n];J[:,1]=BI['elbow'+n];W[:,0]=1-w;W[:,1]=w;return J,W
        for part,m in (('UpperBody',sweep([sh,el,wr],[.043,.037,.028],SKIN,seg=22,ring=16)),
                       ('Clothing',sweep([sh,sh*.6+el*.4],[.06,.052],TUNIC,seg=16,ring=18))):
            m['J'],m['W']=skinw(m['V']);parts[part].append(m)
        q=el+(s*.015,-.012,0);d=(wr-sh)/np.linalg.norm(wr-sh)
        parts['Clothing'].append(ell(sh+(s*.005,.008,0),(.072,.055,.072),LEATHER,n=18,bone='shoulder'+n))
        parts['Clothing'].append(sweep([el+d*.02,wr-d*.025],[.046,.040],LEATHER,seg=8,ring=20,bone='elbow'+n))
        for a,rr in ((el+d*.015,.049),(el+d*.075,.046),(wr-d*.03,.043)):
            parts['Clothing'].append(sweep([a,a+d*.014],[rr,rr],GOLD,seg=4,ring=20,mat='gold',bone='elbow'+n))
        hand=wr+d*.04
        parts['UpperBody'].append(ell(hand,(.046,.04,.032),SKIN,n=16,bone='wrist'+n))
        for k,off in enumerate((.027,.009,-.009,-.027)):
            a=hand+np.array([s*.02,off,0]);b=a+np.array([s*.055,off*.55-.004,.006+.004*k])
            parts['UpperBody'].append(sweep([a,(a+b)/2+(0,0,.006),b],[.012,.0105,.007],SKIN,seg=8,ring=9,bone='wrist'+n))
        parts['UpperBody'].append(sweep([hand+(0,.01,.01),hand+(s*.018,.04,.035),hand+(s*.04,.055,.045)],[.016,.012,.008],SKIN,seg=8,ring=9,bone='wrist'+n))
    # magic orb (hand held wind sigil)
    o=np.array(BONES[BI['orb']][2]);M=parts['MagicEffect']
    M.append(ell(o,(.04,.04,.04),hx('#E8FDFF'),n=12,mat='glow',bone='orb'))
    for k in range(2):
        pts=[o+np.array([np.cos(t*8+k*np.pi),np.sin(t*8+k*np.pi),.25*np.sin(t*9)])*(.03+.11*t) for t in np.linspace(0,1,30)]
        M.append(sweep(pts,[.022,.018,.001],MARK,seg=40,ring=7,mat='glow',bone='orb'))
    parts['SmokeBody']=smoke_variant('spiral')
    return parts
def tailskin(V):
    d=np.linalg.norm(V[:,None]-tp[None],axis=2);w=np.exp(-((d-d.min(1,keepdims=True))/.07)**2)
    J=np.argsort(-w,axis=1)[:,:4];W=np.take_along_axis(w,J,1);W/=W.sum(1,keepdims=True);return J+BI['tail1'],W
SMOKES=['mist','spiral','vortex','flame','particles']
def smoke_variant(kind):
    cols=dict(mist=('#8C86C8','#C9C6EE'),spiral=('#A892F5','#8FE4FF'),vortex=('#16AFCB','#8CF5FF'),flame=('#8A2BE2','#F08BFF'),particles=('#3F6BFF','#BFEFFF'))
    c1,c2=map(hx,cols[kind]);out=[]
    def col(V,t):
        a=np.clip(t*2.4,0,1)[:,None];b=np.clip((t-.25)*1.5,0,1)[:,None]
        c=TUNIC*(1-a)+c1*a;c=c*(1-b)+c2*b
        k=(np.clip(np.sin(V[:,1]*30+V[:,0]*25+V[:,2]*19),0,1)**5*.7)[:,None];return c*(1-k)+GLOW*k
    def tube(cp,rad,flat=.75,alpha=1,wob=.1,seg=80,ring=24):
        m=sweep(cp,rad,col,seg=seg,ring=ring,flat=flat,mat='smoke');t=m['t'];P=catmull(cp,t);d=m['V']-P
        ang=np.arctan2(d[:,2],d[:,0]);m['V']=P+d*(1+wob*np.sin(3*ang+t*19)*np.sin(np.pi*t))[:,None]
        m['C'][:,3]=np.interp(t,[0,.25,.6,.92,1],[1,.92,.8,.55,.15])*alpha;m['J'],m['W']=tailskin(m['V']);out.append(m)
    def along(u):return catmull(TAILCP,np.clip(u,0,1))
    def helix(k,n,turns,r0,r1,thick,alpha,flat=.5):
        t=np.linspace(0,1,40);a=k*2*np.pi/n+t*turns*2*np.pi;r=np.interp(t,[0,.35,.75,1],[r0,r1,r1*.8,.02])
        tube(along(.06+.9*t)+np.stack([np.cos(a)*r,np.zeros(40),np.sin(a)*r*.8],1),[.003,thick,thick*.8,.002],flat,alpha,.05,60,10)
    rng=np.random.default_rng(9)
    if kind=='spiral':
        tube(TAILCP,[.11,.135,.12,.105,.09,.07,.055,.038,.02,.003],wob=.18)
        for k in range(3):helix(k,3,2.2,.115,.17,.035,.75)
    if kind=='mist':
        tube(TAILCP,[.11,.10,.08,.06,.05,.04,.03,.02,.01,.003],alpha=.75)
        for i in range(90):
            u=rng.uniform(.1,.9);r=.07*(1-u*.6)*rng.uniform(.7,1.3)
            m=ell(along(np.array([u]))[0]+rng.normal(0,.055,3),(r,r*.75,r),col(np.zeros((1,3)),np.array([u]))[0],n=9,mat='smoke',alpha=.14)
            m['J'],m['W']=tailskin(m['V']);out.append(m)
    if kind=='vortex':
        tube(TAILCP,[.11,.09,.06,.045,.035,.028,.022,.016,.01,.003],alpha=.8)
        for k in range(5):helix(k,5,1.6,.12,.24,.022,.85,.3)
        for i in range(6):
            u=.2+i*.13;c=along(np.array([u]))[0];r=.22*(1-u*.65)
            tube([c+(r*np.cos(a),.035*np.sin(a+i),r*np.sin(a)) for a in np.linspace(i,i+5.2,14)],[.002,.017,.002],.35,.65,0,30,8)
    if kind=='flame':
        tube(TAILCP,[.115,.15,.13,.11,.09,.07,.05,.035,.02,.003],wob=.25)
        for i in range(26):
            u=rng.uniform(.1,.85);a=rng.uniform(0,6.28);c=along(np.array([u]))[0];d=np.array([np.cos(a),0,np.sin(a)]);r=.11*(1-u*.6)
            tube([c+d*r*.5,c+d*r*1.4+(0,.06,0),c+d*r*1.35+(0,.16,0),c+d*r*1.8+(0,.23,0)],[.035,.045,.022,.001],.4,.75,0,18,8)
    if kind=='particles':
        tube(TAILCP,[.11,.09,.065,.05,.038,.03,.022,.015,.008,.002],alpha=.65)
        for i in range(240):
            u=rng.uniform(.08,1);c=along(np.array([u]))[0]+rng.normal(0,.075*(1-u*.3),3);r=rng.uniform(.006,.022)
            V=c+np.array([(r,0,0),(-r,0,0),(0,r*1.5,0),(0,-r*1.5,0),(0,0,r),(0,0,-r)])
            F=[(0,2,4),(4,2,1),(1,2,5),(5,2,0),(4,3,0),(1,3,4),(5,3,1),(0,3,5)]
            m=mesh(V,F,GLOW if i%4==0 else col(c[None],np.array([u]))[0],mat='smoke',alpha=.95);m['J'],m['W']=tailskin(m['V']);out.append(m)
    return out
# ---------- morph targets ----------
PARAMS=['faceShape','eyeWidth','eyeHeight','eyeSpacing','eyeTilt','eyebrowShape','browAsymmetry','noseSize','mouthWidth','mouthCurvature','cheekShape']
EXPR=['blink','happy','surprised','curious','energetic','sad','determined','thinking','wink']
TARGETS=PARAMS+EXPR
def morph(name,m):
    V=m['V'];d=np.zeros_like(V);tag=m['tag'];s=np.sign(V[:,0])
    x,y=V[:,0],V[:,1]
    if name=='faceShape' and tag in('head','mouth'):d[:,0]=x*.09*np.clip((1.62-y)/.25,0,1)
    if name=='cheekShape' and tag in('head','mouth'):
        for k in(-1,1):
            w=np.exp(-(((x-k*.21)/.09)**2+((y-1.48)/.07)**2))*(V[:,2]>0);d[:,0]+=k*w*.035;d[:,2]+=w*.022
    if tag in('eye','lid'):
        cx=s*EX
        if name=='eyeWidth':d[:,0]=(x-cx)*.15
        if name=='eyeHeight':d[:,1]=(y-EY)*.15
        if name=='eyeSpacing':d[:,0]=s*.022
        if name=='eyeTilt':d[:,1]=s*(x-cx)*.18
        if name=='eyeSpacing' or name=='eyeWidth':d[:,2]=-.004
    if tag=='lid':
        delta,side=m['extra']
        amt={'blink':1,'happy':.45,'wink':1 if side<0 else 0,'thinking':1,'energetic':1 if side>0 else 0,'curious':-.1,'sad':.25,'determined':.3,'surprised':-.18}.get(name,0)
        d+=delta*amt
    if tag=='brow':
        side=m['extra'];u=(np.abs(x)-.135)/.08
        if name=='eyebrowShape':d[:,1]=.022*(1-u*u)
        if name=='browAsymmetry' and side>0:d[:,1]=.022
        if name=='surprised':d[:,1]=.038
        if name=='happy':d[:,1]=.016
        if name=='sad':d[:,1]=-u*.022
        if name=='determined':d[:,1]=u*.022-.008
        if name=='curious':d[:,1]=.034 if side>0 else .004
        if name=='energetic':d[:,1]=.018
        if name=='thinking':d[:,1]=u*.012+.008
        d[:,2]=d[:,1]*-.1
    if tag=='nose' and name=='noseSize':d=(V-V.mean(0))*.3;d[:,2]+=.002
    if tag=='mouth':
        u=x/.078;my=1.42
        if name=='mouthWidth':d[:,0]=x*.28;d[:,2]=-.006*u*u
        if name=='mouthCurvature':d[:,1]=.02*(u*u-.35)
        if name=='happy':d[:,0]=x*.15;d[:,1]=np.where(y<my,(y-my)*.35,0)
        if name=='surprised':d[:,0]=-x*.45;d[:,1]=(y-my)*.5+np.where(y<my,-.012,.004)
        if name=='sad':d[:,1]=-(y-my)*.65-.026*(u*u-.3);d[:,0]=-x*.2
        if name=='determined':d[:,1]=-(y-my)*.7;d[:,0]=-x*.15
        if name=='curious':d[:,0]=-x*.35;d[:,1]=-(y-my)*.35+x*.12
        if name=='energetic':d[:,0]=x*.2;d[:,1]=np.where(y<my,(y-my)*.5,0)+u*u*.006
        if name=='thinking':d[:,0]=-x*.3+.014;d[:,1]=-(y-my)*.75
        d[:,2]+=.004*(np.abs(d[:,1])>.004)
    return d
# ---------- animation ----------
def quat(e):
    x,y,z=np.array(e)/2
    cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return [sx*cy*cz+cx*sy*sz,cx*sy*cz-sx*cy*sz,cx*cy*sz+sx*sy*cz,cx*cy*cz-sx*sy*sz]
ANIMS={'idle':(3.2,True),'move':(1.6,True),'turn':(1.4,False),'look':(3.0,False),'happy':(1.6,False),'sad':(3.2,True),'surprised':(1.4,False),'wave':(2.0,False),'jump':(1.5,False),'hide':(2.4,False),'glide':(2.4,True),'dash':(.9,True),'float':(4.0,True),'cast':(2.2,False)}
def pose(name,u):
    T=2*np.pi;rot={b[0]:np.zeros(3) for b in BONES};tr={'root':np.zeros(3),'scale':1.0};w={}
    env=float(np.clip(min(u,1-u)/.2,0,1));env=env*env*(3-2*env);b=np.sin(T*u)
    amp,freq,back=.07,1,0.
    tr['root'][1]=.035*b
    rot['head'][2]=.025*b
    for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][2]=s*.06*b
    if name=='move':
        rot['hips'][0]=.22;rot['head'][0]=-.16;back=.15;amp=.12;freq=2
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][1]=s*.65;rot['shoulder'+n][2]=-s*.25+s*.05*np.sin(T*u*2)
    if name=='turn':rot['root'][1]=np.sin(np.pi*u)*1.2;rot['head'][1]=np.sin(T*u)*.35
    if name=='look':rot['head'][1]=np.sin(T*u)*.65;rot['head'][0]=-.08*env;rot['chest'][1]=np.sin(T*u)*.12
    if name=='happy':
        tr['root'][1]+=.07*abs(np.sin(T*u*2))*env;rot['head'][2]=.1*np.sin(T*u*2)*env;w['happy']=env;amp=.14;freq=2
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][2]=s*1.15*env;rot['elbow'+n][2]=s*.4*env
    if name=='sad':
        rot['head'][0]=.24;rot['chest'][0]=.08;tr['root'][1]=-.05+.012*b;w['sad']=1;amp=.03
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][2]=-s*.32
    if name=='surprised':
        w['surprised']=env;tr['root'][2]=-.08*env;tr['root'][1]+=.09*env;rot['head'][0]=-.12*env
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][2]=s*.55*env;rot['elbow'+n][2]=s*.7*env
    if name=='wave':
        w['happy']=.55*env;rot['head'][2]=.09*env;rot['shoulderL'][2]=1.0*env;rot['elbowL'][2]=(.75+.35*np.sin(T*u*4))*env;rot['wristL'][2]=.25*np.sin(T*u*4)*env
    if name=='jump':
        k=np.interp(u,[0,.18,.5,.82,1],[0,-.14,.48,-.08,0]);tr['root'][1]=float(k);w['happy']=env;amp=.16;freq=2
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][2]=s*1.25*env
    if name=='hide':
        k=float(np.clip(min(u,1-u)/.25,0,1));tr['root'][1]=-.42*k;tr['scale']=1-.28*k;rot['head'][0]=.2*k;w['determined']=.0;w['surprised']=.35*k
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][1]=-s*1.1*k;rot['elbow'+n][2]=s*1.2*k
    orb=0.0
    if name in('glide','dash'):
        k=1 if name=='dash' else .55
        rot['hips'][0]=.75*k;rot['head'][0]=-.55*k;back=.2*k;amp=.1;freq=2 if name=='dash' else 1
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][1]=s*1.1*k;rot['shoulder'+n][2]=s*.15+s*.06*np.sin(T*u*2)
    if name=='float':
        tr['root'][1]=.09*b
        for s,n in((1,'L'),(-1,'R')):rot['shoulder'+n][2]=s*(.45+.1*b)
    if name=='cast':
        rot['shoulderL'][1]=-.35*env;rot['shoulderL'][2]=.75*env;rot['elbowL'][2]=.25*env;rot['wristL'][2]=.2*env
        rot['shoulderR'][1]=-.5*env;rot['chest'][1]=-.18*env;orb=env*(1+.15*np.sin(T*u*6))
    tr['orb']=float(orb)
    for i in range(8):
        f=(i+1)/8;ph=T*u*freq-i*.7
        rot['tail%d'%(i+1)]=np.array([back*(.5+f*.5)+amp*.5*np.cos(ph)*f, 0, amp*np.sin(ph)*(.4+f)])
        if name=='turn':rot['tail%d'%(i+1)][1]=-np.sin(np.pi*max(0,u-.04*i))*.12
    if name=='idle':
        w['blink']=max(0,1-abs(u-.72)/.035)
    return rot,tr,w
# ---------- GLB ----------
MATS={'matte':dict(r=.68,m=0),'gloss':dict(r=.12,m=0),'hair':dict(r=.38,m=.05),'gold':dict(r=.28,m=.75,e=(.06,.035,0)),'cloth2':dict(r=.7,m=0,ds=True),'glow':dict(r=.25,m=0,e=(.12,.42,.5)),'smoke':dict(r=.6,m=0,e=(.09,.045,.28),blend=True,ds=True)}
def lin(c):return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def write_glb(path,variant=None):
    global Q
    bin=bytearray();views=[];acc=[]
    def add(a,ctype,typ,mm=False,target=None):
        a=np.ascontiguousarray(a)
        while len(bin)%4:bin.append(0)
        v=dict(buffer=0,byteOffset=len(bin),byteLength=a.nbytes)
        if target:v['target']=target
        views.append(v);bin.extend(a.tobytes())
        d=dict(bufferView=len(views)-1,componentType=ctype,count=len(a),type=typ)
        if mm:d['min']=np.atleast_1d(a.min(0)).tolist();d['max']=np.atleast_1d(a.max(0)).tolist()
        acc.append(d);return len(acc)-1
    f32=lambda a,t,mm=False,tg=None:add(np.asarray(a,np.float32),5126,t,mm,tg)
    mnames=list(MATS);materials=[]
    for n in mnames:
        d=MATS[n];mt=dict(name=n,pbrMetallicRoughness=dict(baseColorFactor=[1,1,1,1],roughnessFactor=d['r'],metallicFactor=d['m']),doubleSided=d.get('ds',False))
        if 'e' in d:mt['emissiveFactor']=list(d['e'])
        if d.get('blend'):mt['alphaMode']='BLEND'
        materials.append(mt)
    nodes=[];pos={b[0]:np.array(b[2]) for b in BONES}
    for n,p,w in BONES:nodes.append(dict(name=n,translation=(pos[n]-(pos[p] if p else 0)).tolist()))
    for i,(n,p,w) in enumerate(BONES):
        if p:nodes[BI[p]].setdefault('children',[]).append(i)
    ibm=[]
    for n,p,w in BONES:
        M=np.eye(4);M[:3,3]=-pos[n];ibm.append(M.T.ravel())
    ibmA=f32(ibm,'MAT4')
    meshes=[];top=[0];morphnodes=[];stats={}
    for lod,q in enumerate((.72,.46,.28) if not variant else (.72,)):
        Q=q;parts={'SmokeBody':smoke_variant(variant)} if variant else build();group=[];tri=0;dc=0
        for pname,ms in parts.items():
            if lod==2 and pname in('Face',):pass
            hasm=pname in('Head','Eyes','Eyebrows','Nose','Mouth') and lod<2
            prims=[]
            for mat in mnames:
                g=[m for m in ms if m['mat']==mat]
                if not g:continue
                off=np.cumsum([0]+[len(m['V']) for m in g[:-1]])
                V=np.vstack([m['V'] for m in g]);F=np.vstack([m['F']+o for m,o in zip(g,off)])
                N=np.vstack([normals(m['V'],m['F']) for m in g]);C=np.vstack([m['C'] for m in g])
                used=np.unique(F);remap=-np.ones(len(V),int);remap[used]=np.arange(len(used));F=remap[F]
                C2=C[used].copy();C2[:,:3]=lin(np.clip(C2[:,:3],0,1))
                at=dict(POSITION=f32(V[used],'VEC3',True,34962),NORMAL=f32(N[used],'VEC3',False,34962),COLOR_0=f32(C2,'VEC4',False,34962),
                    JOINTS_0=add(np.vstack([m['J'] for m in g])[used].astype(np.uint8),5121,'VEC4',target=34962))
                W=np.vstack([m['W'] for m in g])[used];J=np.vstack([m['J'] for m in g])[used]
                JJ=J.copy();JJ[W==0]=0;acc_j=at['JOINTS_0'];o=views[acc[acc_j]['bufferView']]['byteOffset'];bin[o:o+JJ.size]=JJ.astype(np.uint8).tobytes()
                at['WEIGHTS_0']=f32(W,'VEC4',False,34962)
                pr=dict(attributes=at,indices=add(F.ravel().astype(np.uint32),5125,'SCALAR',target=34963),material=mnames.index(mat))
                if hasm:
                    pr['targets']=[dict(POSITION=f32(np.vstack([morph(t,m) for m in g])[used],'VEC3',True,34962)) for t in TARGETS]
                prims.append(pr);tri+=len(F);dc+=1
            mm=dict(name=f'{pname}_LOD{lod}',primitives=prims)
            if hasm:mm['weights']=[0]*len(TARGETS);mm['extras']=dict(targetNames=TARGETS)
            meshes.append(mm)
            nodes.append(dict(name=f'SMK-0002_{pname}_LOD{lod}',mesh=len(meshes)-1,skin=0));top.append(len(nodes)-1);group.append(len(nodes)-1)
            if hasm:morphnodes.append(len(nodes)-1)
        stats[f'LOD{lod}']=dict(triangles=tri,drawCalls=dc)
    anims=[]
    for name,(dur,loop) in ANIMS.items():
        us=np.linspace(0,1,49);poses=[pose(name,u) for u in us];ch=[];sm=[]
        tin=f32(us*dur,'SCALAR',True)
        def track(node,path,data,typ):
            sm.append(dict(input=tin,output=f32(data,typ),interpolation='LINEAR'));ch.append(dict(sampler=len(sm)-1,target=dict(node=node,path=path)))
        for b,p,w in BONES:track(BI[b],'rotation',[quat(r[0][b]) for r in poses],'VEC4')
        track(0,'translation',[r[1]['root'] for r in poses],'VEC3');track(0,'scale',[[r[1]['scale']]*3 for r in poses],'VEC3')
        wt=np.array([[r[2].get(t,0) for t in TARGETS] for r in poses],np.float32)
        track(BI['orb'],'scale',[[max(r[1]['orb'],.001)]*3 for r in poses],'VEC3')
        for nd in morphnodes:track(nd,'weights',wt.ravel(),'SCALAR')
        anims.append(dict(name=name,channels=ch,samplers=sm))
    nodes[0]['extras']=dict(assetId='SMK-0002',version='1.0.0',style='STY-0001')
    g=dict(asset=dict(version='2.0',generator='SMK-0002 generator'),scene=0,scenes=[dict(name='SMK-0002',nodes=top)],nodes=nodes,meshes=meshes,materials=materials,
        skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibmA,skeleton=0)],animations=anims,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(bin))])
    while len(bin)%4:bin.append(0)
    g['buffers'][0]['byteLength']=len(bin)
    j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(bin))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(bin),b'BIN\0')+bin)
    return stats
os.makedirs(D+'/model/variants',exist_ok=True)
stats=write_glb(D+'/model/SMK-0002.glb');json.dump(stats,open('stats2.json','w'));print(stats)
for k in SMOKES:write_glb(D+'/model/variants/smoke-%s.glb'%k,k)
