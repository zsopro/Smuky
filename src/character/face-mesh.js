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
export function createFaceGeometry(THREE,p,segments=56){
 const rows=Math.max(16,Math.trunc(segments)),cols=rows*2,positions=[],uvs=[],indices=[];
 const width=.72*p.faceWidth,height=1.05*p.faceHeight;
 for(let y=0;y<=rows;y++){
  const v=y/rows,vertical=(v-.5)*2;
  for(let x=0;x<=cols;x++){
   const u=x/cols,angle=(u-.5)*Math.PI*2;
   const lower=Math.max(0,-vertical),upper=Math.max(0,vertical);
   const jaw=1-lower*(.19+clamp(p.chinLength,.12,.5)*.24);
   const cheek=.065*Math.exp(-Math.pow((vertical+.08)/.24,2));
   const temple=1-.045*upper;
   const rx=width*(jaw+cheek)*temple;
   const depth=.49*(1-.12*Math.abs(vertical))+.035*Math.exp(-Math.pow((vertical+.08)/.24,2));
   positions.push(Math.sin(angle)*rx,vertical*height*.5,Math.cos(angle)*depth);
   uvs.push(u,1-v);
  }
 }
 for(let y=0;y<rows;y++)for(let x=0;x<cols;x++){
  const a=y*(cols+1)+x,b=a+cols+1;indices.push(a,a+1,b,a+1,b+1,b);
 }
 const geometry=new THREE.BufferGeometry();
 geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));
 geometry.setAttribute("uv",new THREE.Float32BufferAttribute(uvs,2));
 geometry.setIndex(indices);geometry.computeVertexNormals();geometry.userData??={};geometry.userData.faceParameters={...p};return geometry;
}
export function createFaceModel(THREE,p,materials={},segments=56){
 const group=new THREE.Group(),skin=material(THREE,materials.skin,0xf1c9a5),hair=material(THREE,materials.hair,0x493326),
 eyeWhite=material(THREE,materials.eyeWhite,0xfffdf7),iris=material(THREE,materials.iris,0x4b7180),
 pupil=material(THREE,materials.pupil,0x20242a),brow=material(THREE,materials.brow,0x493326),
 mouth=material(THREE,materials.mouth,0x8c4c48);
 const w=.72*p.faceWidth,h=1.05*p.faceHeight;
 const head=new THREE.Mesh(createFaceGeometry(THREE,p,segments),skin);head.name="face-base";group.add(head);
 const fp=p.featurePoints||{};
 const feature=(key,fallback)=>fp[key]?{x:fp[key].x*2*w,y:(fp[key].y-.5)*h}:fallback;
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const leftOuter=feature("leftEyeOuter",{x:-w*.48,y:h*.12}),leftInner=feature("leftEyeInner",{x:-w*.14,y:h*.12});
 const rightInner=feature("rightEyeInner",{x:w*.14,y:h*.12}),rightOuter=feature("rightEyeOuter",{x:w*.48,y:h*.12});
 const leftEye=midpoint(leftOuter,leftInner),rightEye=midpoint(rightInner,rightOuter);
 const eyeY=(leftEye.y+rightEye.y)/2,eyeX=(rightEye.x-leftEye.x)/2;
 const eyeW=clamp(w*(p.eyeWidth??.205),.085,.22),eyeH=clamp(h*.17,.105,.18),eyeZ=.49;
 // A dark, softly rounded hair cap and rear volume give the face a readable silhouette.
 addPart(THREE,group,new THREE.SphereGeometry(1,28,18),hair,[0,h*.39,-.035],[w*1.03,h*.24,.49]);
 addPart(THREE,group,new THREE.BoxGeometry(w*1.92,h*.16,.78),hair,[0,h*.34,.02]);
 // Small asymmetric fringe blocks preserve the toy-like, sculpted hairstyle.
 for(let i=0;i<5;i++){
  const x=(i-2)*w*.29;
  addPart(THREE,group,new THREE.BoxGeometry(w*.34,h*(i%2?.13:.17),.16),hair,[x,h*(.235+(i%2)*.025),.435],[1,1,1],[0,0,(i-2)*-.035]);
 }
 for(const side of [-1,1]){
  const eyePoint=side<0?leftEye:rightEye;const x=eyePoint.x;
  const eyeTilt=(p.eyeTilt??0)*side;
  addPart(THREE,group,new THREE.SphereGeometry(1,20,16),eyeWhite,[x,eyeY,.495],[eyeW*.68,eyeH*.7,.075],[0,0,eyeTilt]);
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
 // Five small rounded segments form a real geometric smile/frown curve.
 for(let i=0;i<5;i++){
  const t=i/4,x=mouthLeft.x+(mouthRight.x-mouthLeft.x)*t,y=mouthY-h*smile*(1-(2*t-1)*(2*t-1));
  addPart(THREE,group,new THREE.SphereGeometry(1,12,10),mouth,[x,y,.535],[mouthW*.105,.014,.014]);
 }
 // A subtle lower lip adds depth without painting any part of the source photo.
 addPart(THREE,group,new THREE.SphereGeometry(1,16,10),skin,[0,mouthY-.045,.53],[mouthW*.34,.018,.018]);
 group.userData.faceParameters={...p};group.userData.faceStyle="smuky-smooth-cartoon";return group;
}
export function createFaceCandidateModels(THREE,variants,materials={},segments=56){
 if(!Array.isArray(variants)||variants.length!==4)throw new Error("Exactly four face variants are required.");
 return variants.map(variant=>{
  if(!variant?.parameters||typeof variant.id!=="string")throw new Error("Each face variant must include an id and parameters.");
  const model=createFaceModel(THREE,variant.parameters,materials,segments);model.name=variant.id;model.userData.variantId=variant.id;return model;
 });
}
