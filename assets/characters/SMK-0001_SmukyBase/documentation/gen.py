import numpy as np, json, struct, os, hashlib
from skimage.measure import marching_cubes
OUT='/home/claude/b/pkg/assets'; D=OUT+'/characters/SMK-0001_SmukyBase'
for s in ['model','config','animations','textures','materials','previews','documentation','tests']: os.makedirs(D+'/'+s,exist_ok=True)
def hx(h): return np.array([int(h[i:i+2],16)/255 for i in (1,3,5)])
SKIN=hx('#F6BC97');HAIR=hx('#5A2BA8');HAIR2=hx('#7C42D6');TEAL=hx('#14C8F0');CLOTH=hx('#1B2791');CL2=hx('#4A2FA8');GOLD=hx('#F7B92D');GEM=hx('#4FF3FD');SMOKE=hx('#905FF6');GLOW=hx('#D1F6FD')
WHITE=hx('#FBF7FF');IRIS=hx('#6A2CCF');IRIS2=hx('#B983FF');DARK=hx('#1A0B33');LIP=hx('#B9536A');MOUTH=hx('#5A1830');BROW=hx('#43207A');BLUSH=hx('#F08C86');FRECK=hx('#C97B5E')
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
def build():
    parts={k:[] for k in ['Head','Face','Eyes','Eyebrows','Nose','Mouth','Hair','HairAccessories','UpperBody','Clothing','ChestAccessory','SmokeBody']}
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
    # forehead mark
    def dia(w,hh,r,col):
        c=[(0,hh),(w,0),(0,-hh),(-w,0),(0,hh)]
        for a,b in zip(c,c[1:]):
            pts=[surf(a[0]*(1-u)+b[0]*u,1.745+a[1]*(1-u)+b[1]*u,.006) for u in np.linspace(0,1,5)]
            parts['Face'].append(sweep(pts,[r,r],col,seg=8,ring=8,mat='glow',tag='head'))
    dia(.038,.062,.0065,GLOW);dia(.012,.022,.0075,GLOW)
    # eyes
    for s in (-1,1):
        c=np.array([s*EX,EY,EZ])
        def ecol(P,U,s=s):
            x=(P[:,0]-s*EX)/ER[0]+s*.06;y=(P[:,1]-EY)/ER[1]+.02;r=np.sqrt(x*x+(y*.93)**2);C=np.tile(WHITE,(len(P),1))
            fz=U[:,2]>0
            ir=fz&(r<.70);g=np.clip((-y+.35),0,1)[:,None];C[ir]=(IRIS*(1-g)+IRIS2*g)[ir]
            C[fz&(r<.70)&(r>.60)]=hx('#2E1170');C[fz&(r<.36)]=DARK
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
    lim=np.interp(np.abs(ph),[0,30,60,80,110,180],[39,43,58,68,114,124])
    keep=(th<=lim+9)[m['F']].any(1);m['F']=m['F'][keep]
    t2=np.radians(np.minimum(th,lim));p2=np.radians(ph);m['V']=C+R*.985*np.stack([np.sin(t2)*np.sin(p2),np.cos(t2),np.sin(t2)*np.cos(p2)],1);parts['Hair'].append(m)
    rng=np.random.default_rng(11)
    def lock(path,w,col,k=0):
        pts=[sph(*p) for p in path]
        def c(V,t,col=col):
            g=(t**1.5)[:,None]
            return col*(1-g*.4)+HAIR2*g*.4 if col is not TEAL else HAIR2*(1-np.clip(t*2,0,1))[:,None]+TEAL*np.clip(t*2,0,1)[:,None]
        parts['Hair'].append(sweep(pts,[w*.55,w,w*.75,.003],c,seg=22,ring=10,flat=.55,up=tuple((pts[1]-C)),mat='hair'))
    # swept fringe from parting toward viewer's left
    for i,(col,e) in enumerate([(HAIR,0),(TEAL,3),(HAIR2,6),(HAIR,9),(TEAL,12),(HAIR2,15)]):
        lock([(8+e*.8,40-i*5,1.0),(27+e,8-i*7,1.08),(36+e*1.6,-28-i*7,1.09),(52+e*1.8,-52-i*7,1.08),(50+e*2,-68-i*7,1.17)],.062 if col is not TEAL else .045,col)
    for i in range(4):
        lock([(8+i*4,48+i*3,1.0),(28+i*6,50+i*12,1.08),(46+i*10,60+i*12,1.09),(58+i*13,66+i*12,1.1),(50+i*14,78+i*12,1.22)],.06,TEAL if i==2 else (HAIR if i%2 else HAIR2))
    # crown and back
    for i,ph in enumerate(range(0,360,24)):
        a=(ph+180)%360-180
        end=116 if abs(a)>100 else (80 if abs(a)>65 else 44)
        col=TEAL if i%4==1 else (HAIR if i%2 else HAIR2)
        if abs(a)>40:
            lock([(3,a-20,1.02),(end*.35,a-4,1.10),(end*.68,a+12,1.09),(end*.92,a+5,1.11),(end+2,a-14,1.2)],.085 if col is not TEAL else .06,col)
    for i in range(5):
        a=-70+i*45
        lock([(26,a+30,1.02),(10,a+5,1.16),(9,a-35,1.22),(20,a-60,1.25)],.055,HAIR if i%2 else HAIR2)
    # fuller fringe, temples and nape
    for i,(col,w) in enumerate([(HAIR,.075),(HAIR2,.07),(TEAL,.042),(HAIR,.07)]):
        lock([(6+i*3,48,1.02),(22+i*5,22-i*4,1.14),(34+i*6,-8-i*8,1.14),(43+i*7,-34-i*6,1.13),(40+i*8,-50-i*8,1.22)],w,col)
    lock([(12,50,1.05),(30,28,1.17),(40,4,1.19),(49,-20,1.17),(53,-36,1.18)],.062,HAIR2)
    lock([(18,56,1.04),(36,44,1.14),(46,36,1.15),(56,40,1.13),(60,50,1.18)],.048,HAIR)
    for s_,col in ((1,HAIR2),(-1,HAIR)):
        lock([(22,s_*45,1.03),(46,s_*60,1.09),(68,s_*66,1.08),(90,s_*70,1.06),(102,s_*61,1.08)],.05,col)
        lock([(30,s_*70,1.02),(55,s_*84,1.1),(74,s_*95,1.11),(94,s_*104,1.08),(108,s_*92,1.15)],.065,HAIR)
    for i,a in enumerate(range(105,260,22)):
        lock([(62,a,1.0),(88,a+5,1.08),(108,a+12,1.06),(126,a+4,1.05),(132,a-10,1.14)],.075,HAIR if i%2 else HAIR2)
    # accessory leaves + gem
    base=sph(52,66,1.17)
    for dx,dy,L in ((.10,.12,1),(.15,.035,.9),(.02,.15,.85),(.13,-.055,.65)):
        tip=base+np.array([dx,dy,-.02])*L*1.15
        mid=(base+tip)/2+np.array([.012,.012,.02])
        parts['HairAccessories'].append(sweep([base,mid,tip],[.012,.040,.002],GOLD,flat=.28,mat='gold'))
        parts['HairAccessories'].append(sweep([base+(0,0,.012),mid+(0,0,.012),tip],[.005,.006,.001],hx('#FFE58A'),ring=6,mat='gold'))
    parts['HairAccessories']+=[ell(base+(0,0,.025),(.043,.043,.028),GOLD,n=16,mat='gold'),ell(base+(0,0,.048),(.028,.028,.018),GEM,n=14,mat='glow')]
    # upper body
    parts['UpperBody'].append(sweep([(0,1.31,0),(0,1.26,0)],[.075,.08],SKIN,seg=6,ring=20,bone='chest'))
    def gown(V,t):
        g=np.clip(t*1.2-.25,0,1)[:,None];return CLOTH*(1-g)+CL2*g
    parts['UpperBody'].append(sweep([(0,1.27,0),(0,1.17,0),(0,1.04,.005),(0,.93,0),(0,.84,-.01)],[.085,.165,.155,.135,.09],gown,seg=30,ring=32,flat=.8,bone='chest'))
    def ring(y,rx,rz,r,col,mat='gold',bone='chest',x=0,z=0,a0=0,a1=360):
        pts=[(x+rx*np.sin(np.radians(a)),y,z+rz*np.cos(np.radians(a))) for a in np.linspace(a0,a1,25)]
        return sweep(pts,[r,r],col,seg=40,ring=8,up=(0,1,0),mat=mat,bone=bone)
    parts['Clothing']+=[ring(1.25,.098,.085,.013,GOLD),ring(.955,.142,.115,.016,GOLD,bone='hips')]
    # capelet
    na=max(14,int(60*Q));nh=max(6,int(20*Q));A=np.linspace(28,332,na);V=[];F=[];cc=[]
    for j,v in enumerate(np.linspace(0,1,nh)):
        for a in A:
            r=np.radians(a);bk=max(0,-np.cos(r));rx=.10+.20*v**.7+.012*np.sin(a*.13)*v;rz=.09+.14*v**.8+.012*np.sin(a*.17)*v
            y=1.255-v*(.19+.27*bk**1.5)
            V.append((rx*np.sin(r),y,rz*np.cos(r)-.05*v*bk));cc.append(CLOTH*(1-v*.3)+CL2*v*.3)
    for j in range(nh-1):
        for i in range(na-1):
            p=j*na+i;F+=[(p,p+na,p+1),(p+1,p+na,p+na+1)]
    parts['Clothing'].append(mesh(V,F,np.array(cc),mat='cloth2',bone='chest'))
    V=np.array(V);G=V.reshape(nh,na,3)
    for path in (G[-1],G[:,0],G[:,-1]):
        parts['Clothing'].append(sweep(path[::max(1,len(path)//14)].tolist()+[path[-1].tolist()],[.012,.012],GOLD,seg=44,ring=8,mat='gold',bone='chest'))
    for i in range(int(na*.2),int(na*.85),max(1,na//9)):
        p=G[int(nh*.72),i];q=p*np.array([1.035,1,1.035])
        parts['Clothing'].append(sweep([q+(0,.028,0),q+(.014,0,0),q+(0,-.02,0),q+(-.012,0,0),q+(0,.012,0)],[.002,.0045,.002],GOLD,seg=16,ring=5,mat='gold',bone='chest'))
    # arms
    for s,n in ((1,'L'),(-1,'R')):
        sh,el,wr=[np.array(BONES[BI[k+n]][2]) for k in ('shoulder','elbow','wrist')]
        def skinw(V,a=sh,b=el,c=wr,n=n):
            d=c-a;t=np.clip((V-a)@d/(d@d),0,1);tm=((b-a)@d)/(d@d)
            J=np.zeros((len(V),4),int);W=np.zeros((len(V),4));w=np.clip((t-tm)/.24+.5,0,1)
            J[:,0]=BI['shoulder'+n];J[:,1]=BI['elbow'+n];W[:,0]=1-w;W[:,1]=w;return J,W
        for part,m in (('UpperBody',sweep([sh,el,wr],[.043,.037,.028],SKIN,seg=22,ring=16)),
                       ('Clothing',sweep([sh*(1,1,1),(sh+el)/2,el+(s*.015,-.012,0)],[.062,.062,.06],CL2,seg=16,ring=18))):
            m['J'],m['W']=skinw(m['V']);parts[part].append(m)
        parts['Clothing'].append(ell(sh+(-s*.005,-.008,0),(.066,.064,.064),CL2,n=18,mat='matte',bone='shoulder'+n))
        q=el+(s*.015,-.012,0);d=(wr-sh)/np.linalg.norm(wr-sh)
        m=sweep([q-d*.012,q+d*.006],[.064,.064],GOLD,seg=5,ring=20,mat='gold',bone='elbow'+n);parts['Clothing'].append(m)
        parts['Clothing'].append(sweep([wr-d*.04,wr-d*.012],[.036,.036],GOLD,seg=5,ring=18,mat='gold',bone='elbow'+n))
        hand=wr+d*.04
        parts['UpperBody'].append(ell(hand,(.046,.04,.032),SKIN,n=16,bone='wrist'+n))
        for k,off in enumerate((.027,.009,-.009,-.027)):
            a=hand+np.array([s*.02,off,0]);b=a+np.array([s*.055,off*.55-.004,.006+.004*k])
            parts['UpperBody'].append(sweep([a,(a+b)/2+(0,0,.006),b],[.012,.0105,.007],SKIN,seg=8,ring=9,bone='wrist'+n))
        parts['UpperBody'].append(sweep([hand+(0,.01,.01),hand+(s*.018,.04,.035),hand+(s*.04,.055,.045)],[.016,.012,.008],SKIN,seg=8,ring=9,bone='wrist'+n))
    # brooch
    g=np.array([0,1.17,.150])
    for r,col,mat,z in ((.058,GOLD,'gold',0),):
        dm=[g+(0,r*1.15,0),g+(r,0,0),g+(0,-r*1.15,0),g+(-r,0,0),g+(0,r*1.15,0)]
        for a,b in zip(dm,dm[1:]):parts['ChestAccessory'].append(sweep([a,b],[.011,.011],col,seg=5,ring=10,mat=mat,bone='chest'))
    V=np.array([g+(0,.05,0),g+(.043,0,0),g+(0,-.05,0),g+(-.043,0,0),g+(0,0,.04),g+(0,0,-.01)])
    F=[(0,3,4),(3,2,4),(2,1,4),(1,0,4),(3,0,5),(2,3,5),(1,2,5),(0,1,5)]
    FV=V[np.array(F)].reshape(-1,3);fc=np.repeat([GEM*1.0,hx('#1B9BE8'),hx('#1560C8'),hx('#9CFBFF')]*2,3,axis=0)
    parts['ChestAccessory'].append(mesh(FV,np.arange(24).reshape(8,3),fc,mat='glow',bone='chest'))
    for s in (-1,1):parts['ChestAccessory'].append(sweep([(s*.05,1.175,.145),(s*.10,1.235,.11),(s*.10,1.255,.04)],[.009,.009],GOLD,ring=7,mat='gold',bone='chest'))
    # smoke
    def tailskin(V):
        d=np.linalg.norm(V[:,None]-tp[None],axis=2);w=np.exp(-((d-d.min(1,keepdims=True))/.07)**2)
        J=np.argsort(-w,axis=1)[:,:4];W=np.take_along_axis(w,J,1);W/=W.sum(1,keepdims=True);return J+BI['tail1'],W
    def scol(V,t):
        a=np.clip(t*2.2,0,1)[:,None];b=np.clip((t-.45)*1.8,0,1)[:,None]
        c=CL2*(1-a)+SMOKE*a;c=c*(1-b)+hx('#BBA6FF')*b
        s=(np.clip(np.sin(V[:,1]*34+V[:,0]*22+V[:,2]*17),0,1)**6*.55)[:,None]
        return c*(1-s)+GLOW*s
    def smoke(cp,rad,flat,alpha,wob,**kw):
        m=sweep(cp,rad,scol,seg=90,ring=30,flat=flat,mat='smoke',**kw)
        t=m['t'];P=catmull(cp,t);d=m['V']-P
        ang=np.arctan2(d[:,2],d[:,0]);m['V']=P+d*(1+wob*np.sin(3*ang+t*17)*np.sin(np.pi*t)+wob*.6*np.sin(5*ang-t*29)*t*(1-t)*3)[:,None]
        m['C'][:,3]=np.interp(t,[0,.25,.6,.92,1],[1,.93,.8,.55,.15])*alpha;m['J'],m['W']=tailskin(m['V']);return m
    parts['SmokeBody'].append(smoke(TAILCP,[.115,.155,.15,.125,.105,.085,.065,.044,.022,.003],.72,1,.17))
    t=np.linspace(0,1,14)
    for k in range(3):
        base=catmull(TAILCP,.08+.88*t);a=k*2.1+t*8;rr=np.interp(t,[0,.3,1],[.12,.17,.04])
        cp=base+np.stack([np.cos(a)*rr,np.sin(a*.7)*.025,np.sin(a)*rr*.75],1)
        parts['SmokeBody'].append(smoke(cp,[.004,.034,.026,.013,.002],.5,.55,.08))
    return parts
# ---------- morph targets ----------
PARAMS=['faceShape','eyeWidth','eyeHeight','eyeSpacing','eyeTilt','eyebrowShape','browAsymmetry','noseSize','mouthWidth','mouthCurvature','cheekShape']
EXPR=['blink','happy','surprised','wink','sad','determined']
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
        amt={'blink':1,'happy':.45,'wink':1 if side<0 else 0,'sad':.25,'determined':.3,'surprised':-.18}.get(name,0)
        d+=delta*amt
    if tag=='brow':
        side=m['extra'];u=(np.abs(x)-.135)/.08
        if name=='eyebrowShape':d[:,1]=.022*(1-u*u)
        if name=='browAsymmetry' and side>0:d[:,1]=.022
        if name=='surprised':d[:,1]=.038
        if name=='happy':d[:,1]=.016
        if name=='sad':d[:,1]=-u*.022
        if name=='determined':d[:,1]=u*.022-.008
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
        d[:,2]+=.004*(np.abs(d[:,1])>.004)
    return d
# ---------- animation ----------
def quat(e):
    x,y,z=np.array(e)/2
    cx,sx,cy,sy,cz,sz=np.cos(x),np.sin(x),np.cos(y),np.sin(y),np.cos(z),np.sin(z)
    return [sx*cy*cz+cx*sy*sz,cx*sy*cz-sx*cy*sz,cx*cy*sz+sx*sy*cz,cx*cy*cz-sx*sy*sz]
ANIMS={'idle':(3.2,True),'move':(1.6,True),'turn':(1.4,False),'look':(3.0,False),'happy':(1.6,False),'sad':(3.2,True),'surprised':(1.4,False),'wave':(2.0,False),'jump':(1.5,False),'hide':(2.4,False)}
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
def write_glb(path):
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
    for lod,q in enumerate((.72,.46,.28)):
        Q=q;parts=build();group=[];tri=0;dc=0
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
            nodes.append(dict(name=f'SMK-0001_{pname}_LOD{lod}',mesh=len(meshes)-1,skin=0));top.append(len(nodes)-1);group.append(len(nodes)-1)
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
        for nd in morphnodes:track(nd,'weights',wt.ravel(),'SCALAR')
        anims.append(dict(name=name,channels=ch,samplers=sm))
    nodes[0]['extras']=dict(assetId='SMK-0001',version='1.0.0',style='STY-0001')
    g=dict(asset=dict(version='2.0',generator='SMK-0001 generator'),scene=0,scenes=[dict(name='SMK-0001',nodes=top)],nodes=nodes,meshes=meshes,materials=materials,
        skins=[dict(joints=list(range(len(BONES))),inverseBindMatrices=ibmA,skeleton=0)],animations=anims,accessors=acc,bufferViews=views,buffers=[dict(byteLength=len(bin))])
    while len(bin)%4:bin.append(0)
    g['buffers'][0]['byteLength']=len(bin)
    j=json.dumps(g,separators=(',',':')).encode();j+=b' '*(-len(j)%4)
    open(path,'wb').write(struct.pack('<4sII',b'glTF',2,28+len(j)+len(bin))+struct.pack('<I4s',len(j),b'JSON')+j+struct.pack('<I4s',len(bin),b'BIN\0')+bin)
    return stats
stats=write_glb(D+'/model/SMK-0001.glb');json.dump(stats,open('stats.json','w'));print(stats,os.path.getsize(D+'/model/SMK-0001.glb'))
