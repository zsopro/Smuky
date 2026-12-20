/**
 * Produces editable landmark starting points from a conservative face-region
 * proposal. These are geometric guesses for a game avatar, never final labels.
 */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const TEMPLATE={
 faceTop:[.5,.08],chin:[.5,.94],leftCheek:[.13,.54],rightCheek:[.87,.54],
 leftEyeOuter:[.27,.39],leftEyeInner:[.43,.4],rightEyeInner:[.57,.4],rightEyeOuter:[.73,.39],
 leftBrow:[.36,.3],rightBrow:[.64,.3],noseTip:[.5,.61],noseLeft:[.44,.58],noseRight:[.56,.58],
 mouthLeft:[.39,.75],mouthRight:[.61,.75],mouthCenter:[.5,.75]
};

export function suggestLandmarksFromFaceRegion(result){
 const box=result?.faceBox;
 if(!box||![box.x,box.y,box.width,box.height].every(Number.isFinite)||box.width<=0||box.height<=0) return null;
 const points={};
 for(const [key,[x,y]] of Object.entries(TEMPLATE)){
  points[key]={x:clamp(box.x+x*box.width,0,1),y:clamp(box.y+y*box.height,0,1)};
 }
 // Use strong local dark-feature cues as soft anchors; keep every point editable.
 const cues=result.cues||{};
 for(const [cueKey,targetKeys] of [["leftEye",["leftEyeInner"]],["rightEye",["rightEyeInner"]],["mouth",["mouthCenter"]]]){
  const cue=cues[cueKey];
  if(cue?.candidate&&cue.confidence>=.35&&cue.center&&Number.isFinite(cue.center.x)&&Number.isFinite(cue.center.y)){
   for(const key of targetKeys){
    points[key]={x:clamp(cue.center.x,box.x,box.x+box.width),y:clamp(cue.center.y,box.y,box.y+box.height)};
   }
  }
 }
 return Object.freeze(Object.fromEntries(Object.entries(points).map(([key,p])=>[key,Object.freeze(p)])));
}
