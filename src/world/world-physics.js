/** Lightweight, renderer-independent movement helpers for the Smuky world. */
export function terrainHeight(x,z){
  if(!Number.isFinite(x)||!Number.isFinite(z))throw new TypeError("World coordinates must be finite.");
  return .35*Math.sin(x*.19)*Math.cos(z*.17)+.18*Math.sin(z*.34+x*.11);
}
export function clampWorldPosition(x,z,bound=39){
  if(![x,z,bound].every(Number.isFinite)||bound<=0)throw new TypeError("A positive finite world bound is required.");
  return Object.freeze({x:Math.max(-bound,Math.min(bound,x)),z:Math.max(-bound,Math.min(bound,z))});
}
/** Returns the highest walkable surface crossed while descending, or terrainY. */
export function findLandingHeight(x,z,previousFeetY,nextFeetY,verticalVelocity,platforms,groundY){
  if(![x,z,previousFeetY,nextFeetY,verticalVelocity,groundY].every(Number.isFinite)||!Array.isArray(platforms))throw new TypeError("Invalid landing query.");
  let landing=groundY;
  if(verticalVelocity>0)return null;
  for(const p of platforms){
    if(!p||![p.x,p.z,p.r,p.top].every(Number.isFinite)||p.r<=0)continue;
    if(Math.hypot(x-p.x,z-p.z)<p.r*.82&&previousFeetY+.02>=p.top&&nextFeetY<=p.top)landing=Math.max(landing,p.top);
  }
  return nextFeetY<=landing?landing:null;
}
