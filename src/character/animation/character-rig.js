const ACTIONS=Object.freeze(["idle","wave","cheer","look","turn"]);
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

/**
 * Small renderer-independent procedural rig controller.
 * Times are seconds from a monotonic clock supplied by the host.
 */
export function createCharacterRig(parts){
 const head=parts?.head,body=parts?.body,pivots=body?.pivots;
 if(!head||!pivots?.leftArm||!pivots?.rightArm||!pivots?.torso)throw new TypeError("Character parts do not contain the required rig pivots");
 const nodes={head,leftArm:pivots.leftArm,rightArm:pivots.rightArm,torso:pivots.torso,...(pivots.leftLeg?{leftLeg:pivots.leftLeg}:{}),...(pivots.rightLeg?{rightLeg:pivots.rightLeg}:{}),...(pivots.leftKnee?{leftKnee:pivots.leftKnee}:{}),...(pivots.rightKnee?{rightKnee:pivots.rightKnee}:{}),...(pivots.leftElbow?{leftElbow:pivots.leftElbow}:{}),...(pivots.rightElbow?{rightElbow:pivots.rightElbow}:{}),...(pivots.leftWrist?{leftWrist:pivots.leftWrist}:{}),...(pivots.rightWrist?{rightWrist:pivots.rightWrist}:{}),...(pivots.leftFingers?{leftFingers:pivots.leftFingers}:{}),...(pivots.rightFingers?{rightFingers:pivots.rightFingers}:{}),...(pivots.leftAnkle?{leftAnkle:pivots.leftAnkle}:{}),...(pivots.rightAnkle?{rightAnkle:pivots.rightAnkle}:{})};
 const base=Object.fromEntries(Object.entries(nodes).map(([key,node])=>[key,{x:node.rotation?.x??0,y:node.rotation?.y??0,z:node.rotation?.z??0}]));
 let action="idle",startedAt=0,elapsed=0,transition=null;
 const reset=()=>{for(const [key,node] of Object.entries(nodes)){const r=base[key];if(node.rotation){node.rotation.x=r.x;node.rotation.y=r.y;node.rotation.z=r.z;}}};
 function setAction(next,time=0){
  if(!ACTIONS.includes(next))throw new RangeError("Unknown character action: "+next);
  action=next;startedAt=Number.isFinite(time)?time:0;elapsed=0;reset();return action;
 }
 function update(time){
  if(!Number.isFinite(time))return getState();
  const t=Math.max(0,time-startedAt),slow=Math.sin(t*2.1);elapsed=t;
  reset();
  if(action==="idle"){
   nodes.head.rotation.z+=slow*.025;nodes.torso.rotation.z+=slow*.012; if(nodes.leftLeg)nodes.leftLeg.rotation.x=Math.sin(t*2.1)*.025;if(nodes.rightLeg)nodes.rightLeg.rotation.x=-Math.sin(t*2.1)*.025;if(nodes.leftAnkle)nodes.leftAnkle.rotation.x=Math.sin(t*2.1)*.02;if(nodes.rightAnkle)nodes.rightAnkle.rotation.x=-Math.sin(t*2.1)*.02;
  }else if(action==="wave"){
   nodes.head.rotation.z+=Math.sin(t*3)*.035;
   if(nodes.leftLeg)nodes.leftLeg.rotation.x=Math.sin(t*8)*.16;if(nodes.rightLeg)nodes.rightLeg.rotation.x=-Math.sin(t*8)*.16;
   nodes.rightArm.rotation.z+=-.95+Math.sin(t*7)*.12;\n   if(nodes.leftElbow)nodes.leftElbow.rotation.z=.12;if(nodes.leftWrist)nodes.leftWrist.rotation.x=-.08;
   nodes.rightArm.rotation.x+=Math.sin(t*7)*.16;\n   if(nodes.rightElbow)nodes.rightElbow.rotation.z=-.22+Math.sin(t*7)*.08;if(nodes.rightWrist)nodes.rightWrist.rotation.x=Math.sin(t*7)*.18;if(nodes.rightFingers)nodes.rightFingers.rotation.z=Math.sin(t*7)*.08;
  }else if(action==="cheer"){
   nodes.leftArm.rotation.z+=.72+Math.sin(t*5)*.08;
   nodes.rightArm.rotation.z+=-.72-Math.sin(t*5)*.08;\n   if(nodes.leftElbow)nodes.leftElbow.rotation.z=-.18;if(nodes.rightElbow)nodes.rightElbow.rotation.z=.18;if(nodes.leftWrist)nodes.leftWrist.rotation.z=.12;if(nodes.rightWrist)nodes.rightWrist.rotation.z=-.12;
   nodes.head.rotation.x+=Math.sin(t*3)*.035;
   if(nodes.leftLeg)nodes.leftLeg.rotation.x=-.12;if(nodes.rightLeg)nodes.rightLeg.rotation.x=-.12;
  }else if(action==="look"){
   nodes.head.rotation.y=clamp(Math.sin(t*1.35)*.48,-.48,.48);
   nodes.head.rotation.z+=Math.sin(t*1.35)*.025;
  }else if(action==="turn"){
   nodes.head.rotation.y=clamp(Math.sin(t*1.1)*.7,-.7,.7);
   nodes.torso.rotation.y=clamp(Math.sin(t*1.1)*.18,-.18,.18);
  }
  if(transition){
   const raw=transition.duration===0?1:clamp((time-transition.startedAt)/transition.duration,0,1);
   const eased=raw*raw*(3-2*raw);
   for(const [key,node] of Object.entries(nodes)){const from=transition.from[key],target=transition.target[key];if(from&&target){node.rotation.x=from.x+(target.x-from.x)*eased;node.rotation.y=from.y+(target.y-from.y)*eased;node.rotation.z=from.z+(target.z-from.z)*eased;}}
   if(raw>=1)transition=null;
  }
  return getState();
 }
 function transitionTo(next,time=0,duration=.35){
  if(!Number.isFinite(duration)||duration<0)throw new RangeError("Transition duration must be a non-negative finite number");
  update(time);
  const from=Object.fromEntries(Object.entries(nodes).map(([key,node])=>[key,{x:node.rotation.x,y:node.rotation.y,z:node.rotation.z}]));
  setAction(next,time);
  update(time);
  const target=Object.fromEntries(Object.entries(nodes).map(([key,node])=>[key,{x:node.rotation.x,y:node.rotation.y,z:node.rotation.z}]));
  for(const [key,node] of Object.entries(nodes)){const r=from[key];node.rotation.x=r.x;node.rotation.y=r.y;node.rotation.z=r.z;}
  transition={from,target,startedAt:time,duration};
  return getState();
 }
 function getState(){return {action,elapsed,nodes,transitioning:Boolean(transition)};}
 return Object.freeze({actions:ACTIONS,setAction,transitionTo,update,reset,getState});
}
