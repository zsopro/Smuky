export const SMUKI_CAST = Object.freeze([
{id:"bubi",name:"Bubi",role:"A kíváncsi",group:"Alap",body:"round",skin:0x78c9f5,accent:0xffd45b,smoke:0x70d9ed,hair:0x258fc8,accessory:"star",smokeStyle:"curl",description:"Kerek, barátságos, csillagdísszel."},
{id:"lili",name:"Lili",role:"A kedves",group:"Alap",body:"drop",skin:0xffc0d8,accent:0xf38bb9,smoke:0xff9ed0,hair:0xe875ac,accessory:"flower",smokeStyle:"ribbon",description:"Csepp alakú, virágdísszel."},
{id:"ferko",name:"Ferkó",role:"A felfedező",group:"Tüzes",body:"pear",skin:0xffb35d,accent:0xff743e,smoke:0xff9a42,hair:0xf47a28,accessory:"goggles",smokeStyle:"burst",description:"Narancsszínű, energikus felfedező."},
{id:"zola",name:"Zola",role:"A bölcs",group:"Varázslatos",body:"cloud",skin:0xb9a4f3,accent:0xffd66e,smoke:0xa98af2,hair:0x7256ba,accessory:"wizard",smokeStyle:"spiral",description:"Puha lila felhőlény."},
{id:"galaxis",name:"Galaxis",role:"A különleges",group:"Ritka",body:"orb",skin:0x5c5b91,accent:0x9de8ef,smoke:0x7774c9,hair:0x35345f,accessory:"stars",smokeStyle:"orbit",description:"Éjkék, csillagfényes lény."}
]);
export const SMUKI_MOODS=Object.freeze([{id:"idle",label:"Lebegés"},{id:"happy",label:"Öröm"},{id:"sad",label:"Szomorúság"},{id:"surprised",label:"Meglepetés"},{id:"angry",label:"Harag"}]);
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
export function createSmuki(T,input){
 const s=typeof input==="string"?SMUKI_CAST.find(v=>v.id===input):input;if(!s)throw Error("Unknown Smuki");
 const profile=SMOKE_PROFILES[s.smokeStyle]||SMOKE_PROFILES.curl;
 const root=new T.Group(),head=new T.Group();root.name="smuki-"+s.id;root.add(head);
 const m={skin:mat(T,s.skin),accent:mat(T,s.accent),smoke:mat(T,s.smoke,.95,{transparent:true,opacity:.58,depthWrite:false}),mist:mat(T,s.smoke,.95,{transparent:true,opacity:.24,depthWrite:false}),hair:mat(T,s.hair),white:mat(T,0xfffbf4),iris:mat(T,s.id==="galaxis"?0x9cecf2:0x5c8bba),pupil:mat(T,0x263344),shine:mat(T,0xffffff),cheek:mat(T,0xf58fa1,.9,{transparent:true,opacity:.38}),nose:mat(T,0xe99b83),mouth:mat(T,0x754b51),tongue:mat(T,0xef8298),gold:mat(T,0xffe6a0)};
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
 const frown=tube(T,[[-.14,-.045,0],[-.07,.015,.012],[0,.035,.018],[.07,.015,.012],[.14,-.045,0]],.018,m.mouth);mouth.add(frown);frown.visible=false;
 const open=puff(T,mouth,mat(T,0x633e52),0,-.005,.02,.075,.012,.02);open.visible=false;
 const tongue=puff(T,mouth,m.tongue,0,-.045,.035,.038,.018,.01);tongue.visible=false;
 if(s.accessory==="star"){const a=new T.Mesh(new T.IcosahedronGeometry(.15,0),m.accent);a.position.set(0,-.52,.47);head.add(a);}
 if(s.accessory==="flower"){for(let i=0;i<5;i++){const a=i*Math.PI*2/5;puff(T,head,m.accent,Math.cos(a)*.14,.86+Math.sin(a)*.12,.25,.1,.12,.07);}puff(T,head,m.gold,0,.86,.34,.08,.08,.06);}
 if(s.accessory==="goggles"){for(const x of [-.22,.22]){const a=new T.Mesh(new T.TorusGeometry(.13,.03,8,24),m.hair);a.position.set(x,.62,.48);head.add(a);}}
 if(s.accessory==="wizard"){const a=new T.Mesh(new T.ConeGeometry(.28,.5,24),m.hair);a.position.set(0,.98,0);head.add(a);const brim=new T.Mesh(new T.CylinderGeometry(.31,.31,.045,24),m.accent);brim.position.y=.74;head.add(brim);}
 if(s.accessory==="stars"){for(let i=0;i<7;i++){const a=i*2.399,o=new T.Mesh(new T.IcosahedronGeometry(.05,0),m.accent);o.position.set(Math.cos(a)*.45,.2+Math.sin(a)*.45,.4);head.add(o);}}
 // Smoke is one continuous lower-body volume: its upper puffs overlap the torso.
 const smoke=new T.Group();smoke.name="signature-smoke-"+profile.style;root.add(smoke);const clouds=[];
 for(let i=0;i<19;i++){const u=i/18,r=.46*(1-u*.72),p=puff(T,smoke,i%3===0?m.mist:m.smoke,0,-.43-u*1.52,0,r*(.86+(i%3)*.1),r*.78,r*.72);clouds.push({p,u,r,phase:i*1.43,base:-.43-u*1.52});}
 const wisps=[];for(let i=0;i<5;i++)wisps.push({p:puff(T,smoke,m.mist,0,-1.15-i*.12,0,.13,.32,.12),phase:i*1.57});
 const torso=puff(T,root,m.accent,0,-.57,.01,.27,.3,.22);
 root.userData.update=(time,mood="idle")=>{
  const t=Number.isFinite(time)?time:0,happy=mood==="happy",sad=mood==="sad",surprised=mood==="surprised",angry=mood==="angry";
  const blink=Math.pow(Math.max(0,Math.cos(t*1.65+s.id.length*.3)),34);
  head.position.y=Math.sin(t*2.4)*.025+(happy?Math.max(0,Math.sin(t*5))*.03:0);
  eyes.forEach((e,i)=>{e.scale.y=(surprised?1.22:sad?.83:angry?.76:happy?.82:1)*(1-blink*.9);e.position.y=.07+(sad?-.05:surprised?.025:0);e.children[1].position.y=sad?-.045:surprised?.015:Math.sin(t*1.8)*.012;});
  brows.forEach(({brow,side})=>{brow.position.y=angry?.29:surprised?.43:sad?.31:happy?.36:.34;brow.rotation.z=angry?-side*.42:sad?side*.25:happy?-side*.12:side*-.08;brow.scale.y=angry?.055:surprised?.045:.035;});
  smile.visible=happy||mood==="idle";frown.visible=sad||angry;open.visible=surprised;tongue.visible=happy;
  open.scale.set(surprised?.09:.075,surprised?.11:.02,.025);
  const speed=profile.speed*(happy?1.18:angry?1.35:surprised?1.25:sad?.58:1);
  const energy=profile.energy*(happy?1.18:angry?1.35:surprised?1.25:sad?.58:1);
  clouds.forEach(({p,u,r,phase,base},i)=>{
   const w=t*speed,spread=profile.spread,angle=w*1.35+phase+u*2.8;
   let x=0,z=0,y=base;
   if(profile.style==="curl"){x=Math.sin(w*1.2+phase)*(.035+u*.2)*energy+Math.sin(w*.55+phase*1.7)*u*.09;y+=Math.sin(w*1.9+phase)*(.035+u*.06)*energy;z=Math.cos(w*.9+phase)*(.035+u*.12);}
   else if(profile.style==="ribbon"){x=Math.sin(w*.8+u*5)*(.035+u*.18)*energy+Math.sin(w*1.4+phase)*.025;y+=Math.sin(w*1.1+u*4)*(.025+u*.035);z=Math.cos(w*.65+u*4)*(.025+u*.09);}
   else if(profile.style==="burst"){const burst=Math.max(0,Math.sin(w*2.5+phase));x=Math.sin(w*2.2+phase)*(.045+u*.23)*energy;y+=Math.sin(w*3+phase)*(.025+u*.09)+burst*u*.12;z=Math.cos(w*1.8+phase)*(.04+u*.13); }
   else if(profile.style==="spiral"){const radius=(.025+u*.2)*spread*energy;x=Math.cos(angle)*radius;z=Math.sin(angle)*radius;y+=Math.sin(angle*1.5)*.045;}
   else {const orbit=angle*.72+phase*.4,radius=(.04+u*.2)*spread*energy;x=Math.cos(orbit)*radius;z=Math.sin(orbit)*radius;y+=Math.sin(w*.7+phase)*.045;}
   const pulse=1+Math.sin(w*2+phase)*.1*energy;p.position.set(x,y,z);p.scale.set(r*pulse,r*.78*pulse,r*.72*pulse);p.rotation.z=Math.sin(w+phase)*(.14+u*.28);
   p.material.opacity=(i%3===0?.22:.53)*(1-u*.2);
  });
  wisps.forEach(({p,phase},i)=>{
   const w=t*speed*1.7+phase,side=profile.style==="ribbon"?Math.sin(w*.65)*.32:Math.sin(w)*(.17+i*.045)*energy;
   p.position.set(side,-1.02-i*.17+Math.cos(w*1.2)*.17,profile.style==="spiral"?Math.cos(w)*.16:Math.sin(w*.8)*.1);
   p.rotation.z=profile.style==="spiral"?w*.7:Math.sin(w)*.9;
   p.scale.set(.1+Math.abs(Math.sin(w))*.15,.22+Math.abs(Math.cos(w*1.3))*.22,.11);
   p.material.opacity=.16+Math.max(0,Math.sin(w))*.23;
  });
  smoke.rotation.z=profile.style==="spiral"?Math.sin(t*speed)*.13:Math.sin(t*speed*.8)*.08*energy;
  torso.scale.y=happy?1+Math.max(0,Math.sin(t*6))*.12:1;
  root.position.y=Math.sin(t*2.2+s.id.length)*.035+(happy?Math.max(0,Math.sin(t*5))*.07:0)-(sad?.045:0);
  root.scale.setScalar(surprised?1+Math.max(0,Math.sin(t*5))*.035:1);
 };
 root.userData.smokeStyle=profile.style;root.userData.update(0);return root;
}
