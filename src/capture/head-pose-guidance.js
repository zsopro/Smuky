/** Directional pose windows and stability gating for all five guided captures. */
export const POSE_STABLE_FRAMES=4;
const TARGETS=Object.freeze({
  front:{yaw:[-9,9],pitch:[-10,10],roll:[-12,12]},
  left:{yaw:[-32,-12],pitch:[-14,14],roll:[-14,14]},
  right:{yaw:[12,32],pitch:[-14,14],roll:[-14,14]},
  up:{yaw:[-12,12],pitch:[-28,-10],roll:[-14,14]},
  down:{yaw:[-12,12],pitch:[10,28],roll:[-14,14]}
});
export function assessHeadPose(pose,stepId){
  const target=TARGETS[stepId];
  if(!target)return Object.freeze({ready:false,reason:"unknown-step"});
  if(!pose?.valid)return Object.freeze({ready:false,reason:"pose-unavailable",message:"Tartsd az arcod a kamerában; a fejpozíció még nem mérhető."});
  const inRange=(value,range)=>value>=range[0]&&value<=range[1];
  const yaw=inRange(pose.yaw,target.yaw),pitch=inRange(pose.pitch,target.pitch),roll=inRange(pose.roll,target.roll);
  const size=pose.faceWidth>=.16&&pose.faceWidth<=.72&&pose.faceHeight>=.2&&pose.faceHeight<=.82;
  return Object.freeze({ready:yaw&&pitch&&roll&&size,yaw,pitch,roll,size,reason:!yaw?"yaw":!pitch?"pitch":!roll?"roll":!size?"size":"ready",
    message:!yaw?(stepId==="left"?"Fordítsd kissé balra a fejed.":stepId==="right"?"Fordítsd kissé jobbra a fejed.":"Tartsd szemben a fejed."):!pitch?(stepId==="up"?"Emeld kissé az állad.":stepId==="down"?"Engedd le kissé az állad.":"Tartsd természetesen a fejed."):!roll?"Ne döntsd oldalra a fejed.":!size?"Igazítsd a megfelelő méretre az arcod.":"Megfelelő fejpozíció."});
}
export function updatePoseStability(state,assessment,stepId){
  if(!assessment?.ready)return Object.freeze({count:0,capture:false,stepId});
  const count=Math.min(POSE_STABLE_FRAMES,(state?.stepId===stepId?state.count:0)+1);
  return Object.freeze({count,capture:count>=POSE_STABLE_FRAMES,stepId});
}
export function getPoseTarget(stepId){return TARGETS[stepId]||null;}
