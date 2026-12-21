// Dedicated reference-inspired Parázs model. All visible parts are real Three.js geometry.
const standard = (T, color, roughness=.48, extra={}) =>
  new T.MeshStandardMaterial({ color, roughness, ...extra });

function ellipsoid(T, parent, material, position, scale, name) {
  const mesh = new T.Mesh(new T.SphereGeometry(1, 40, 28), material);
  mesh.position.set(...position); mesh.scale.set(...scale); mesh.name=name;
  mesh.castShadow=true; mesh.receiveShadow=true; parent.add(mesh); return mesh;
}

function swept(T, parent, points, material, radius, name, profile) {
  const curve = new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)), false, "catmullrom", .42);
  const segments=112, sides=32, frames=curve.computeFrenetFrames(segments,false);
  const positions=[], indices=[], colors=[];
  for(let i=0;i<=segments;i++){
    const u=i/segments, center=curve.getPointAt(u);
    const r=profile ? profile(u) : radius*Math.pow(Math.sin(Math.PI*(.025+.95*u)),.7);
    for(let j=0;j<=sides;j++){
      const a=j/sides*Math.PI*2;
      const p=center.clone()
        .addScaledVector(frames.normals[i],Math.cos(a)*r)
        .addScaledVector(frames.binormals[i],Math.sin(a)*r*.72);
      positions.push(p.x,p.y,p.z);
      if(material.vertexColors){
        const c=new T.Color(0xff5a18).lerp(new T.Color(0xffd36b),Math.max(0,Math.min(1,(u-.32)*1.6)));
        colors.push(c.r,c.g,c.b);
      }
    }
  }
  for(let i=0;i<segments;i++) for(let j=0;j<sides;j++){
    const a=i*(sides+1)+j,b=a+sides+1;
    indices.push(a,b,a+1,b,b+1,a+1);
  }
  const g=new T.BufferGeometry();
  g.setAttribute("position",new T.Float32BufferAttribute(positions,3));
  if(colors.length)g.setAttribute("color",new T.Float32BufferAttribute(colors,3));
  g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,material);mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;parent.add(mesh);
  return {mesh, geometry:g, base:positions};
}

function flameLock(T,parent,points,material,r=.15,name="flame-lock"){
  return swept(T,parent,points,material,r,name,u=>r*Math.pow(Math.max(.015,Math.sin(Math.PI*(.06+.9*u))),.72)*(1-.24*u));
}

