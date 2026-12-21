export const SMUKI_CAST = Object.freeze([
{id:"bubi",name:"Bubi",role:"A kíváncsi",group:"Alap",body:"round",skin:0xffc77f,accent:0xd83c22,smoke:0xff6a24,hair:0xf04a18,accessory:"none",smokeStyle:"curl",description:"Kerek, barátságos, csillagdísszel."},
{id:"lili",name:"Lili",role:"A kedves",group:"Alap",body:"drop",skin:0xffc0d8,accent:0xf38bb9,smoke:0xff9ed0,hair:0xe875ac,accessory:"flower",smokeStyle:"ribbon",description:"Csepp alakú, virágdísszel."},
{id:"ferko",name:"Ferkó",role:"A felfedező",group:"Tüzes",body:"pear",skin:0xffb35d,accent:0xff743e,smoke:0xff9a42,hair:0xf47a28,accessory:"goggles",smokeStyle:"burst",description:"Narancsszínű, energikus felfedező."},
{id:"zola",name:"Zola",role:"A bölcs",group:"Varázslatos",body:"cloud",skin:0xb9a4f3,accent:0xffd66e,smoke:0xa98af2,hair:0x7256ba,accessory:"wizard",smokeStyle:"spiral",description:"Puha lila felhőlény."},
{id:"galaxis",name:"Galaxis",role:"A különleges",group:"Ritka",body:"orb",skin:0x5c5b91,accent:0x9de8ef,smoke:0x7774c9,hair:0x35345f,accessory:"stars",smokeStyle:"orbit",description:"Éjkék, csillagfényes lény."},
{id:"parazs",name:"Parázs",role:"A tüzes",group:"3-as kategória · Tüzes",body:"round",skin:0xffbd83,accent:0xc92518,smoke:0xff4b12,hair:0xf04418,accessory:"none",smokeStyle:"firetail",description:"Vörös hajkoronájú, barackos arcú tűzlény; alsó teste szélesen kunkorodó narancs-arany láng."}
]);
export const SMUKI_MOODS=Object.freeze([{id:"idle",label:"Lebegés"},{id:"happy",label:"Öröm"},{id:"sad",label:"Szomorúság"},{id:"surprised",label:"Meglepetés"},{id:"angry",label:"Harag"}]);
export const SMOKE_RENDER_CONFIG=Object.freeze({cloudCount:27,wispCount:11,shader:"animated-fbm",continuousSpine:false,curledBody:true,smokeVisibility:1.28,inertia:.2,mobileFriendly:true});
export const SMOKE_PROFILES=Object.freeze({
 curl:{speed:1.9,energy:1.05,spread:.7,style:"curl",description:"Játékos, kunkorodó gomolygás."},
 ribbon:{speed:1.05,energy:.72,spread:.58,style:"ribbon",description:"Lágy, szalagszerűen hullámzó füst."},
 burst:{speed:2.8,energy:1.45,spread:1.05,style:"burst",description:"Gyors, rövid kitörésekkel pulzáló füst."},
 spiral:{speed:1.35,energy:.92,spread:.82,style:"spiral",description:"Felfelé csavarodó, spirális füstoszlop."},
 orbit:{speed:1.15,energy:.85,spread:.9,style:"orbit",description:"Lassú, mély, körkörösen keringő füst."},
 firetail:{speed:1.12,energy:1.08,spread:1.12,style:"firetail",description:"Széles, egybefüggő lángtest lassú, hullámzó kunkorodással."}
});
const mat=(T,c,r=.8,x={})=>new T.MeshStandardMaterial({color:c,roughness:r,...x});
function puff(T,p,m,x,y,z,sx,sy,sz){const o=new T.Mesh(new T.SphereGeometry(1,24,18),m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;p.add(o);return o;}
function tube(T,pts,r,m){return new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),24,r,8,false),m);}
function smokeMaterial(T,color,opacity,seed){
 return new T.ShaderMaterial({
  uniforms:{uColor:{value:new T.Color(color)},uTime:{value:0},uOpacity:{value:opacity},uSeed:{value:seed}},
  vertexShader:`
   varying vec3 vLocal;
   varying vec2 vUvSmoke;
   uniform float uTime;
   uniform float uSeed;
   float hash31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   void main(){
    vLocal=position;vUvSmoke=uv;
    float n=hash31(position*2.1+vec3(uSeed,uTime*.035,uSeed*.7));
    float wave=sin(position.y*4.2+uTime*.42+uSeed)*.012;
    vec3 displaced=position*(1.0+(n-.5)*.045+wave);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(displaced,1.0);
   }`,
  fragmentShader:`
   varying vec3 vLocal;
   varying vec2 vUvSmoke;
   uniform vec3 uColor;
   uniform float uTime;
   uniform float uOpacity;
   uniform float uSeed;
   float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
   float noise(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
   }
   float fbm(vec3 p){
    float v=0.0,a=.56;
    for(int i=0;i<3;i++){v+=noise(p)*a;p*=2.03;a*=.5;}
    return v;
   }
   void main(){
    vec3 p=vLocal*3.2+vec3(uSeed*.71,uTime*.34,uSeed*1.17);
    float n=fbm(p);
    float edge=1.0-smoothstep(.35,.98,length(vLocal.xy)*1.12);
    float wisps=smoothstep(.19,.79,n);
    float density=edge*wisps;
    float alpha=clamp(density*uOpacity,0.0,.78);
    if(alpha<.012)discard;
    gl_FragColor=vec4(uColor*(.82+n*.32),alpha);
   }`,
  transparent:true,depthWrite:false,side:T.DoubleSide
 });
}

