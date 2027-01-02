import numpy as np,json,struct,sys
from PIL import Image,ImageFilter,ImageDraw
D='/home/claude/b/pkg2/assets/characters/SMK-0002_LegjaroTanonc'
b=open(D+'/model/SMK-0002.glb','rb').read();n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);B=b[28+n:]
def acc(i):
    a=g['accessors'][i];v=g['bufferViews'][a['bufferView']];t={5126:np.float32,5125:np.uint32,5121:np.uint8}[a['componentType']];k=dict(SCALAR=1,VEC3=3,VEC4=4,MAT4=16)[a['type']]
    return np.frombuffer(B,t,a['count']*k,v['byteOffset']).reshape(a['count'],k)
def srgb(c):return np.where(c<=.0031308,c*12.92,1.055*np.power(np.maximum(c,0),1/2.4)-.055)
def qm(q):
    x,y,z,w=q
    return np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]])
def skin(pose):
    nodes=g['nodes'];joints=g['skins'][0]['joints'];ibm=acc(g['skins'][0]['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1)
    vals={}
    if pose:
        an=[a for a in g['animations'] if a['name']==pose[0]][0]
        for ch in an['channels']:
            o=acc(an['samplers'][ch['sampler']]['output']);p=ch['target']['path']
            if p!='weights':vals[(ch['target']['node'],p)]=o[int(pose[1]*48)]
    W={}
    def walk(i,P):
        n=nodes[i];L=np.eye(4)
        L[:3,:3]=qm(vals.get((i,'rotation'),(0,0,0,1)))*np.asarray(vals.get((i,'scale'),(1,1,1)))
        L[:3,3]=np.array(n.get('translation',(0,0,0)))+(vals.get((i,'translation'),0) if i==0 else 0)
        W[i]=P@L
        for c in n.get('children',[]):walk(c,W[i])
    walk(0,np.eye(4))
    return np.array([W[j]@ibm[k] for k,j in enumerate(joints)])
def render(yaw,W=700,H=900,center=(0,1.12,0),span=2.4,lod=0,morphs={},bg=True,ss=2,pose=None):
    M=skin(pose)
    w,h=W*ss,H*ss;sc=h/span;cy,sy=np.cos(yaw),np.sin(yaw);R=np.array([[cy,0,sy],[0,1,0],[-sy,0,cy]])
    gx,gy=np.meshgrid(np.linspace(-1,1,w),np.linspace(-1,1,h));r=np.sqrt(gx**2+(gy*1.1)**2)[...,None]
    img=np.array([.22,.12,.42])*(1-np.clip(r,0,1))+np.array([.035,.025,.11])*np.clip(r,0,1) if bg else np.zeros((h,w,3))
    Z=np.full((h,w),-1e9);glow=np.zeros((h,w,3));L=np.array([-.45,.55,.72]);L/=np.linalg.norm(L);Hh=(L+[0,0,1]);Hh/=np.linalg.norm(Hh)
    items=[]
    for nd in g['nodes']:
        if 'mesh' in nd and nd['name'].endswith('LOD%d'%lod):
            me=g['meshes'][nd['mesh']]
            for p in me['primitives']:items.append((me,p,g['materials'][p['material']]))
    items.sort(key=lambda i:i[2].get('alphaMode')=='BLEND')
    for me,p,mt in items:
        a=p['attributes'];V=acc(a['POSITION']).astype(float)
        for k,val in morphs.items():
            if 'targets' in p:V=V+val*acc(p['targets'][me['extras']['targetNames'].index(k)]['POSITION'])
        J=acc(a['JOINTS_0']);Wt=acc(a['WEIGHTS_0']);N0=acc(a['NORMAL'])
        T_=np.einsum('vk,vkij->vij',Wt,M[J]);V=np.einsum('vij,vj->vi',T_[:,:3,:3],V)+T_[:,:3,3];N=np.einsum('vij,vj->vi',T_[:,:3,:3],N0)
        V=(V-center)@R.T;N=N@R.T;C=acc(a['COLOR_0']);F=acc(p['indices']).reshape(-1,3)
        S=np.stack([w/2+V[:,0]*sc,h/2-V[:,1]*sc],1)
        blend=mt.get('alphaMode')=='BLEND';rough=mt['pbrMetallicRoughness']['roughnessFactor'];metal=mt['pbrMetallicRoughness']['metallicFactor'];em=np.array(mt.get('emissiveFactor',[0,0,0]))
        if blend:F=F[np.argsort(V[F,2].mean(1))]
        for f in F:
            P=S[f];x0,y0=np.maximum(np.floor(P.min(0)).astype(int),0);x1=min(int(np.ceil(P[:,0].max()))+1,w);y1=min(int(np.ceil(P[:,1].max()))+1,h)
            if x1<=x0 or y1<=y0:continue
            (ax,ay),(bx,by),(cx,cy_)=P;den=(by-cy_)*(ax-cx)+(cx-bx)*(ay-cy_)
            if abs(den)<1e-9:continue
            X,Y=np.meshgrid(np.arange(x0,x1)+.5,np.arange(y0,y1)+.5)
            l0=((by-cy_)*(X-cx)+(cx-bx)*(Y-cy_))/den;l1=((cy_-ay)*(X-cx)+(ax-cx)*(Y-cy_))/den;l2=1-l0-l1
            m=(l0>=-1e-6)&(l1>=-1e-6)&(l2>=-1e-6)
            if not m.any():continue
            l=np.stack([l0[m],l1[m],l2[m]],1);xi=X[m].astype(int);yi=Y[m].astype(int);z=l@V[f,2];ok=z>Z[yi,xi]
            if not ok.any():continue
            l,xi,yi,z=l[ok],xi[ok],yi[ok],z[ok];nn=l@N[f];nn/=np.linalg.norm(nn,axis=1,keepdims=True)+1e-9
            nn[nn[:,2]<0]*=-1;c=l@C[f]
            dif=np.clip(nn@L*.6+.4,0,1)**1.4;hemi=nn[:,1:2]*.5+.5
            col=c[:,:3]*(np.array([1.12,.96,.86])*dif[:,None]*.9+np.array([.30,.27,.46])*(.55+.6*hemi))
            spec=np.clip(nn@Hh,0,1)**(6+90*(1-rough)**2)*(1-rough)*.55
            col+=spec[:,None]*(c[:,:3]*2.2*metal+(1-metal)*.5)
            rim=(1-np.clip(nn[:,2],0,1))**3;col+=rim[:,None]*np.array([.22,.2,.65])*.5+em*(1 if not blend else .6)
            col=np.clip(srgb(col),0,1)
            if blend:
                al=np.clip(c[:,3:]*(.5+.5*nn[:,2:3])+rim[:,None]*.25,0,1);img[yi,xi]=img[yi,xi]*(1-al)+np.clip(col+rim[:,None]*.35,0,1)*al
                glow[yi,xi]=col*al*.35
                Z[yi,xi]=np.where(al[:,0]>.72,z,Z[yi,xi])
            else:
                img[yi,xi]=col;Z[yi,xi]=z;glow[yi,xi]=col*(.9 if em.max()>.3 else 0)
    gl=np.array(Image.fromarray((np.clip(glow,0,1)*255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(9*ss)))/255
    img=1-(1-np.clip(img,0,1))*(1-gl*.8)
    return Image.fromarray((img*255).astype(np.uint8)).resize((W,H),Image.LANCZOS)
if __name__=='__main__':
    P=D+'/previews/'
    for n,y in (('front',0),('three-quarter',-.7),('side',-np.pi/2),('back',np.pi)):render(y,pose=('idle',0)).save(P+n+'.png')
    s=Image.new('RGB',(1400,1800))
    for i,n in enumerate(['front','three-quarter','side','back']):s.paste(Image.open(P+n+'.png'),(i%2*700,i//2*900))
    s.save(P+'turnaround.png');s.save('sheet2.png')
