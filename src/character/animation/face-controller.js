const EXPRESSIONS=Object.freeze(["neutral","happy","sad","angry","surprised","talking"]);
const finite=(value,name)=>{const n=Number(value);if(!Number.isFinite(n))throw new TypeError(name+" must be finite");return n;};
function setVisible(face,active){
 for(const key of ["smile","sadMouth","angryMouth","frown","open","tongue"])if(face[key])face[key].visible=active.includes(key);
}
/** Renderer-independent facial expression and gaze controller. The host owns timing and blink scheduling. */
export function createFaceController(face){
 if(!face||!Array.isArray(face.eyes)||face.eyes.length!==2||!Array.isArray(face.brows)||face.brows.length!==2)throw new TypeError("A face with two eyes and two brows is required");
 const originals=face.brows.map(({brow})=>({rotationZ:brow.rotation?.z??0,scaleY:brow.scale?.y??1}));
 const lids=Array.isArray(face.eyelids)?face.eyelids:face.eyes.map(eye=>eye.userData?.eyelids??null);
 let expression="neutral",blinkProgress=0;
 function setBlinkProgress(progress){
  progress=Math.max(0,Math.min(1,finite(progress,"blink progress")));
  blinkProgress=progress;
  lids.forEach(lid=>{
   if(!lid)return;
   const mix=(a,b)=>a+(b-a)*progress;
   lid.upper.position.y=mix(lid.openUpperY,lid.closedUpperY);
   lid.lower.position.y=mix(lid.openLowerY,lid.closedLowerY);
   lid.upper.scale.y=mix(lid.openUpperScaleY,lid.closedUpperScaleY);
   lid.lower.scale.y=mix(lid.openLowerScaleY,lid.closedLowerScaleY);
  });
  // Backward compatibility for legacy/custom faces that do not provide lid meshes.
  if(!lids.some(Boolean))for(const eye of face.eyes){eye.scale??={x:1,y:1,z:1};eye.scale.y=progress?1-.92*progress:1;}
  return progress;
 }
 function setExpression(name){
  if(!EXPRESSIONS.includes(name))throw new RangeError("Unknown face expression: "+name);
  expression=name;
  const map={neutral:[],happy:["smile"],sad:["sadMouth"],angry:["angryMouth"],surprised:["open"],talking:["open","tongue"]};
  setVisible(face,map[name]);
  face.brows.forEach(({brow,side},i)=>{const base=originals[i];if(brow.rotation)brow.rotation.z=base.rotationZ+(name==="angry"?side*.24:name==="sad"?-side*.12:0);if(brow.scale)brow.scale.y=base.scaleY*(name==="surprised"?1.25:1);});
  return getState();
 }
 function setGaze(x=0,y=0){
  x=Math.max(-1,Math.min(1,finite(x,"gaze x")));y=Math.max(-1,Math.min(1,finite(y,"gaze y")));
  for(const eye of face.eyes){eye.rotation??={x:0,y:0,z:0};eye.rotation.y=x*.28;eye.rotation.x=-y*.22;}
  return {x,y};
 }
 function blink(closed=true){const value=Boolean(closed);setBlinkProgress(value?1:0);return value;}
 function getState(){return {expression,gaze:{x:(face.eyes[0].rotation?.y??0)/.28,y:-(face.eyes[0].rotation?.x??0)/.22},blinkProgress};}
 return Object.freeze({expressions:EXPRESSIONS,setExpression,setGaze,lookAt:setGaze,blink,setBlinkProgress,getState});
}
