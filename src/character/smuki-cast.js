export const SMUKI_CAST = Object.freeze([
{id:"bubi",name:"Bubi",role:"A kíváncsi",group:"Alap",body:"round",skin:0x78c9f5,accent:0xffd45b,smoke:0x70d9ed,hair:0x258fc8,accessory:"star",smokeStyle:"curl",description:"Kerek, barátságos, csillagdísszel."},
{id:"lili",name:"Lili",role:"A kedves",group:"Alap",body:"drop",skin:0xffc0d8,accent:0xf38bb9,smoke:0xff9ed0,hair:0xe875ac,accessory:"flower",smokeStyle:"ribbon",description:"Csepp alakú, virágdísszel."},
{id:"ferko",name:"Ferkó",role:"A felfedező",group:"Tüzes",body:"pear",skin:0xffb35d,accent:0xff743e,smoke:0xff9a42,hair:0xf47a28,accessory:"goggles",smokeStyle:"burst",description:"Narancsszínű, energikus felfedező."},
{id:"zola",name:"Zola",role:"A bölcs",group:"Varázslatos",body:"cloud",skin:0xb9a4f3,accent:0xffd66e,smoke:0xa98af2,hair:0x7256ba,accessory:"wizard",smokeStyle:"spiral",description:"Puha lila felhőlény."},
{id:"galaxis",name:"Galaxis",role:"A különleges",group:"Ritka",body:"orb",skin:0x5c5b91,accent:0x9de8ef,smoke:0x7774c9,hair:0x35345f,accessory:"stars",smokeStyle:"orbit",description:"Éjkék, csillagfényes lény."}
]);
export const SMUKI_MOODS=Object.freeze([{id:"idle",label:"Lebegés"},{id:"happy",label:"Öröm"},{id:"sad",label:"Szomorúság"},{id:"surprised",label:"Meglepetés"},{id:"angry",label:"Harag"}]);
export const SMOKE_RENDER_CONFIG=Object.freeze({cloudCount:27,wispCount:11,shader:"animated-fbm",continuousSpine:true,smokeVisibility:1.28,inertia:.2,mobileFriendly:true});
export const SMOKE_PROFILES=Object.freeze({
 curl:{speed:1.9,energy:1.05,spread:.7,style:"curl",description:"Játékos, kunkorodó gomolygás."},
 ribbon:{speed:1.05,energy:.72,spread:.58,style:"ribbon",description:"Lágy, szalagszerűen hullámzó füst."},
 burst:{speed:2.8,energy:1.45,spread:1.05,style:"burst",description:"Gyors, rövid kitörésekkel pulzáló füst."},
 spiral:{speed:1.35,energy:.92,spread:.82,style:"spiral",description:"Felfelé csavarodó, spirális füstoszlop."},
 orbit:{speed:1.15,energy:.85,spread:.9,style:"orbit",description:"Lassú, mély, körkörösen keringő füst."}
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

function createSmokeSpine(T,color,seed){
 const rings=28,segments=16,positions=[],uvs=[],indices=[];
 for(let j=0;j<=rings;j++){
  const v=j/rings,y=-.72-v*1.62,radius=.23*Math.pow(1-v,.82)+.012;
  const bend=Math.sin(v*5.2+seed)*.07*v;
  for(let i=0;i<=segments;i++){
   const a=i/segments*Math.PI*2;
   positions.push(Math.cos(a)*radius+bend,y,Math.sin(a)*radius);
   uvs.push(i/segments,v);
   if(j<rings&&i<segments){const n=j*(segments+1)+i;indices.push(n,n+segments+1,n+1,n+1,n+segments+1,n+segments+2);}
  }
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute("uv",new T.Float32BufferAttribute(uvs,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const material=new T.ShaderMaterial({
  uniforms:{uColor:{value:new T.Color(color)},uTime:{value:0},uSeed:{value:seed},uOpacity:{value:.38}},
  vertexShader:`
   varying vec2 vUv;uniform float uTime;uniform float uSeed;
   void main(){vUv=uv;vec3 p=position;float envelope=1.0-vUv.y;
    p.x+=sin(vUv.y*5.0+uTime*.38+uSeed)*.018*envelope;
    p.z+=cos(vUv.y*4.0-uTime*.31+uSeed)*.014*envelope;
    gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.0);
   }`,
  fragmentShader:`
   varying vec2 vUv;uniform vec3 uColor;uniform float uTime;uniform float uSeed;uniform float uOpacity;
   float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
   float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+vec2(1.,1.)),f.x),f.y);}
   void main(){float n=noise(vec2(vUv.x*9.0+uSeed,vUv.y*15.0-uTime*.5));float ends=smoothstep(0.0,.13,vUv.y)*(1.0-smoothstep(.78,1.0,vUv.y));float alpha=uOpacity*ends*(.35+n*.65);if(alpha<.018)discard;gl_FragColor=vec4(uColor*(.82+n*.25),alpha);}
  `,
  transparent:true,depthWrite:false,side:T.DoubleSide
 });
 const mesh=new T.Mesh(geometry,material);mesh.name="continuous-smoke-spine";return {mesh,material};
}

export function createSmuki(T,input){
 const s=typeof input==="string"?SMUKI_CAST.find(v=>v.id===input):input;if(!s)throw Error("Unknown Smuki");
 const profile=SMOKE_PROFILES[s.smokeStyle]||SMOKE_PROFILES.curl;
 const root=new T.Group(),head=new T.Group();root.name="smuki-"+s.id;root.add(head);
 const m={skin:mat(T,s.skin),accent:mat(T,s.accent),hair:mat(T,s.hair),white:mat(T,0xfffbf4),iris:mat(T,s.id==="galaxis"?0x9cecf2:0x5c8bba),pupil:mat(T,0x263344),shine:mat(T,0xffffff),cheek:mat(T,0xf58fa1,.9,{transparent:true,opacity:.38}),nose:mat(T,0xe99b83),mouth:mat(T,0x754b51),tongue:mat(T,0xef8298),gold:mat(T,0xffe6a0)};
 const shapes={round:[.68,.68,.54],drop:[.62,.78,.54],pear:[.72,.62,.57],cloud:[.7,.61,.54],orb:[.65,.65,.58]};
 puff(T,head,m.skin,0,0,0,...shapes[s.body]);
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
 if(s.accessory==="star"){const a=new T.Mesh(new T.IcosahedronGeometry(.15,0),m.accent);a.position.set(0,-.52,.47);head.add(a);}
 if(s.accessory==="flower"){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;puff(T,head,m.accent,Math.cos(a)*.14,.86+Math.sin(a)*.12,.25,.1,.12,.07);}puff(T,head,m.gold,0,.86,.34,.08,.08,.06);}
 if(s.accessory==="goggles"){for(const x of [-.22,.22]){const a=new T.Mesh(new T.TorusGeometry(.13,.03,8,24),m.hair);a.position.set(x,.62,.48);head.add(a);}}
 if(s.accessory==="wizard"){const a=new T.Mesh(new T.ConeGeometry(.28,.5,24),m.hair);a.position.set(0,.98,0);head.add(a);const brim=new T.Mesh(new T.CylinderGeometry(.31,.31,.045,24),m.accent);brim.position.y=.74;head.add(brim);}
 if(s.accessory==="stars"){for(let i=0;i<7;i++){const a=i*2.399,o=new T.Mesh(new T.IcosahedronGeometry(.05,0),m.accent);o.position.set(Math.cos(a)*.45,.2+Math.sin(a)*.45,.4);head.add(o);}}
 // Smoke replaces legs: the plume begins below the torso and wraps around the full 3D body.
 const smoke=new T.Group();smoke.name="signature-smoke-"+profile.style;root.add(smoke);const spine=createSmokeSpine(T,s.smoke,SMUKI_CAST.findIndex(v=>v.id===s.id)*1.91);smoke.add(spine.mesh);const clouds=[];
 for(let i=0;i<SMOKE_RENDER_CONFIG.cloudCount;i++){const u=i/(SMOKE_RENDER_CONFIG.cloudCount-1),r=.62*(1-u*.25),angle=i*2.399963,radial=.22+.24*Math.sin(Math.PI*u),material=smokeMaterial(T,s.smoke,i%3===0?.34:.66,i*.731+SMUKI_CAST.findIndex(v=>v.id===s.id)*2.17),p=puff(T,smoke,material,Math.cos(angle)*radial,-.72-u*1.62,Math.sin(angle)*radial,r*(.9+(i%3)*.08),r*.82,r*.78);clouds.push({p,material,u,r,phase:i*1.43,base:-.72-u*1.62,angle,radial});}
 const wisps=[];for(let i=0;i<SMOKE_RENDER_CONFIG.wispCount;i++){const material=smokeMaterial(T,s.smoke,.27,13+i*2.31),p=puff(T,smoke,material,0,-1.08-(i%6)*.19,0,.14+(i%3)*.025,.22+(i%4)*.025,.13);wisps.push({p,material,phase:i*1.57,branch:i%3});}
 const torso=puff(T,root,m.accent,0,-.57,.01,.27,.3,.22);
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
  // The smoke trails behind the body: a small velocity-based offset creates visible inertia.
  smoke.position.x=-driftVelocityX*SMOKE_RENDER_CONFIG.inertia;
  smoke.position.z=-driftVelocityZ*SMOKE_RENDER_CONFIG.inertia;
  smoke.rotation.y=-Math.cos(t*.61+s.id.length)*.61*.13*SMOKE_RENDER_CONFIG.inertia*3.2;
  spine.material.uniforms.uTime.value=t*speed*locomotion;spine.material.uniforms.uOpacity.value=(.045*energy+jumpPulse*.035+(running?.025:0))*SMOKE_RENDER_CONFIG.smokeVisibility;
  // Coherent buoyant flow: neighboring puffs drift together instead of vibrating independently.
  clouds.forEach(({p,material,u,r,phase,base,radial,angle},i)=>{
   const w=t*speed*(running?1.12:1)*(jumping?1.08:1);
   const rise=w*.34+u*2.4+phase*.045;
   const broad=Math.sin(rise+profile.spread)*(.045+u*.27)*energy;
   const cross=Math.sin(rise*.63+1.7+phase*.025)*(.035+u*.19);
   const curl=Math.sin(rise*.48+phase*.11)*(.025+u*.09);
   let styleX=0,styleZ=0;
   if(profile.style==="curl")styleX=Math.sin(rise*.72+u*1.8)*.055;
   else if(profile.style==="ribbon")styleZ=Math.sin(rise*.58+u*2.1)*.07;
   else if(profile.style==="burst")styleX=Math.sin(rise*.9+u*2.6)*.09;
   else if(profile.style==="spiral"){styleX=Math.sin(rise*.52+u*2.2)*.08;styleZ=Math.cos(rise*.52+u*2.2)*.06;}
   else {styleX=Math.sin(rise*.4+u*2.8)*.065;styleZ=Math.cos(rise*.4+u*2.8)*.06;}
   const radialDrift=radial*(1+.12*Math.sin(rise*.42+phase*.04));
   const x=broad+curl+styleX+Math.cos(angle)*radialDrift+(running?-.12*u:0);
   const z=cross+styleZ+Math.sin(angle)*radialDrift;
   const y=base+Math.sin(rise*.7+phase*.08)*(.035+u*.055)+jumpPulse*(.14+u*.2);
   const pulse=1+Math.sin(w*.52+u*2.3+phase*.07)*.045;
   p.position.set(x,y,z);
   p.scale.set(r*pulse*(1+u*.12),r*.88*pulse,r*.84*pulse*(1+u*.08));
   p.rotation.z=Math.sin(rise*.38+phase*.06)*(.08+u*.12);
   material.uniforms.uTime.value=t*.32+u*.8;
   material.uniforms.uOpacity.value=((i%3===0?.52:.76)*(1-u*.12)+jumpPulse*.1+(running?.1:0))*SMOKE_RENDER_CONFIG.smokeVisibility;
  });
  // A few broad, soft wisps peel away from the main plume and slowly dissolve.
  wisps.forEach(({p,material,phase},i)=>{
   const w=t*speed*.42+phase*.18;
   const side=Math.sin(w*.55+i*.31)*(.18+i*.012)+(running?-.2:0);
   const lift=Math.cos(w*.42+i*.23)*(.08+i*.008);
   p.position.set(side,-.92-(i%6)*.2+lift,Math.sin(w*.48+i*.27)*(.13+i*.009));
   p.rotation.z=Math.sin(w*.34+i*.2)*.42;
   p.scale.set(.12+Math.abs(Math.sin(w*.3+i*.2))*(.13+i*.004),.16+Math.abs(Math.cos(w*.27+i*.3))*(.12+i*.008),.12+i*.004);
   material.uniforms.uTime.value=t*.28;
   material.uniforms.uOpacity.value=(.18+Math.max(0,Math.sin(w*.32+i*.15))*.16+jumpPulse*.12+(running?.12:0))*SMOKE_RENDER_CONFIG.smokeVisibility;
  });
  smoke.rotation.z=profile.style==="spiral"?Math.sin(t*speed*.28)*.055:Math.sin(t*speed*.22)*.025*energy;
  torso.scale.y=happy?1+Math.max(0,Math.sin(t*6))*.12:1;
  root.position.y=Math.sin(t*2.2+s.id.length)*.035+(happy?Math.max(0,Math.sin(t*5))*.07:0)-(sad?.045:0)+jumpHeight+(running?Math.abs(runPulse)*.035:0);
  root.rotation.z=Math.sin(t*2.2+s.id.length)*.025+(running?Math.sin(t*17)*.055:0)+(jumping?-jumpPulse*.08:0);
  root.scale.set(1+(jumping?jumpPulse*.06:running?Math.abs(runPulse)*.025:0),1-(jumping?jumpPulse*.08:running?Math.abs(runPulse)*.035:0),1+(jumping?jumpPulse*.06:0));
  if(surprised)root.scale.multiplyScalar(1+Math.max(0,Math.sin(t*5))*.035);
 };
 root.userData.smokeStyle=profile.style;root.userData.smokeSpine=spine.mesh;root.userData.update(0);return root;
}
