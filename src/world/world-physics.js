/** Renderer-independent movement, terrain and exact platform-footprint helpers. */
const finite=(values)=>values.every(Number.isFinite);
export function terrainHeight(x,z){
  if(!finite([x,z])) throw new TypeError("World coordinates must be finite.");
  const rolling=.42*Math.sin(x*.115)*Math.cos(z*.13)+.24*Math.sin(z*.22+x*.08);\n  const pondBasin=1.25*Math.exp(-Math.pow((x+17)/7.8,4)-Math.pow((z+9)/5.8,4));
  const hill=(cx,cz,rx,rz,h)=>h*Math.exp(-(((x-cx)/rx)**2+((z-cz)/rz)**2));
  return rolling+hill(-22,-17,9,12,3.8)+hill(18,-22,11,9,5.1)+hill(23,16,8,10,2.7)+hill(-17,20,10,8,2.2)-pondBasin;
}
export function clampWorldPosition(x,z,bound=46){
  if(!finite([x,z,bound])||bound<=0) throw new TypeError("A positive finite world bound is required.");
  return Object.freeze({x:Math.max(-bound,Math.min(bound,x)),z:Math.max(-bound,Math.min(bound,z))});
}
export function isInsideIsland(x,z,radius=43){
  if(!finite([x,z,radius])||radius<=0) throw new TypeError("Invalid island boundary query.");
  return Math.hypot(x,z)<=radius;
}
/** Tests the actual top footprint used by the rendered platform, not an approximate generic radius. */
export function isInsidePlatformFootprint(x,z,p){
  if(!p||!finite([x,z,p.x,p.z])) return false;
  const dx=x-p.x,dz=z-p.z;
  if(p.shape==="box") return Math.abs(dx)<=p.halfWidth && Math.abs(dz)<=p.halfDepth;
  if(p.shape==="log"){const along=Math.max(-p.halfLength,Math.min(p.halfLength,dx));return Math.hypot(dx-along,dz)<=p.radius;}
  return Math.hypot(dx,dz)<=p.radius;
}
/** Highest surface crossed while descending. Platform tops are tested against their rendered footprint. */
export function findLandingHeight(x,z,previousFeetY,nextFeetY,verticalVelocity,platforms,groundY){
  if(!finite([x,z,previousFeetY,nextFeetY,verticalVelocity,groundY])||!Array.isArray(platforms)) throw new TypeError("Invalid landing query.");
  if(verticalVelocity>0) return null;
  let landing=groundY;
  for(const p of platforms){
    if(!p||!Number.isFinite(p.top)||!isInsidePlatformFootprint(x,z,p)) continue;
    if(previousFeetY+.035>=p.top&&nextFeetY<=p.top) landing=Math.max(landing,p.top);
  }
  return nextFeetY<=landing?landing:null;
}