function createFlameMantle(T,color,seed=0){
 // A volumetric swept flame plume: broad through the middle, curled at the tip, tapered at both ends.
 const points=[
  [0,-.43,0],[-.16,-.62,.015],[-.42,-.91,0],[-.48,-1.2,-.015],
  [-.28,-1.46,-.02],[.12,-1.58,-.025],[.48,-1.48,-.01],
  [.62,-1.22,.015],[.47,-1.02,.025],[.25,-.94,.035]
 ].map(p=>new T.Vector3(...p));
 const curve=new T.CatmullRomCurve3(points,false,"catmullrom",.45);
 const segments=96,sides=32,frames=curve.computeFrenetFrames(segments,false);
 const positions=[],colors=[],indices=[],base=new T.Color(color);
 const warm=base.clone().lerp(new T.Color(0xff9a32),.62),tip=base.clone().lerp(new T.Color(0xffe6a0),.82);
 const radiusAt=u=>{
  const knots=[[0,.105],[.12,.2],[.3,.34],[.48,.43],[.64,.4],[.78,.29],[.9,.16],[1,.008]];
  for(let k=1;k<knots.length;k++)if(u<=knots[k][0]){
   const [u0,r0]=knots[k-1],[u1,r1]=knots[k],f=(u-u0)/(u1-u0);
   return r0+(r1-r0)*f;
  }
  return .008;
 };
 for(let i=0;i<=segments;i++){
  const u=i/segments,center=curve.getPointAt(u),radius=radiusAt(u),normal=frames.normals[i],binormal=frames.binormals[i];
  for(let j=0;j<=sides;j++){
   const angle=j/sides*Math.PI*2,ca=Math.cos(angle),sa=Math.sin(angle);
   const p=center.clone().addScaledVector(normal,ca*radius).addScaledVector(binormal,sa*radius*.78);
   positions.push(p.x,p.y,p.z);
   const colorMix=Math.max(0,Math.min(1,(u-.48)*1.8+Math.max(0,sa)*.18));
   const col=base.clone().lerp(warm,Math.min(.78,.28+u*.42)).lerp(tip,colorMix*.68);
   colors.push(col.r,col.g,col.b);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
  const p=i*(sides+1)+j,q=p+sides+1;
  indices.push(p,q,p+1,q,q+1,p+1);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.31,metalness:.015,emissive:base,emissiveIntensity:.13,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,material);mesh.name="smuki-broad-3d-flame-tail";mesh.castShadow=true;mesh.receiveShadow=true;
 const original=positions.slice();
 const update=time=>{
  const attr=geometry.attributes.position;
  for(let i=0;i<=segments;i++){
   const u=i/segments,r=radiusAt(u);
   for(let j=0;j<=sides;j++){
    const idx=i*(sides+1)+j,angle=j/sides*Math.PI*2;
    const wave=Math.sin(time*.82+u*4.4+seed)*(.008+.025*u);
    const pulse=1+Math.sin(time*.68-u*3.1+seed)*.025;
    attr.setXYZ(idx,original[idx*3]+wave*Math.cos(angle),original[idx*3+1]+Math.sin(time*.72+u*3.7+seed)*.012*u,original[idx*3+2]+wave*Math.sin(angle)*.8+(r*(pulse-1))*Math.sin(angle));
   }
  }
  attr.needsUpdate=true;geometry.computeVertexNormals();
 };
 return {mesh,update};
}
function addFlameHair(T,head,hairMat,seed=0){
 // Layered swept locks frame the face and rise into a flame-shaped crest.
 const locks=[
  [[-.43,.28,.04],[-.67,.52,.02],[-.78,.82,-.01],[-.66,1.02,-.02]],
  [[-.34,.48,.12],[-.43,.83,.08],[-.3,1.13,.02],[-.08,1.25,0]],
  [[-.12,.53,.2],[.02,.91,.16],[.27,1.12,.08],[.48,1.02,.02]],
  [[.22,.48,.13],[.48,.72,.08],[.65,.91,0],[.69,.68,-.02]],
  [[.38,.22,.02],[.68,.38,-.02],[.78,.61,-.04],[.7,.78,-.03]],
  [[-.42,.08,-.02],[-.66,.18,-.08],[-.72,.42,-.08],[-.58,.59,-.04]]
 ];
 locks.forEach((pts,i)=>{
  const curve=new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)));
  const mesh=new T.Mesh(new T.TubeGeometry(curve,32,.105+(i%2)*.025,10,false),hairMat);
  mesh.name="flame-hair-lock";mesh.castShadow=true;head.add(mesh);
 });
}