export function createParazs(T){
  const root=new T.Group(); root.name="smuki-parazs-reference-model";
  const mats={
    skin:standard(T,0xffcf91,.62), red:standard(T,0xd92d19,.34,{emissive:0x5b1007,emissiveIntensity:.13}),
    orange:standard(T,0xff681b,.34,{emissive:0x8c2105,emissiveIntensity:.16}),
    gold:standard(T,0xffc45a,.3,{emissive:0x9b4a0b,emissiveIntensity:.12}),
    shirt:standard(T,0xa92b19,.66), white:standard(T,0xfffbf4,.25),
    iris:standard(T,0x71391e,.25), pupil:standard(T,0x17151a,.2),
    shine:standard(T,0xffffff,.16), brow:standard(T,0x9c2a18,.52),
    nose:standard(T,0xf5a45f,.48), mouth:standard(T,0x783c2d,.6)
  };

  // Floating upper body and oversized friendly face.
  const head=new T.Group(); head.position.set(0,.35,.02); root.add(head);
  ellipsoid(T,head,mats.skin,[0,0,0],[.77,.72,.53],"warm-peach-face");
  ellipsoid(T,head,mats.skin,[-.76,-.37,-.015],[.22,.27,.18],"left-ear");
  ellipsoid(T,head,mats.skin,[.76,-.37,-.015],[.22,.27,.18],"right-ear");

  // Swept, layered flame crest: separate locks create a sculpted silhouette.
  ellipsoid(T,head,mats.red,[0,.48,-.09],[.68,.46,.39],"rear-hair-mass");
  const locks=[
    [[-.42,.22,.12],[-.76,.36,.08],[-.92,.68,.02],[-.78,.93,-.02]],
    [[-.32,.38,.28],[-.58,.72,.22],[-.48,1.04,.13],[-.2,1.18,.05]],
    [[-.13,.47,.31],[-.27,.85,.25],[-.06,1.23,.14],[.23,1.31,.04]],
    [[.06,.46,.3],[.29,.83,.24],[.57,1.08,.12],[.72,.96,.03]],
    [[.29,.34,.23],[.59,.57,.17],[.83,.84,.05],[.88,.59,-.02]],
    [[.42,.12,.12],[.72,.25,.04],[.87,.5,-.02],[.73,.72,-.04]],
    [[-.46,.02,.16],[-.77,.12,.1],[-.91,.39,.02],[-.72,.59,-.01]],
    [[-.22,.53,-.2],[-.43,.82,-.24],[-.34,1.08,-.2],[-.1,1.18,-.12]],
    [[-.03,.55,.31],[.05,.91,.29],[.3,1.15,.18],[.48,1.12,.1]]
  ];
  locks.forEach((p,i)=>flameLock(T,head,p,i%3===0?mats.orange:mats.red,.19+(i%2)*.025,"sculpted-flame-hair"));
  // Bright central forelock sweeping diagonally over the crown.
  flameLock(T,head,[[-.38,.36,.38],[-.22,.69,.39],[.12,.91,.34],[.43,.79,.27],[.53,.61,.2]],mats.gold,.21,"golden-swept-forelock");

  // Large eyes, brows, cheeks and smile sit on the front surface.
  for(const side of [-1,1]){
    const x=side*.265;
    ellipsoid(T,head,mats.white,[x,-.035,.49],[.17,.205,.075],"eye-white");
    ellipsoid(T,head,mats.iris,[x+.018,-.055,.558],[.095,.13,.045],"brown-iris");
    ellipsoid(T,head,mats.pupil,[x+.025,-.05,.594],[.052,.085,.025],"pupil");
    ellipsoid(T,head,mats.shine,[x-.012,.012,.616],[.029,.038,.014],"eye-glint");
    const brow=flameLock(T,head,[[x-.13,.25,.49],[x-.04,.31,.52],[x+.09,.29,.5],[x+.15,.25,.47]],mats.brow,.045,"expressive-eyebrow");
    brow.mesh.scale.y=1;
    ellipsoid(T,head,standard(T,0xf28c79,.8,{transparent:true,opacity:.35}),[side*.47,-.17,.43],[.13,.07,.025],"blush");
  }
  ellipsoid(T,head,mats.nose,[0,-.17,.57],[.085,.06,.045],"small-nose");
  const smileCurve=new T.CatmullRomCurve3([[-.17,-.29,.535],[-.08,-.36,.56],[0,-.38,.565],[.1,-.35,.55],[.18,-.28,.52]].map(p=>new T.Vector3(...p)));
  head.add(new T.Mesh(new T.TubeGeometry(smileCurve,32,.018,10,false),mats.mouth));

  // Red tunic, shoulders and crossed forearms.
  ellipsoid(T,root,mats.shirt,[0,-.59,.02],[.43,.46,.31],"red-tunic");
  const armMat=mats.skin;
  flameLock(T,root,[[-.31,-.42,.27],[-.43,-.57,.43],[-.21,-.72,.48],[.08,-.63,.5],[.23,-.52,.47]],armMat,.115,"left-crossed-arm");
  flameLock(T,root,[[.31,-.42,.27],[.43,-.57,.43],[.21,-.72,.49],[-.08,-.63,.51],[-.23,-.52,.48]],armMat,.115,"right-crossed-arm");
  ellipsoid(T,root,mats.skin,[-.02,-.64,.52],[.13,.1,.09],"left-hand");
  ellipsoid(T,root,mats.skin,[.02,-.64,.53],[.13,.1,.09],"right-hand");

  // One broad, volumetric fire-tail is the lower body, flowing sideways then curling upward.
  const tail=new T.Group();tail.name="wide-flowing-fire-tail";root.add(tail);
  const main=swept(T,tail,[
    [0,-.84,0],[-.2,-1.02,-.02],[-.58,-1.2,-.04],[-.93,-1.27,-.04],
    [-1.17,-1.14,-.02],[-1.13,-.91,.01],[-.91,-.79,.02]
  ],new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.31,emissive:0x7d2107,emissiveIntensity:.11}),.1,"wide-volumetric-fire-tail",
  u=>.07+.33*Math.pow(Math.sin(Math.PI*u),.8));
  flameLock(T,tail,[[-.08,-.88,.18],[-.45,-1.13,.2],[-.86,-1.19,.18],[-1.08,-1.03,.15],[-.94,-.88,.12]],mats.orange,.16,"orange-flame-ribbon");
  flameLock(T,tail,[[-.02,-.93,.23],[-.38,-1.22,.25],[-.78,-1.3,.22],[-1.1,-1.18,.18],[-1.24,-.98,.12]],mats.gold,.105,"golden-inner-flame");
  flameLock(T,tail,[[-.12,-.91,-.16],[-.5,-1.18,-.18],[-.92,-1.22,-.16],[-1.19,-1.04,-.12]],mats.red,.12,"red-under-flame");
  // A second tip curls back toward the body, giving the silhouette its flame-like hook.
  flameLock(T,tail,[[-.86,-1.18,-.08],[-1.2,-1.38,-.04],[-1.42,-1.31,.0],[-1.44,-1.08,.04],[-1.29,-.99,.08]],mats.orange,.13,"outer-curl");
  const tailGeometry=main.geometry,base=main.base;

  let action={type:"idle",at:0};
  root.userData.setAction=(type,at=0)=>{action={type,at:Number.isFinite(at)?at:0};};
  root.userData.update=(time,mood="idle")=>{
    const t=Number.isFinite(time)?time:0;
    head.rotation.z=Math.sin(t*1.7)*.018+(mood==="happy"?Math.sin(t*4)*.018:0);
    head.position.y=.35+Math.sin(t*2.2)*.025;
    tail.rotation.z=Math.sin(t*.85)*.025;
    const age=t-action.at;
    if(action.type==="jump"&&age>=0&&age<1.15)root.position.y=Math.max(0,Math.sin(Math.PI*age/1.15))*.7;
    else if(action.type==="doubleJump"&&age>=0&&age<1.4)root.position.y=Math.max(0,Math.sin(Math.PI*Math.min(1,age/.7)))*.45+Math.max(0,Math.sin(Math.PI*Math.min(1,(age-.7)/.7)))*.52;
    else root.position.y=Math.sin(t*2.2)*.035;
    if(action.type==="run"){root.rotation.z=Math.sin(t*17)*.045;root.position.y+=Math.abs(Math.sin(t*17))*.025;}
    else root.rotation.z=0;
    const a=tailGeometry.attributes.position;
    for(let i=0;i<base.length/3;i++){
      const x=base[i*3],y=base[i*3+1],z=base[i*3+2];
      const u=Math.min(1,Math.max(0,(-y-.84)/.55));
      const wave=Math.sin(t*1.35+u*4.5)*.018*u;
      a.setXYZ(i,x+wave,y+Math.sin(t*1.1+u*3)*.012*u,z+wave*.4);
    }
    a.needsUpdate=true;tailGeometry.computeVertexNormals();
  };
  root.userData.update(0);
  return root;
}
