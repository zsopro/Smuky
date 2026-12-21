/**
 * Maps MediaPipe's 478-point frontal face mesh to the 16 editable Smuky controls.
 * Coordinates are normalized to the captured (mirrored preview) image.
 */
const clamp=(v)=>Math.max(0,Math.min(1,v));
const point=(p)=>({x:clamp(p.x),y:clamp(p.y)});
const byX=(a,b)=>a.x-b.x;
export function mapFaceMeshToEditableLandmarks(points){
  if(!Array.isArray(points)||points.length<468)throw new TypeError("A complete MediaPipe face mesh is required.");
  const ids=[10,152,234,454,33,133,362,263,70,300,1,98,327,61,291,13];
  if(ids.some(id=>!points[id]||!Number.isFinite(points[id].x)||!Number.isFinite(points[id].y)))throw new TypeError("The face mesh is missing required feature points.");
  const eyeA=[points[33],points[133]].sort(byX),eyeB=[points[362],points[263]].sort(byX);
  const brow=[points[70],points[300]].sort(byX);
  const cheeks=[points[234],points[454]].sort(byX);
  const nose=[points[98],points[327]].sort(byX);
  const mouth=[points[61],points[291]].sort(byX);
  return Object.freeze({
    faceTop:point(points[10]),chin:point(points[152]),
    leftCheek:point(cheeks[0]),rightCheek:point(cheeks[1]),
    leftEyeOuter:point(eyeA[0]),leftEyeInner:point(eyeA[1]),
    rightEyeInner:point(eyeB[0]),rightEyeOuter:point(eyeB[1]),
    leftBrow:point(brow[0]),rightBrow:point(brow[1]),
    noseTip:point(points[1]),noseLeft:point(nose[0]),noseRight:point(nose[1]),
    mouthLeft:point(mouth[0]),mouthRight:point(mouth[1]),mouthCenter:point(points[13])
  });
}