function addTaperedFlameLock(T,parent,points,material,radius=.14){
 const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
 const segments=36,sides=12,frames=curve.computeFrenetFrames(segments,false),positions=[],indices=[];
 for(let i=0;i<=segments;i++){
  const u=i/segments,center=curve.getPointAt(u),taper=Math.pow(Math.max(.025,Math.sin(Math.PI*(.08+u*.88))),.72)*(1-.18*u),r=radius*taper;
  for(let j=0;j<=sides;j++){
   const a=j/sides*Math.PI*2,p=center.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r*.58);
   positions.push(p.x,p.y,p.z);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){const p=i*(sides+1)+j,q=p+sides+1;indices.push(p,q,p+1,q,q+1,p+1);}
 const geometry=new T.BufferGeometry();geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new T.Mesh(geometry,material);mesh.castShadow=true;mesh.name="tapered-flame-lock";parent.add(mesh);return mesh;
}
function addParazsHair(T,head,red,orange){
 // Chunky, overlapping swept locks create the recognisable red-orange flame crest.
 const locks=[
  [[-.43,.22,.02],[-.72,.38,.04],[-.91,.67,-.01],[-.78,.91,-.02]],
  [[-.36,.4,.15],[-.56,.72,.14],[-.47,1.02,.08],[-.23,1.18,.02]],
  [[-.16,.48,.22],[-.22,.84,.19],[-.02,1.18,.1],[.22,1.28,.02]],
  [[.02,.5,.2],[.22,.83,.16],[.48,1.08,.06],[.63,1.01,.01]],
  [[.25,.42,.14],[.52,.62,.08],[.76,.86,.01],[.82,.64,-.02]],
  [[.42,.16,.03],[.7,.3,-.03],[.82,.53,-.04],[.7,.75,-.03]],
  [[-.45,.04,-.04],[-.72,.11,-.06],[-.84,.35,-.06],[-.68,.56,-.03]],
  [[-.26,.55,-.16],[-.45,.82,-.2],[-.38,1.04,-.18],[-.14,1.16,-.12]]
 ];
 locks.forEach((pts,i)=>addTaperedFlameLock(T,head,pts,i%3===0?orange:red,.17+(i%2)*.025));
}

