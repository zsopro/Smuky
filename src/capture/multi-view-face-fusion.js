/**
 * Aligns captured MediaPipe meshes into a neutral face-local coordinate frame.
 * Inputs remain local to the browser. The transformation matrix is the
 * MediaPipe canonical-face-to-camera pose; its rotation is inverted here.
 */
const REQUIRED=468;
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z);
function rotationFrom(matrix){
 const data=matrix?.data||matrix;
 if(!data||data.length!==16||Array.from(data).some(v=>!Number.isFinite(Number(v))))return null;
 const m=Array.from(data,Number),cols=[[m[0],m[1],m[2]],[m[4],m[5],m[6]],[m[8],m[9],m[10]]];
 return cols.map(v=>{const n=Math.hypot(...v);return n>.00001?v.map(x=>x/n):null;}).every(Boolean)?cols.map(v=>{const n=Math.hypot(...v);return v.map(x=>x/n);}):null;
}
function rotateToLocal(p,cols){
 // Apply the inverse orthonormal rotation (transpose of the pose basis).
 return {x:cols[0][0]*p.x+cols[0][1]*p.y+cols[0][2]*p.z,
 y:cols[1][0]*p.x+cols[1][1]*p.y+cols[1][2]*p.z,
 z:cols[2][0]*p.x+cols[2][1]*p.y+cols[2][2]*p.z};
}
function normalizeMesh(points,cols){
 const center={x:(points[234].x+points[454].x)/2,y:(points[10].y+points[152].y)/2,z:(points[234].z+points[454].z)/2};
 const width=Math.hypot(points[454].x-points[234].x,points[454].y-points[234].y,points[454].z-points[234].z);
 if(width<.04)return null;
 return points.slice(0,REQUIRED).map(p=>{if(!finitePoint(p))return null;const q=rotateToLocal({x:p.x-center.x,y:p.y-center.y,z:p.z-center.z},cols);return {x:q.x/width,y:-q.y/width,z:-q.z/width};});
}
export function fuseMultiViewFaceMeshes(captures){
 const views=Object.entries(captures||{}).filter(([,v])=>v&&Array.isArray(v.landmarks)&&v.landmarks.length>=REQUIRED&&rotationFrom(v.matrix));
 if(!views.length)throw new TypeError("At least one valid transformed face mesh is required.");
 const aligned=views.map(([id,v])=>({id,points:normalizeMesh(v.landmarks,rotationFrom(v.matrix))})).filter(v=>v.points);
 if(!aligned.length)throw new TypeError("No valid face mesh could be aligned.");
 const points=[];
 for(let i=0;i<REQUIRED;i++){
  let sx=0,sy=0,sz=0,weight=0;
  for(const view of aligned){const p=view.points[i];if(!p)continue;const confidence=Number.isFinite(captures[view.id].landmarks[i]?.visibility)?Math.max(.05,Math.min(1,captures[view.id].landmarks[i].visibility)):1;const viewWeight=view.id==="front"?1.35:1;const w=confidence*viewWeight;sx+=p.x*w;sy+=p.y*w;sz+=p.z*w;weight+=w;}
  points.push(weight?Object.freeze({x:sx/weight,y:sy/weight,z:sz/weight,confidence:Math.min(1,weight/aligned.length),observations:aligned.filter(v=>v.points[i]).length}):null);
 }
 return Object.freeze({points:Object.freeze(points),views:Object.freeze(aligned.map(v=>v.id)),pointCount:points.filter(Boolean).length,coordinateSpace:"face-local-normalized"});
}
