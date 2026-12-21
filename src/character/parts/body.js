import {createEllipsoid,createTubeMesh,createStandardMaterial} from "../core/index.js";
const puff=(T,parent,material,x,y,z,sx,sy,sz)=>createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);
const tube=(T,parent,points,radius,material,name)=>{const mesh=createTubeMesh(T,points,radius,material,{segments:32,sides:10,name});parent.add(mesh);return mesh;};

/**
 * Compose a pivoted body. Each limb group is positioned at its shoulder so
 * its rotation is local and stable; returned mesh references remain public.
 */
export function createCharacterBody(T,parent,{skin,accent,proportions={}}){
 const bodyScale=proportions.body??1,armScale=proportions.arms??1,legScale=proportions.legs??1;
 const torsoPivot=new T.Group();torsoPivot.name="rig-torso";torsoPivot.position.set(0,-.55,0);parent.add(torsoPivot);
 const torso=puff(T,torsoPivot,createStandardMaterial(T,accent),0,0,.015,.39*bodyScale,.43*bodyScale,.29*bodyScale);
 torso.name="upper-torso";
 const armMaterial=createStandardMaterial(T,skin,.62);
 const leftPivot=new T.Group();leftPivot.name="rig-arm-left";leftPivot.position.set(-.29,-.43,.25);parent.add(leftPivot);
 const rightPivot=new T.Group();rightPivot.name="rig-arm-right";rightPivot.position.set(.29,-.43,.25);parent.add(rightPivot);
 const left=tube(T,leftPivot,[[0,0,0],[-.13,-.14,.13],[.11,-.29,.18],[.41,-.21,.2]],.115*armScale,armMaterial,"crossed-arm-left");
 const right=tube(T,rightPivot,[[0,0,0],[.14,-.13,.14],[-.1,-.29,.22],[-.39,-.21,.23]],.115*armScale,armMaterial,"crossed-arm-right");
 const leftHand=puff(T,leftPivot,armMaterial,.19,-.21,.22,.12*armScale,.105*armScale,.1*armScale);
 const rightHand=puff(T,rightPivot,armMaterial,-.19,-.21,.23,.12*armScale,.105*armScale,.1*armScale);
 leftHand.name="hand-left";rightHand.name="hand-right";
 const leftLeg=new T.Group();leftLeg.name="rig-leg-left";leftLeg.position.set(-.19,-.92,.02);parent.add(leftLeg);
 const rightLeg=new T.Group();rightLeg.name="rig-leg-right";rightLeg.position.set(.19,-.92,.02);parent.add(rightLeg);
 const makeLeg=(pivot,label)=>{
  const knee=new T.Group();knee.name="rig-knee-"+label;knee.position.set(0,-.19,0);pivot.add(knee);
  const thigh=tube(T,pivot,[[0,0,0],[0,-.12,.015],[0,-.22,.025]],.105*legScale,armMaterial,"leg-upper-"+label);
  const shin=tube(T,knee,[[0,0,0],[0,-.12,.015],[0,-.24,.04]],.085*legScale,armMaterial,"leg-lower-"+label);
  const foot=puff(T,knee,armMaterial,0,-.28,.13,.115*legScale,.07*legScale,.17*legScale);foot.name="foot-"+label;
  return {thigh,shin,foot,knee};
 };
 const leftLegParts=makeLeg(leftLeg,"left"),rightLegParts=makeLeg(rightLeg,"right");
 return {torso,arms:[left,right],hands:[leftHand,rightHand],legs:[leftLegParts,rightLegParts],material:armMaterial,
  pivots:{torso:torsoPivot,leftArm:leftPivot,rightArm:rightPivot,leftLeg,rightLeg,leftKnee:leftLegParts.knee,rightKnee:rightLegParts.knee}};
}
