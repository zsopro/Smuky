/**
 * Smuky smooth-cartoon face builder.
 * The portrait is converted into editable geometric ratios; no photo texture
 * or image material is ever attached to the generated character.
 * Coordinates: Y is up and the face looks toward +Z.
 */
const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
function material(THREE,supplied,color){return supplied??new THREE.MeshStandardMaterial({color,roughness:.82});}
function addPart(THREE,group,geometry,mat,position,scale,rotation){
 const part=new THREE.Mesh(geometry,mat);part.position.set(...position);if(scale)part.scale.set(...scale);
 if(rotation)part.rotation.set(...rotation);group.add(part);return part;
}
export function createFaceGeometry(THREE,p,segments=72){
 const rows=Math.max(24,Math.trunc(segments)),cols=rows*2,positions=[],uvs=[],indices=[];
 const width=.72*p.faceWidth,height=1.05*p.faceHeight,fp=p.featurePoints||{};
 const featureY=(key,fallback)=>Number.isFinite(fp[key]?.y)?(.5-fp[key].y)*height:fallback;
 const cheekY=featureY("leftCheek",-height*.08),eyeY=(featureY("leftEyeInner",height*.12)+featureY("rightEyeInner",height*.12))*.5;
 const noseY=featureY("noseTip",-height*.05),mouthY=featureY("mouthCenter",-height*.23),chinY=featureY("chin",-height*.48);
 const gauss=(v,s)=>Math.exp(-(v*v)/(2*s*s));
 for(let y=0;y<=rows;y++){
  const v=y/rows,vertical=(v-.5)*2,worldY=vertical*height*.5;
  const lower=Math.max(0,-vertical),upper=Math.max(0,vertical);
  const jaw=1-lower*(.19+clamp(p.chinLength,.12,.5)*.24);
  const cheek=1+.075*gauss(vertical+.08,.24);
  const temple=1-.045*upper;
  const rx=width*jaw*cheek*temple;
  for(let x=0;x<=cols;x++){
   const u=x/cols,angle=(u-.5)*Math.PI*2,front=Math.max(0,Math.cos(angle));
   const nx=Math.sin(angle),normalizedX=nx;
   const eyeSocket=gauss(worldY-eyeY,.105)*gauss(Math.abs(normalizedX)-.34,.16);
   const cheekVolume=gauss(worldY-cheekY,.19)*gauss(Math.abs(normalizedX)-.56,.2);
   const browRidge=gauss(worldY-(eyeY+.12),.065)*gauss(Math.abs(normalizedX)-.34,.2);
   const noseBridge=gauss(worldY-(noseY+.035),.19)*gauss(normalizedX,.105);
   const noseTip=gauss(worldY-noseY,.075)*gauss(normalizedX,.09);
   const mouthMuzzle=gauss(worldY-mouthY,.11)*gauss(normalizedX,.25);
   const chinVolume=gauss(worldY-chinY,.13)*gauss(normalizedX,.32);
   const baseDepth=.46*(1-.09*Math.abs(vertical));
   const sculpt=front*(.035*cheekVolume+.022*browRidge-.018*eyeSocket+.075*noseBridge+.095*noseTip+.025*mouthMuzzle+.045*chinVolume);
   let multiViewDepth=0;
   const surface=p.multiViewSurface;
   if(front>.35&&Array.isArray(surface)){
    let sum=0,weight=0;
    for(let i=0;i<surface.length;i+=4){const point=surface[i];if(!point)continue;
     const px=point.x*2*width,py=point.y*2*width,dx=nx*rx-px,dy=worldY-py,d2=dx*dx+dy*dy;
     if(d2<.055){const w=Math.exp(-d2/.012)*Math.max(.05,point.confidence||.5);sum+=point.z*w;weight+=w;}
    }
    if(weight)multiViewDepth=(sum/weight)*.12;
   }
   const z=Math.cos(angle)*baseDepth+sculpt+multiViewDepth*front;
   positions.push(nx*rx,worldY,z);
   uvs.push(u,1-v);
  }
 }
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const a=y*(cols+1)+x,b=a+cols+1;indices.push(a,a+1,b,a+1,b+1,b);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 geometry.userData??={};geometry.userData.faceParameters={...p};geometry.userData.sculptedLandmarkSurface=true;
 return geometry;
}
export function createFaceModel(THREE,p,materials={},segments=56){
 const group=new THREE.Group(),skin=material(THREE,materials.skin,0xf1c9a5),hair=material(THREE,materials.hair,0x493326),
 eyeWhite=material(THREE,materials.eyeWhite,0xfffdf7),iris=material(THREE,materials.iris,0x4b7180),
 pupil=material(THREE,materials.pupil,0x20242a),brow=material(THREE,materials.brow,0x493326),
 mouth=material(THREE,materials.mouth,0x8c4c48),facialHair=material(THREE,materials.facialHair??materials.hair,0x30231f);
 const w=.72*p.faceWidth,h=1.05*p.faceHeight;
 const head=new THREE.Mesh(createFaceGeometry(THREE,p,segments),skin);head.name="face-base";group.add(head);
 const fp=p.featurePoints||{};
 const feature=(key,fallback)=>fp[key]?{x:fp[key].x*2*w,y:(.5-fp[key].y)*h}:fallback;
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const leftOuter=feature("leftEyeOuter",{x:-w*.48,y:h*.12}),leftInner=feature("leftEyeInner",{x:-w*.14,y:h*.12});
 const rightInner=feature("rightEyeInner",{x:w*.14,y:h*.12}),rightOuter=feature("rightEyeOuter",{x:w*.48,y:h*.12});
 const leftEye=midpoint(leftOuter,leftInner),rightEye=midpoint(rightInner,rightOuter);
 const eyeY=(leftEye.y+rightEye.y)/2,eyeX=(rightEye.x-leftEye.x)/2;
 const eyeW=clamp(w*(p.eyeWidth??.205),.085,.22),eyeH=clamp(h*.17,.105,.18),eyeZ=.49;
 // A dark, softly rounded hair cap and rear volume give the face a readable silhouette.
 addPart(THREE,group,new THREE.SphereGeometry(1,28,18),hair,[0,h*.39,-.035],[w*1.03,h*.24,.49]);
 addPart(THREE,group,new THREE.SphereGeometry(1,28,18),hair,[0,h*.34,-.015],[w*1.01,h*.2,.48]);
 // Soft overlapping fringe lobes avoid the blocky, rectangular hair silhouette.
 for(let i=0;i<5;i++){
  const x=(i-2)*w*.29,drop=i%2?.015:.045;
  addPart(THREE,group,new THREE.SphereGeometry(1,18,14),hair,[x,h*.235-drop,.425],[w*.2,h*(i%2?.105:.135),.105],[0,0,(i-2)*-.035]);
 }
 for(const side of [-1,1]){
  const eyePoint=side<0?leftEye:rightEye;const x=eyePoint.x;
  const eyeTilt=(p.eyeTilt??0)*side;
  addPart(THREE,group,new THREE.SphereGeometry(1,20,16),eyeWhite,[x,eyeY,.495],[eyeW*.68,eyeH*.7,.075],[0,0,eyeTilt]);
  const lidCurve=new THREE.CatmullRomCurve3([new THREE.Vector3(x-eyeW*.66,eyeY,.548),new THREE.Vector3(x-eyeW*.34,eyeY+eyeH*.56,.565),new THREE.Vector3(x,eyeY+eyeH*.68,.57),new THREE.Vector3(x+eyeW*.34,eyeY+eyeH*.56,.565),new THREE.Vector3(x+eyeW*.66,eyeY,.548)]);
  addPart(THREE,group,new THREE.TubeGeometry(lidCurve,18,.018,7,false),skin,[0,0,0]);
  addPart(THREE,group,new THREE.SphereGeometry(1,16,12),iris,[x+side*.012,eyeY-.005,.56],[.048,.052,.025]);
  addPart(THREE,group,new THREE.SphereGeometry(1,12,10),pupil,[x+side*.012,eyeY-.005,.58],[.024,.03,.015]);
  const browPoint=feature(side<0?"leftBrow":"rightBrow",{x,y:h*(.5-p.browLevel)});
  addPart(THREE,group,new THREE.CapsuleGeometry(.018,eyeW*.72,3,8),brow,[browPoint.x,browPoint.y,.49],[1,1,1],[0,0,side*.025]);
  addPart(THREE,group,new THREE.SphereGeometry(.105,18,14),skin,[side*w*.99,-.015,.015],[.72,1.05,.62]);
  addPart(THREE,group,new THREE.SphereGeometry(.055,14,10),skin,[side*w*.99,-.015,.075],[.7,.85,.35]);
 }
 const nosePoint=feature("noseTip",{x:0,y:eyeY-h*clamp(p.noseLength*.78,.035,.16)});const noseY=nosePoint.y;
 const bridgeWidth=clamp(w*(p.noseBridgeWidth??p.noseWidth*.52)*.34,.025,.075);
 const noseDepth=clamp((p.noseProjection??p.noseLength)*.72,.025,.12);
 addPart(THREE,group,new THREE.CapsuleGeometry(bridgeWidth*.42,clamp(h*p.noseLength*.48,.035,.13),4,10),skin,
  [nosePoint.x*.28,noseY+.035,.555],[1,1,noseDepth/.075]);
 const tipY=noseY-h*(p.noseTipHeight??0)*.35;
 addPart(THREE,group,new THREE.SphereGeometry(1,18,14),skin,[nosePoint.x,tipY,.58],
  [clamp(w*p.noseWidth*.34,.045,.095),clamp(h*p.noseLength*.2,.035,.075),clamp(noseDepth,.04,.12)]);
 const mouthLeft=feature("mouthLeft",{x:-w*.25,y:h*(.5-p.mouthLevel)}),mouthRight=feature("mouthRight",{x:w*.25,y:h*(.5-p.mouthLevel)}),mouthCenter=feature("mouthCenter",{x:0,y:h*(.5-p.mouthLevel)});const mouthY=mouthCenter.y,mouthW=Math.max(.12,Math.min(.34,mouthRight.x-mouthLeft.x));
 const smile=clamp(p.smileCurvature??0,-.08,.12);
 // A continuous curved tube gives the mouth a clean, sculpted silhouette.
 const smilePoints=[];for(let i=0;i<=12;i++){const t=i/12,x=mouthLeft.x+(mouthRight.x-mouthLeft.x)*t,y=mouthY-h*smile*(1-(2*t-1)*(2*t-1));smilePoints.push(new THREE.Vector3(x,y,.565));}
 const mouthCurve=new THREE.CatmullRomCurve3(smilePoints);
 addPart(THREE,group,new THREE.TubeGeometry(mouthCurve,32,.014,8,false),mouth,[0,0,0]);
 // A subtle lower lip adds depth without painting any part of the source photo.
 addPart(THREE,group,new THREE.SphereGeometry(1,16,10),skin,[0,mouthY-.045,.53],[mouthW*.34,.018,.018]);
 // Facial hair is real, separate 3D geometry and follows measured mouth/chin landmarks.
 const beardStyle=p.facialHairStyle??"none";
 const beardColor=materials.facialHair??materials.hair;
 const moustacheY=mouthY+h*.055;
 if(["moustache","full","goatee"].includes(beardStyle)){
  for(const side of [-1,1]){
   addPart(THREE,group,new THREE.SphereGeometry(1,18,12),facialHair,
    [side*mouthW*.19,moustacheY,.575],[mouthW*.22,.043,.052],[0,0,-side*.12]);
  }
 }
 if(["beard","full"].includes(beardStyle)){
  addPart(THREE,group,new THREE.SphereGeometry(1,24,16),facialHair,
   [0,mouthY-h*.19,.39],[w*.67,h*.22,.19]);
  addPart(THREE,group,new THREE.SphereGeometry(1,20,14),facialHair,
   [0,mouthY-h*.32,.42],[w*.43,h*.17,.17]);
 }
 if(beardStyle==="goatee"){
  addPart(THREE,group,new THREE.SphereGeometry(1,20,14),facialHair,
   [0,mouthY-h*.2,.48],[w*.25,h*.17,.095]);
 }
 group.userData.faceParameters={...p};group.userData.faceStyle="smuky-smooth-cartoon";group.userData.facialHairStyle=beardStyle;return group;
}
export function createFaceCandidateModels(THREE,variants,materials={},segments=56){
 if(!Array.isArray(variants)||variants.length!==4)throw new Error("Exactly four face variants are required.");
 return variants.map(variant=>{
  if(!variant?.parameters||typeof variant.id!=="string")throw new Error("Each face variant must include an id and parameters.");
  const model=createFaceModel(THREE,variant.parameters,materials,segments);model.name=variant.id;model.userData.variantId=variant.id;return model;
 });
}
