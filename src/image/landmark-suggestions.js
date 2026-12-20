import { analyzeFaceRegion } from './face-landmarks.js';
import { completeSymmetricPair } from './landmark-symmetry.js';

const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));
const blend=(a,b,weight)=>a+(b-a)*weight;

/**
 * Proposes editable landmarks from a detected face box and classical pixel cues.
 * Cues are deliberately blended with conservative face-relative priors: dark
 * hair, beard, glasses and shadows must not be mistaken for exact anatomy.
 */
export function suggestFaceLandmarks(imageData){
  const detection=analyzeFaceRegion(imageData);
  if(!detection)return Object.freeze({available:false,reason:'Nem sikerült elkülöníteni az arc területét.',landmarks:null,detection:null});
  const b=detection.faceBox;
  const centerX=b.x+b.width*.5;
  const point=(x,y)=>({x:clamp(b.x+x*b.width),y:clamp(b.y+y*b.height)});
  const relativeCue=(cue,{xMin=0,xMax=1,yMin=0,yMax=1}={})=>{
    const p=cue?.center;
    if(!cue?.candidate||!p)return null;
    const x=(p.x-b.x)/b.width,y=(p.y-b.y)/b.height;
    return x>=xMin&&x<=xMax&&y>=yMin&&y<=yMax?{x,y,confidence:cue.confidence}:null;
  };
  const eyeLeft=relativeCue(detection.cues.leftEye,{xMin:.12,xMax:.49,yMin:.22,yMax:.58});
  const eyeRight=relativeCue(detection.cues.rightEye,{xMin:.51,xMax:.88,yMin:.22,yMax:.58});
  const eyeFallbackY=.39;
  const eyePair=completeSymmetricPair(
    eyeLeft?point(eyeLeft.x,blend(eyeFallbackY,eyeLeft.y,.62)):null,
    eyeRight?point(eyeRight.x,blend(eyeFallbackY,eyeRight.y,.62)):null,
    centerX,b.y+b.height*eyeFallbackY
  );
  const leftEye=eyePair.left,rightEye=eyePair.right;
  const leftX=(leftEye.x-b.x)/b.width,rightX=(rightEye.x-b.x)/b.width;
  const eyeY=((leftEye.y+rightEye.y)*.5-b.y)/b.height;

  const browCue=relativeCue(detection.cues.brow,{xMin:.18,xMax:.82,yMin:.12,yMax:.38});
  const browFallback=clamp(eyeY-.105,.16,.38);
  const browY=browCue?clamp(blend(browFallback,browCue.y,.28),.12,.4):browFallback;
  const noseCue=relativeCue(detection.cues.nose,{xMin:.34,xMax:.66,yMin:.42,yMax:.7});
  const noseY=noseCue?clamp(blend(.59,noseCue.y,.24),.48,.68):.59;
  const mouthCue=relativeCue(detection.cues.mouth,{xMin:.24,xMax:.76,yMin:.58,yMax:.9});
  const mouthY=mouthCue?clamp(blend(.72,mouthCue.y,.32),.62,.84):.72;

  const positions={
    faceTop:point(.5,.035),chin:point(.5,.91),
    leftCheek:point(.12,.57),rightCheek:point(.88,.57),
    leftEyeOuter:point(Math.max(.18,leftX-.105),eyeY),
    leftEyeInner:point(Math.min(.49,leftX+.035),eyeY),
    rightEyeInner:point(Math.max(.51,rightX-.035),eyeY),
    rightEyeOuter:point(Math.min(.82,rightX+.105),eyeY),
    leftBrow:point(.36,browY),rightBrow:point(.64,browY),
    noseTip:point(.5,noseY),noseLeft:point(.445,noseY-.025),noseRight:point(.555,noseY-.025),
    mouthLeft:point(.405,mouthY),mouthRight:point(.595,mouthY),mouthCenter:point(.5,mouthY)
  };
  return Object.freeze({
    available:true,
    reason:'A pontok az arcterületből és a képi részletjelöltekből készített, szimmetriával kiegészített becslések. Ellenőrizd és szükség esetén húzd őket a helyükre.',
    landmarks:Object.freeze(Object.fromEntries(Object.entries(positions).map(([k,v])=>[k,Object.freeze(v)]))),
    detection,
    diagnostics:Object.freeze({
      eyePairSource:eyePair.source,faceCenterX:centerX,estimatedEyeLineY:eyeY,
      cuesUsed:Object.freeze({leftEye:!!eyeLeft,rightEye:!!eyeRight,brow:!!browCue,nose:!!noseCue,mouth:!!mouthCue})
    })
  });
}
