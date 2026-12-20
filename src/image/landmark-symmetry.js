/**
 * Complete a bilateral facial feature pair around the detected face center.
 * This is a conservative geometric prior, not anatomical recognition.
 */
const clamp=(v,min=0,max=1)=>Math.max(min,Math.min(max,v));

export function completeSymmetricPair(left,right,centerX,fallbackY){
  if(!Number.isFinite(centerX)||!Number.isFinite(fallbackY))throw new TypeError("A finite face center and fallback Y are required.");
  const valid=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
  const l=valid(left)?left:null,r=valid(right)?right:null;
  if(!l&&!r)return Object.freeze({left:Object.freeze({x:clamp(centerX-.16),y:fallbackY}),right:Object.freeze({x:clamp(centerX+.16),y:fallbackY}),source:"template"});
  if(l&&!r)return Object.freeze({left:Object.freeze({x:l.x,y:l.y}),right:Object.freeze({x:clamp(2*centerX-l.x),y:l.y}),source:"mirrored-left"});
  if(!l&&r)return Object.freeze({left:Object.freeze({x:clamp(2*centerX-r.x),y:r.y}),right:Object.freeze({x:r.x,y:r.y}),source:"mirrored-right"});
  const halfDistance=(Math.abs(centerX-l.x)+Math.abs(r.x-centerX))/2;
  const y=(l.y+r.y)/2;
  return Object.freeze({left:Object.freeze({x:clamp(centerX-halfDistance),y}),right:Object.freeze({x:clamp(centerX+halfDistance),y}),source:"paired"});
}
