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

  // Sculpted flame hair: broad swept locks lie backward around the crown instead of standing as thin spikes.
  ellipsoid(T,head,mats.red,[0,.43,-.11],[.72,.43,.4],"rear-hair-mass");
  const locks=[
    [[-.42,.16,.18],[-.72,.25,.13],[-.91,.48,.06],[-.82,.7,.01]],
    [[-.36,.34,.25],[-.62,.55,.2],[-.64,.82,.1],[-.43,1.02,.03]],
    [[-.18,.42,.29],[-.35,.69,.25],[-.25,.98,.14],[.02,1.13,.05]],
    [[.02,.44,.28],[.12,.73,.23],[.38,.96,.12],[.59,.91,.03]],
    [[.24,.34,.22],[.52,.5,.15],[.75,.73,.04],[.79,.52,-.02]],
    [[.4,.12,.12],[.67,.2,.05],[.79,.4,-.02],[.68,.62,-.04]],
    [[-.47,.02,.1],[-.75,.08,.04],[-.86,.28,-.02],[-.7,.48,-.04]],
    [[-.23,.48,-.19],[-.48,.67,-.2],[-.49,.9,-.15],[-.25,1.05,-.1]]
  ];
  locks.forEach((p,i)=>flameLock(T,head,p,i%3===0?mats.orange:mats.red,.21+(i%2)*.025,"sculpted-swept-flame-hair"));
  flameLock(T,head,[[-.48,.28,.35],[-.27,.62,.39],[.08,.82,.35],[.42,.7,.27],[.58,.48,.16]],mats.gold,.23,"golden-swept-forelock");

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

  // Red tunic and crossed forearms. Forearms cross the chest horizontally rather than forming a loop under the chin.
  ellipsoid(T,root,mats.shirt,[0,-.59,.02],[.43,.46,.31],"red-tunic");
  const armMat=mats.skin;
  flameLock(T,root,[[-.34,-.42,.27],[-.4,-.55,.42],[-.23,-.64,.48],[.13,-.65,.5],[.25,-.57,.48]],armMat,.105,"left-crossed-arm");
  flameLock(T,root,[[.34,-.42,.27],[.4,-.59,.43],[.23,-.73,.49],[-.12,-.59,.51],[-.25,-.51,.48]],armMat,.105,"right-crossed-arm");
  ellipsoid(T,root,mats.skin,[.17,-.65,.51],[.12,.09,.085],"left-hand");
  ellipsoid(T,root,mats.skin,[-.17,-.58,.52],[.12,.09,.085],"right-hand");

  // A single broad extruded flame silhouette replaces the old bundle of curved tubes.
  // It is a solid, asymmetric lower-body plume with a swept, hooked tip; it does not form a ring.
  const tail=new T.Group();tail.name="wide-solid-flame-body";root.add(tail);
  const silhouette=new T.Shape();
  silhouette.moveTo(-.18,-.77);
  silhouette.bezierCurveTo(-.43,-.98,-.83,-1.08,-.94,-1.4);
  silhouette.bezierCurveTo(-1.08,-1.76,-.7,-1.99,-.25,-2.0);
  silhouette.bezierCurveTo(.16,-2.01,.52,-1.8,.61,-1.51);
  silhouette.bezierCurveTo(.69,-1.25,.55,-1.04,.34,-.96);
  silhouette.bezierCurveTo(.46,-1.16,.43,-1.36,.28,-1.48);
  silhouette.bezierCurveTo(.12,-1.61,-.12,-1.58,-.29,-1.42);
  silhouette.bezierCurveTo(-.44,-1.27,-.42,-1.02,-.18,-.77);
  silhouette.closePath();
  const tailGeometry=new T.ExtrudeGeometry(silhouette,{depth:.58,steps:1,bevelEnabled:true,bevelSegments:7,bevelSize:.095,bevelThickness:.11,curveSegments:32});
  tailGeometry.translate(0,0,-.29);
  const tailBase=tailGeometry.attributes.position.array.slice(),tailColors=[];
  const baseColor=new T.Color(0xf04a18),orangeColor=new T.Color(0xff8427),goldColor=new T.Color(0xffd36b);
  for(let i=0;i<tailGeometry.attributes.position.count;i++){
    const x=tailBase[i*3],y=tailBase[i*3+1];
    const warm=Math.max(0,Math.min(1,(-y-.9)/1.05));
    const highlight=Math.max(0,Math.min(1,(x+.35)*.48+warm*.28));
    const color=baseColor.clone().lerp(orangeColor,.38+warm*.32).lerp(goldColor,highlight*.48);
    tailColors.push(color.r,color.g,color.b);
  }
  tailGeometry.setAttribute("color",new T.Float32BufferAttribute(tailColors,3));
  tailGeometry.computeVertexNormals();
  const tailMaterial=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.34,metalness:.015,emissive:0x9b2b08,emissiveIntensity:.13,side:T.DoubleSide});
  const tailMesh=new T.Mesh(tailGeometry,tailMaterial);tailMesh.name="wide-solid-flame-lower-body";tailMesh.castShadow=true;tailMesh.receiveShadow=true;tail.add(tailMesh);
  const streak=flameLock(T,tail,[[-.3,-.94,.31],[-.63,-1.2,.34],[-.65,-1.53,.32],[-.35,-1.78,.3],[.03,-1.82,.27]],mats.gold,.075,"golden-flow-streak");
  let action={type:"idle",at:0};
  root.userData.setAction=(type,at=0)=>{action={type,at:Number.isFinite(at)?at:0};};
  root.userData.update=(time,mood="idle")=>{
    const t=Number.isFinite(time)?time:0;
    head.rotation.z=Math.sin(t*1.7)*.018+(mood==="happy"?Math.sin(t*4)*.018:0);
    head.position.y=.35+Math.sin(t*2.2)*.025;
    tail.rotation.z=Math.sin(t*.72)*.018;
    const age=t-action.at;
    if(action.type==="jump"&&age>=0&&age<1.15)root.position.y=Math.max(0,Math.sin(Math.PI*age/1.15))*.7;
    else if(action.type==="doubleJump"&&age>=0&&age<1.4)root.position.y=Math.max(0,Math.sin(Math.PI*Math.min(1,age/.7)))*.45+Math.max(0,Math.sin(Math.PI*Math.min(1,(age-.7)/.7)))*.52;
    else root.position.y=Math.sin(t*2.2)*.035;
    if(action.type==="run"){root.rotation.z=Math.sin(t*17)*.045;root.position.y+=Math.abs(Math.sin(t*17))*.025;}
    else root.rotation.z=0;
    const a=tailGeometry.attributes.position;
    for(let i=0;i<a.count;i++){
      const x=tailBase[i*3],y=tailBase[i*3+1],z=tailBase[i*3+2];
      const influence=Math.max(0,Math.min(1,(-y-.78)/1.22));
      const wave=Math.sin(t*.92+influence*3.1)*.025*influence;
      const pulse=1+Math.sin(t*.78+influence*2.7)*.012*influence;
      a.setXYZ(i,x+wave,y+Math.sin(t*.83+influence*3.5)*.018*influence,z*pulse);
    }
    a.needsUpdate=true;tailGeometry.computeVertexNormals();
  };
  root.userData.parts={head,tail,tailMesh,hair:head.children.filter(o=>String(o.name).includes("flame"))};
  root.userData.update(0);
  return root;
}