export function createSmuki(T,input){
 const s=typeof input==="string"?SMUKI_CAST.find(v=>v.id===input):input;if(!s)throw Error("Unknown Smuki");
 const profile=SMOKE_PROFILES[s.smokeStyle]||SMOKE_PROFILES.curl;
 const root=new T.Group(),head=new T.Group();root.name="smuki-"+s.id;root.add(head);
 const m={skin:mat(T,s.skin),accent:mat(T,s.accent),hair:mat(T,s.hair),white:mat(T,0xfffbf4),iris:mat(T,s.id==="galaxis"?0x9cecf2:(s.id==="bubi"||s.id==="parazs")?0x6a351c:0x5c8bba),pupil:mat(T,0x263344),shine:mat(T,0xffffff),cheek:mat(T,0xf58fa1,.9,{transparent:true,opacity:.38}),nose:mat(T,0xe99b83),mouth:mat(T,0x754b51),tongue:mat(T,0xef8298),gold:mat(T,0xffe6a0)};
 const shapes={round:[.68,.68,.54],drop:[.62,.78,.54],pear:[.72,.62,.57],cloud:[.7,.61,.54],orb:[.65,.65,.58]};
 puff(T,head,m.skin,0,0,0,...shapes[s.body]);
 if(s.id==="parazs")addParazsHair(T,head,m.hair,m.accent);else addFlameHair(T,head,m.hair,SMUKI_CAST.findIndex(v=>v.id===s.id));
 // Small upper torso and crossed arms make the complete character read as a little fire child.
 const torso=puff(T,root,m.accent,0,-.55,.015,.39,.43,.29);torso.name="upper-torso";
 const armMat=mat(T,s.skin,.62);
 const armLeft=tube(T,[[-.29,-.43,.25],[-.42,-.57,.38],[-.18,-.72,.43],[.12,-.64,.45]],.115,armMat);root.add(armLeft);
 const armRight=tube(T,[[.29,-.43,.25],[.43,-.56,.39],[.19,-.72,.47],[-.1,-.64,.48]],.115,armMat);root.add(armRight);
 const handLeft=puff(T,root,armMat,-.1,-.64,.47,.12,.105,.1),handRight=puff(T,root,armMat,.1,-.64,.47,.12,.105,.1);
 if(s.body==="cloud"){for(const [x,y,sx,sy] of [[-.43,-.12,.35,.37],[.43,-.1,.35,.36],[-.25,.35,.35,.32],[.25,.34,.35,.32]])puff(T,head,m.skin,x,y,0,sx,sy,.4);}
 const eyes=[],brows=[];
 for(const side of [-1,1]){
  const eye=new T.Group();eye.position.set(side*.235,.07,.49);head.add(eye);
  puff(T,eye,m.white,0,0,0,.145,.19,.075);puff(T,eye,m.iris,.018,-.015,.062,.085,.115,.04);puff(T,eye,m.pupil,.025,-.015,.095,.046,.075,.022);puff(T,eye,m.shine,-.012,.055,.116,.027,.035,.015);eyes.push(eye);
  const brow=puff(T,head,m.hair,side*.235,.34,.47,.13,.035,.035);brows.push({brow,side});
  puff(T,head,m.cheek,side*.43,-.12,.405,.105,.055,.025);
 }
 puff(T,head,m.nose,0,-.09,.535,.075,.055,.045);
 const mouth=new T.Group();mouth.position.set(0,-.24,.535);head.add(mouth);
 const smile=tube(T,[[-.14,.015,0],[-.07,-.055,.012],[0,-.075,.018],[.07,-.055,.012],[.14,.015,0]],.018,m.mouth);mouth.add(smile);
 const sadMouth=tube(T,[[-.13,-.035,0],[-.065,.015,.012],[0,.03,.018],[.065,.015,.012],[.13,-.035,0]],.017,m.mouth);mouth.add(sadMouth);sadMouth.visible=false;
 const angryMouth=tube(T,[[-.13,.025,0],[-.06,-.005,.012],[.06,-.005,.012],[.13,.025,0]],.022,m.mouth);mouth.add(angryMouth);angryMouth.visible=false;
 const frown=tube(T,[[-.14,-.045,0],[-.07,.015,.012],[0,.035,.018],[.07,.015,.012],[.14,-.045,0]],.018,m.mouth);mouth.add(frown);frown.visible=false;
 const open=puff(T,mouth,mat(T,0x633e52),0,-.005,.02,.075,.012,.02);open.visible=false;
 const tongue=puff(T,mouth,m.tongue,0,-.045,.035,.038,.018,.01);tongue.visible=false;
 if(s.accessory==="star"){const a=new T.Mesh(new T.IcosahedronGeometry(.15,0),m.accent);a.position.set(0,-.56,.34);a.scale.setScalar(.42);root.add(a);}
 if(s.accessory==="flower"){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;puff(T,head,m.accent,Math.cos(a)*.14,.86+Math.sin(a)*.12,.25,.1,.12,.07);}puff(T,head,m.gold,0,.86,.34,.08,.08,.06);}
 if(s.accessory==="goggles"){for(const x of [-.22,.22]){const a=new T.Mesh(new T.TorusGeometry(.13,.03,8,24),m.hair);a.position.set(x,.62,.48);head.add(a);}}
 if(s.accessory==="wizard"){const a=new T.Mesh(new T.ConeGeometry(.28,.5,24),m.hair);a.position.set(0,.98,0);head.add(a);const brim=new T.Mesh(new T.CylinderGeometry(.31,.31,.045,24),m.accent);brim.position.y=.74;head.add(brim);}
 if(s.accessory==="stars"){for(let i=0;i<7;i++){const a=i*2.399,o=new T.Mesh(new T.IcosahedronGeometry(.05,0),m.accent);o.position.set(Math.cos(a)*.45,.2+Math.sin(a)*.45,.4);head.add(o);}}
   // Broad flame mantle is the actual lower body; wisps are accents, not structural tubes.
  const smoke=new T.Group();smoke.name="signature-flame-"+profile.style;root.add(smoke);
  const mantle=createFlameMantle(T,s.smoke,SMUKI_CAST.findIndex(v=>v.id===s.id)*1.91);smoke.add(mantle.mesh);
  if(s.id==="parazs"){
   const ribbonMats=[mat(T,0xff7a19,.34,{emissive:0xff3a08,emissiveIntensity:.28}),mat(T,0xffc04a,.32,{emissive:0xff7a18,emissiveIntensity:.22}),mat(T,0xd92b16,.38,{emissive:0x9e1808,emissiveIntensity:.18})];
   addTaperedFlameLock(T,smoke,[[-.08,-.52,.22],[-.42,-.8,.29],[-.5,-1.13,.24],[-.22,-1.4,.17],[.12,-1.49,.12]],ribbonMats[0],.17);
   addTaperedFlameLock(T,smoke,[[.02,-.58,.2],[.34,-.78,.31],[.59,-1.05,.26],[.55,-1.31,.17],[.32,-1.48,.12]],ribbonMats[1],.13);
   addTaperedFlameLock(T,smoke,[[-.12,-.66,-.16],[-.42,-.91,-.2],[-.43,-1.2,-.18],[-.12,-1.48,-.14],[.3,-1.53,-.1]],ribbonMats[2],.11);
  }
  const clouds=[];
  for(let i=0;i<SMOKE_RENDER_CONFIG.cloudCount;i++){
   const u=i/(SMOKE_RENDER_CONFIG.cloudCount-1),phase=i*1.43,material=smokeMaterial(T,s.smoke,i%3===0?.19:.27,i*.731+SMUKI_CAST.findIndex(v=>v.id===s.id)*2.17),size=.105+(i%4)*.018,p=puff(T,smoke,material,0,0,0,size,size*1.1,size);
   clouds.push({p,material,u,phase,size});
  }
  const wisps=[];
  for(let i=0;i<SMOKE_RENDER_CONFIG.wispCount;i++){
   const material=smokeMaterial(T,s.smoke,.16,13+i*2.31),p=puff(T,smoke,material,0,0,0,.09,.15,.09);
   wisps.push({p,material,phase:i*1.57,u:.12+(i/(SMOKE_RENDER_CONFIG.wispCount-1))*.76});
  }
 // Action timestamps use the same seconds-based clock as update(time, mood).
 let action={type:"idle",startedAt:0};
 root.userData.setAction=(type,at=0)=>{
  const allowed=["idle","run","jump","doubleJump"];
  if(!allowed.includes(type))throw new Error("Unknown Smuki action: "+type);
  action={type,startedAt:Number.isFinite(at)?at:0};
 };
 root.userData.update=(time,mood="idle")=>{
  const t=Number.isFinite(time)?time:0,happy=mood==="happy",sad=mood==="sad",surprised=mood==="surprised",angry=mood==="angry";
  const blink=Math.pow(Math.max(0,Math.cos(t*1.65+s.id.length*.3)),34);
  const driftPhase=t*.72+s.id.length*.41;
  const driftX=Math.sin(driftPhase)*.105,driftZ=Math.cos(driftPhase*.73)*.055,yaw=Math.sin(t*.61+s.id.length)*.13;
  const driftVelocityX=Math.cos(driftPhase)*.72*.105,driftVelocityZ=-Math.sin(driftPhase*.73)*.73*.055;
  root.position.x=driftX;root.position.z=driftZ;root.rotation.y=yaw;
  head.position.y=Math.sin(t*2.4)*.025+(happy?Math.max(0,Math.sin(t*5))*.03:0);
  eyes.forEach((e,i)=>{e.scale.y=(surprised?1.22:sad?.83:angry?.76:happy?.82:1)*(1-blink*.9);e.position.y=.07+(sad?-.05:surprised?.025:0);e.children[1].position.y=sad?-.045:surprised?.015:Math.sin(t*1.8)*.012;});
  brows.forEach(({brow,side})=>{brow.position.y=angry?.30:surprised?.43:sad?.34:happy?.36:.34;
   // Sad: inner brow corners lift; angry: brows angle sharply inward.
   brow.rotation.z=angry?-side*.48:sad?-side*.28:happy?-side*.12:side*-.08;
   brow.scale.y=angry?.06:surprised?.045:sad?.045:.035;});
  smile.visible=happy||mood==="idle";sadMouth.visible=sad;angryMouth.visible=angry;frown.visible=false;open.visible=surprised;tongue.visible=happy;
  open.scale.set(surprised?.09:.075,surprised?.11:.02,.025);
  const speed=profile.speed*(happy?1.18:angry?1.35:surprised?1.25:sad?.58:1);
  const energy=profile.energy*(happy?1.18:angry?1.35:surprised?1.25:sad?.58:1);
  const actionAge=Math.max(0,t-action.startedAt);
  const jumping=(action.type==="jump"||action.type==="doubleJump")&&actionAge<(action.type==="doubleJump"?1.4:1.15);
  const double=action.type==="doubleJump";
  const jumpPulse=jumping?(double?Math.max(0,Math.sin(Math.PI*Math.min(1,actionAge/.7)))*.62+Math.max(0,Math.sin(Math.PI*Math.min(1,(actionAge-.7)/.7)))*.72:Math.max(0,Math.sin(Math.PI*Math.min(1,actionAge/1.15)))):0;
  const jumpHeight=jumpPulse*(double?1.12:.88);
  const running=action.type==="run";
  const runPulse=running?Math.sin(t*17):0;
  const locomotion=running?1.65:jumping?1.45:1;
  // The lower flame mantle moves as one soft volume; smaller smoke wisps drift off its edges.
  smoke.position.x=-driftVelocityX*SMOKE_RENDER_CONFIG.inertia;
  smoke.position.z=-driftVelocityZ*SMOKE_RENDER_CONFIG.inertia;
  smoke.rotation.y=-Math.cos(t*.61+s.id.length)*.61*.13*SMOKE_RENDER_CONFIG.inertia*3.2;
  mantle.update(t*speed*locomotion);
  clouds.forEach(({p,material,u,phase,size},i)=>{
   const wave=t*speed*.5+phase,side=Math.sin(wave*.58+u*5)*(.12+profile.spread*.08)+(running?-.12:0);
   const y=-.52-u*1.02+Math.sin(wave*.4+u*3)*.035;
   const x=-.12+Math.sin(u*5.2+phase*.14)*(.43+.12*Math.sin(u*Math.PI))+side;
   p.position.set(x,y,.23+Math.cos(wave*.42+phase)*.12);
   const scale=size*(1+.2*Math.sin(wave));
   p.scale.set(scale*1.5,scale*(1.15+u*.3),scale);
   p.rotation.z=Math.sin(wave*.32)*.35;
   material.uniforms.uTime.value=t*.22+u*.4;
   material.uniforms.uOpacity.value=(.13+Math.max(0,Math.sin(wave*.3))*.11+jumpPulse*.05+(running?.05:0))*SMOKE_RENDER_CONFIG.smokeVisibility;
  });
  wisps.forEach(({p,material,phase,u},i)=>{
   const w=t*speed*.38+phase,side=Math.sin(w*.5+i*.31)*(.22+i*.012)+(running?-.2:0);
   p.position.set(-.1+Math.sin(u*5.2+phase*.14)*.55+side,-.55-u*.95+Math.cos(w*.4)*.1,.24+Math.sin(w*.37)*.13);
   p.rotation.z=Math.sin(w*.34+i*.2)*.5;
   p.scale.set(.09+Math.abs(Math.sin(w*.3+i*.2))*.13,.13+Math.abs(Math.cos(w*.27+i*.3))*.15,.09+i*.003);
   material.uniforms.uTime.value=t*.24;
   material.uniforms.uOpacity.value=(.1+Math.max(0,Math.sin(w*.32+i*.15))*.1+jumpPulse*.06+(running?.07:0))*SMOKE_RENDER_CONFIG.smokeVisibility;
  });
  smoke.rotation.z=Math.sin(t*speed*.22)*.025*energy;
  root.position.y=Math.sin(t*2.2+s.id.length)*.035+(happy?Math.max(0,Math.sin(t*5))*.07:0)-(sad?.045:0)+jumpHeight+(running?Math.abs(runPulse)*.035:0);
  root.rotation.z=Math.sin(t*2.2+s.id.length)*.025+(running?Math.sin(t*17)*.055:0)+(jumping?-jumpPulse*.08:0);
  root.scale.set(1+(jumping?jumpPulse*.06:running?Math.abs(runPulse)*.025:0),1-(jumping?jumpPulse*.08:running?Math.abs(runPulse)*.035:0),1+(jumping?jumpPulse*.06:0));
  if(surprised)root.scale.multiplyScalar(1+Math.max(0,Math.sin(t*5))*.035);
 };
 root.userData.smokeStyle=profile.style;root.userData.smokeBody=mantle.mesh;root.userData.lowerBody=mantle.mesh;root.userData.update(0);return root;
}
