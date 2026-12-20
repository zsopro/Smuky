import { analyzeFaceRegion } from './face-landmarks.js';
import { completeSymmetricPair } from './landmark-symmetry.js';

const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));

/**
 * Proposes editable landmark positions relative to the detected face region.
 * Bilateral features use a face-center symmetry prior so one noisy eye cue
 * cannot independently pull one side of the model out of alignment.
 */
export function suggestFaceLandmarks(imageData){
  const detection=analyzeFaceRegion(imageData);
  if(!detection)return Object.freeze({available:false,reason:'Nem sikerült elkülöníteni az arc területét.',landmarks:null,detection:null});
  const b=detection.faceBox;
  const centerX=b.x+b.width*.5;
  const point=(x,y)=>({x:clamp(b.x+x*b.width),y:clamp(b.y+y*b.height)});
  const cuePoint=(cue,side)=>{
    const p=cue?.center;
    if(!cue?.candidate||!p)return null;
    const rx=(p.x-b.x)/b.width,ry=(p.y-b.y)/b.height;
    const validX=side==='left'?(rx>=.12&&rx<=.49):(rx>=.51&&rx<=.88);
    return validX&&ry>=.22&&ry<=.58?{x:clamp(p.x),y:clamp(p.y)}:null;
  };
  const eyePair=completeSymmetricPair(
    cuePoint(detection.cues.leftEye,'left'),
    cuePoint(detection.cues.rightEye,'right'),
    centerX,
    b.y+b.height*.39
  );
  const leftEye=eyePair.left,rightEye=eyePair.right;
  const leftX=(leftEye.x-b.x)/b.width,rightX=(rightEye.x-b.x)/b.width;
  const eyeY=((leftEye.y+rightEye.y)*.5-b.y)/b.height;
  const browY=clamp(eyeY-.105,.16,.38);
  const positions={
    faceTop:point(.5,.035),chin:point(.5,.91),
    leftCheek:point(.12,.57),rightCheek:point(.88,.57),
    leftEyeOuter:point(Math.max(.18,leftX-.105),eyeY),
    leftEyeInner:point(Math.min(.49,leftX+.035),eyeY),
    rightEyeInner:point(Math.max(.51,rightX-.035),eyeY),
    rightEyeOuter:point(Math.min(.82,rightX+.105),eyeY),
    leftBrow:point(.36,browY),rightBrow:point(.64,browY),
    noseTip:point(.5,.59),noseLeft:point(.445,.565),noseRight:point(.555,.565),
    mouthLeft:point(.405,.72),mouthRight:point(.595,.72),mouthCenter:point(.5,.72)
  };
  return Object.freeze({
    available:true,
    reason:'A pontok az észlelt arcterülethez igazított, szimmetriával kiegészített kezdőbecslések. Ellenőrizd és szükség esetén húzd őket a helyükre.',
    landmarks:Object.freeze(Object.fromEntries(Object.entries(positions).map(([k,v])=>[k,Object.freeze(v)]))),
    detection,
    diagnostics:Object.freeze({eyePairSource:eyePair.source,faceCenterX:centerX,estimatedEyeLineY:eyeY})
  });
}
