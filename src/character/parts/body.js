import {createEllipsoid,createTubeMesh,createStandardMaterial} from "../core/index.js";
const puff=(T,parent,material,x,y,z,sx,sy,sz)=>createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);
const tube=(T,parent,points,radius,material,name)=>{const mesh=createTubeMesh(T,points,radius,material,{segments:24,sides:8,name});parent.add(mesh);return mesh;};

/** Build a reusable articulated body. Optional joint groups are exposed as stable pivots. */
export function createCharacterBody(T,parent,{skin,accent,proportions={}}){
 const bodyScale=proportions.body??1,armScale=proportions.arms??1,legScale=proportions.legs??1;
 const torsoPivot=new T.Group();torsoPivot.name="rig-torso";torsoPivot.position.set(0,-.55,0);parent.add(torsoPivot);
 const torso=puff(T,torsoPivot,createStandardMaterial(T,accent),0,0,.015,.39*bodyScale,.43*bodyScale,.29*bodyScale);torso.name="upper-torso";
 const armMaterial=createStandardMaterial(T,skin,.62);
 const arms=[],hands=[],armPivots={},elbowPivots={},wristPivots={},fingerGroups={};
 for(const side of ["left","right"]){
  const sign=side==="left"?-1:1;
  const shoulder=new T.Group();shoulder.name="rig-arm-"+side;shoulder.position.set(sign*.29,-.43,.25);parent.add(shoulder);
  const elbow=new T.Group();elbow.name="rig-elbow-"+side;elbow.position.set(sign*.02,-.19,.15);shoulder.add(elbow);
  const wrist=new T.Group();wrist.name="rig-wrist-"+side;wrist.position.set(sign*.16,-.10,.035);elbow.add(wrist);
  const upper=tube(T,shoulder,[[0,0,0],[sign*.035,-.09,.08],[sign*.02,-.19,.15]],.112*armScale,armMaterial,(side==="left"?"crossed-arm-left":"crossed-arm-right"));
  const forearm=tube(T,elbow,[[0,0,0],[sign*.07,-.04,.015],[sign*.16,-.10,.035]],.092*armScale,armMaterial,"forearm-"+side);
  const hand=puff(T,wrist,armMaterial,0,0,0,.12*armScale,.085*armScale,.09*armScale);hand.name="hand-"+side;
  const fingers=new T.Group();fingers.name="rig-fingers-"+side;fingers.position.set(0,-.045,.055);wrist.add(fingers);
  for(let i=0;i<3;i++){const f=puff(T,fingers,armMaterial,(i-1)*.055,-.055,0,.023*armScale,.065*armScale,.022*armScale);f.name="finger-"+side+"-"+i;}
  arms.push(upper);hands.push(hand);armPivots[side]=shoulder;elbowPivots[side]=elbow;wristPivots[side]=wrist;fingerGroups[side]=fingers;
 }
 const leftLeg=new T.Group();leftLeg.name="rig-leg-left";leftLeg.position.set(-.19,-.92,.02);parent.add(leftLeg);
 const rightLeg=new T.Group();rightLeg.name="rig-leg-right";rightLeg.position.set(.19,-.92,.02);parent.add(rightLeg);
 const makeLeg=(pivot,label)=>{
  const knee=new T.Group();knee.name="rig-knee-"+label;knee.position.set(0,-.19,0);pivot.add(knee);
  const thigh=tube(T,pivot,[[0,0,0],[0,-.12,.015],[0,-.22,.025]],.105*legScale,armMaterial,"leg-upper-"+label);
  const shin=tube(T,knee,[[0,0,0],[0,-.12,.015],[0,-.24,.04]],.085*legScale,armMaterial,"leg-lower-"+label);
  const ankle=new T.Group();ankle.name="rig-ankle-"+label;ankle.position.set(0,-.24,.04);knee.add(ankle);
  const foot=puff(T,ankle,armMaterial,0,-.04,.09,.115*legScale,.07*legScale,.17*legScale);foot.name="foot-"+label;
  return {thigh,shin,foot,knee,ankle};
 };
 const leftLegParts=makeLeg(leftLeg,"left"),rightLegParts=makeLeg(rightLeg,"right");
 return {torso,arms,hands,legs:[leftLegParts,rightLegParts],material:armMaterial,
  pivots:{torso:torsoPivot,leftArm:armPivots.left,rightArm:armPivots.right,leftElbow:elbowPivots.left,rightElbow:elbowPivots.right,leftWrist:wristPivots.left,rightWrist:wristPivots.right,leftFingers:fingerGroups.left,rightFingers:fingerGroups.right,leftLeg,rightLeg,leftKnee:leftLegParts.knee,rightKnee:rightLegParts.knee,leftAnkle:leftLegParts.ankle,rightAnkle:rightLegParts.ankle}};
}
