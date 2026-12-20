import { analyzeFaceRegion } from './face-landmarks.js';

const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));

/**
 * Proposes editable landmark positions relative to the detected face region.
 * This is a geometry-aware starting estimate, not anatomical face recognition.
 * Eye cues are accepted only when they fall inside conservative face-relative
 * bounds; all other points use a symmetric face-shape template.
 */
export function suggestFaceLandmarks(imageData){
  const detection=analyzeFaceRegion(imageData);
  if(!detection)return Object.freeze({available:false,reason:'Nem sikerült elkülöníteni az arc területét.',landmarks:null,detection:null});
  const b=detection.faceBox;
  const point=(x,y)=>({x:clamp(b.x+x*b.width),y:clamp(b.y+y*b.height)});
  const cuePoint=(cue,side)=>{
    const p=cue?.center;
    if(!cue?.candidate||!p)return null;
    const rx=(p.x-b.x)/b.width,ry=(p.y-b.y)/b.height;
    const validX=side==='left'?(rx>=.12&&rx<=.49):(rx>=.51&&rx<=.88);
    return validX&&ry>=.22&&ry<=.58?{x:clamp(p.x),y:clamp(p.y)}:null;
  };
  const leftEye=cuePoint(detection.cues.leftEye,'left')||point(.34,.39);
  const rightEye=cuePoint(detection.cues.rightEye,'right')||point(.66,.39);
  const positions={
    faceTop:point(.5,.035),chin:point(.5,.91),
    leftCheek:point(.12,.57),rightCheek:point(.88,.57),
    leftEyeOuter:point(Math.max(.18,(leftEye.x-b.x)/b.width-.105), (leftEye.y-b.y)/b.height),
    leftEyeInner:point(Math.min(.49,(leftEye.x-b.x)/b.width+.035), (leftEye.y-b.y)/b.height),
    rightEyeInner:point(Math.max(.51,(rightEye.x-b.x)/b.width-.035), (rightEye.y-b.y)/b.height),
    rightEyeOuter:point(Math.min(.82,(rightEye.x-b.x)/b.width+.105), (rightEye.y-b.y)/b.height),
    leftBrow:point(.36,.29),rightBrow:point(.64,.29),
    noseTip:point(.5,.59),noseLeft:point(.445,.565),noseRight:point(.555,.565),
    mouthLeft:point(.405,.72),mouthRight:point(.595,.72),mouthCenter:point(.5,.72)
  };
  return Object.freeze({
    available:true,
    reason:'A pontok az észlelt arcterülethez igazított kezdőbecslések. Ellenőrizd és szükség esetén húzd őket a helyükre.',
    landmarks:Object.freeze(Object.fromEntries(Object.entries(positions).map(([k,v])=>[k,Object.freeze(v)]))),
    detection
  });
}
