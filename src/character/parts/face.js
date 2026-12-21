import {createEllipsoid,createTubeMesh,createStandardMaterial} from "../core/index.js";
const mat=(T,color,roughness=.8,options={})=>createStandardMaterial(T,color,roughness,options);
function puff(T,parent,material,x,y,z,sx,sy,sz){return createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);}
function tube(T,points,radius,material){return createTubeMesh(T,points,radius,material,{segments:24,sides:8});}
function bounded(value,fallback,min,max){return Number.isFinite(value)?Math.min(max,Math.max(min,value)):fallback;}
/**
 * Build a fully 3D face. Optional normalized measurements are produced by
 * deriveFaceParameters(); absent measurements preserve the legacy proportions.
 */
export function createSmukyFace(T,head,m,parameters={}){
 const faceWidthValue=bounded(parameters.faceWidth,.8,.48,1.05);\n const width=faceWidthValue/.8;
 const eyeSpacing=bounded(parameters.eyeSpacing,.47,.22,.58)/.47;
 const eyeWidth=bounded(parameters.eyeWidth,.24,.12,.34)/.24;
 const eyeLevel=bounded(parameters.eyeLevel,.38,.2,.58)-.38;
 const mouthWidth=bounded(parameters.mouthWidth,.38,.18,.62)/.38;
 const eyeTilt=bounded(parameters.eyeTilt,0,-.22,.22);
 const browAsymmetry=bounded(parameters.browAsymmetry,0,-.12,.12);
 const smileCurve=bounded(parameters.smileCurvature,0,-.08,.12);
 const noseTipHeight=bounded(parameters.noseTipHeight,0,-.08,.12);
 const mouthLevel=bounded(parameters.mouthLevel,.68,.45,.9)-.68;
 const noseWidth=bounded(parameters.noseWidth,.2,.08,.42)/.2;
 const noseProjection=bounded(parameters.noseProjection,.06,.015,.16)/.06;
 const noseLength=bounded(parameters.noseLength,.08,.02,.24)/.08;
 const faceHeight=bounded(parameters.faceHeight,.68,.45,.9);
 const featurePoint=(key,fallback)=>{const p=parameters.featurePoints?.[key];return p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x*.72*faceWidthValue,y:(.5-p.y)*1.05*faceHeight}:fallback;};
 const midpoint=(a,b)=>({x:(a.x+b.x)/2,y:(a.y+b.y)/2});
 const leftEyeCenter=midpoint(featurePoint("leftEyeOuter",{x:-.235*eyeSpacing,y:.07+eyeLevel*.5}),featurePoint("leftEyeInner",{x:-.235*eyeSpacing,y:.07+eyeLevel*.5}));
 const rightEyeCenter=midpoint(featurePoint("rightEyeInner",{x:.235*eyeSpacing,y:.07+eyeLevel*.5}),featurePoint("rightEyeOuter",{x:.235*eyeSpacing,y:.07+eyeLevel*.5}));
 const eyes=[],brows=[];
 for(const side of [-1,1]){
  const center=side<0?leftEyeCenter:rightEyeCenter;const eye=new T.Group();eye.position.set(center.x,center.y,.49);eye.rotation.z=side*eyeTilt;head.add(eye);
  puff(T,eye,m.white,0,0,0,.145*eyeWidth,.19,.075);
  puff(T,eye,m.iris,.018*eyeWidth,-.015,.062,.085*eyeWidth,.115,.04);
  puff(T,eye,m.pupil,.025*eyeWidth,-.015,.095,.046*eyeWidth,.075,.022);
  puff(T,eye,m.shine,-.012*eyeWidth,.055,.116,.027,.035,.015);
  // Separate skin-colored upper/lower lids move over the eyeball during a blink.
  const upperLid=puff(T,eye,m.skin,0,.165,.105,.151,.075,.035);upperLid.name="eyelid-upper";
  const lowerLid=puff(T,eye,m.skin,0,-.165,.105,.151,.055,.032);lowerLid.name="eyelid-lower";
  const eyelids={upper:upperLid,lower:lowerLid,openUpperY:upperLid.position.y,openLowerY:lowerLid.position.y,closedUpperY:.025,closedLowerY:-.025,openUpperScaleY:upperLid.scale.y,openLowerScaleY:lowerLid.scale.y,closedUpperScaleY:.105,closedLowerScaleY:.085};
  eye.userData??={};eye.userData.eyelids=eyelids;eyes.push(eye);
  const browPoint=featurePoint(side<0?"leftBrow":"rightBrow",{x:side*.235*eyeSpacing,y:.34+eyeLevel*.5+(side<0?browAsymmetry:-browAsymmetry)});const brow=puff(T,head,m.hair,browPoint.x,browPoint.y,.47,.13*eyeWidth,.035,.035);if(brow.rotation)brow.rotation.z=side*eyeTilt;
  brows.push({brow,side});
  puff(T,head,m.cheek,side*.43*width,-.12,.405,.105*width,.055,.025);
 }
 const nosePoint=featurePoint("noseTip",{x:0,y:-.09-noseTipHeight});
 puff(T,head,m.nose,nosePoint.x,nosePoint.y,.535+noseProjection*.06,.075*noseWidth,.055*noseLength,.045*noseProjection);
 const mouthPoint=featurePoint("mouthCenter",{x:0,y:-.24-mouthLevel*.5});
 const mouthLeft=featurePoint("mouthLeft",{x:-.14,y:mouthPoint.y}),mouthRight=featurePoint("mouthRight",{x:.14,y:mouthPoint.y});
 const measuredMouthWidth=Math.max(.65,Math.min(1.8,Math.abs(mouthRight.x-mouthLeft.x)/.28));
 const mouth=new T.Group();mouth.position.set(mouthPoint.x,mouthPoint.y,.535);mouth.scale.x=mouthWidth*measuredMouthWidth;head.add(mouth);
 const smile=tube(T,[[-.14,.015,0],[-.07,-.055-smileCurve*.4,.012],[0,-.075-smileCurve,.018],[.07,-.055-smileCurve*.4,.012],[.14,.015,0]],.018,m.mouth);mouth.add(smile);
 const sadMouth=tube(T,[[-.13,-.035,0],[-.065,.015,.012],[0,.03,.018],[.065,.015,.012],[.13,-.035,0]],.017,m.mouth);mouth.add(sadMouth);sadMouth.visible=false;
 const angryMouth=tube(T,[[-.13,.025,0],[-.06,-.005,.012],[.06,-.005,.012],[.13,.025,0]],.022,m.mouth);mouth.add(angryMouth);angryMouth.visible=false;
 const frown=tube(T,[[-.14,-.045,0],[-.07,.015,.012],[0,.035,.018],[.07,.015,.012],[.14,-.045,0]],.018,m.mouth);mouth.add(frown);frown.visible=false;
 const open=puff(T,mouth,mat(T,0x633e52),0,-.005,.02,.075,.012,.02);open.visible=false;
 const tongue=puff(T,mouth,m.tongue,0,-.045,.035,.038,.018,.01);tongue.visible=false;
 const eyelids=eyes.map(eye=>eye.userData.eyelids);
 return {eyes,brows,eyelids,mouth,smile,sadMouth,angryMouth,frown,open,tongue};
}
