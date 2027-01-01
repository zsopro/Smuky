/**
 * Gentle bilateral symmetry helper for playful character reconstruction.
 * It reduces noisy manual landmark placement without claiming perfect anatomy.
 */
const PAIRS = Object.freeze([
  ["leftCheek","rightCheek"],["leftEyeOuter","rightEyeOuter"],
  ["leftEyeInner","rightEyeInner"],["leftBrow","rightBrow"],
  ["noseLeft","noseRight"],["mouthLeft","mouthRight"]
]);

export function applyBilateralSymmetry(landmarks, blend = 0.5) {
  if (!landmarks || typeof landmarks !== "object") throw new TypeError("Landmarks are required.");
  if (!Number.isFinite(blend) || blend < 0 || blend > 1) throw new RangeError("Blend must be between 0 and 1.");
  const centerCandidates = [landmarks.faceTop?.x, landmarks.chin?.x].filter(Number.isFinite);
  const centerX = centerCandidates.length ? centerCandidates.reduce((a,b)=>a+b,0)/centerCandidates.length : 0.5;
  const result = Object.fromEntries(Object.entries(landmarks).map(([key,p])=>[key,p&&Number.isFinite(p.x)&&Number.isFinite(p.y)?{x:p.x,y:p.y}:p]));
  for (const [leftKey,rightKey] of PAIRS) {
    const left=result[leftKey],right=result[rightKey];
    if (!left && !right) continue;
    if (left && !right) { result[rightKey]={x:2*centerX-left.x,y:left.y}; continue; }
    if (!left && right) { result[leftKey]={x:2*centerX-right.x,y:right.y}; continue; }
    if (![left.x,left.y,right.x,right.y].every(Number.isFinite)) continue;
    const targetLeft={x:(left.x+2*centerX-right.x)/2,y:(left.y+right.y)/2};
    const targetRight={x:2*centerX-targetLeft.x,y:targetLeft.y};
    result[leftKey]={x:left.x+(targetLeft.x-left.x)*blend,y:left.y+(targetLeft.y-left.y)*blend};
    result[rightKey]={x:right.x+(targetRight.x-right.x)*blend,y:right.y+(targetRight.y-right.y)*blend};
  }
  return result;
}

export const FACE_SYMMETRY_PAIRS = PAIRS;
