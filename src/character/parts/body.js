import {createEllipsoid,createTubeMesh,createStandardMaterial} from "../core/index.js";
const puff=(T,parent,material,x,y,z,sx,sy,sz)=>createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);
const tube=(T,parent,points,radius,material,name)=>{const mesh=createTubeMesh(T,points,radius,material,{segments:32,sides:10,name});parent.add(mesh);return mesh;};

/**
 * Compose the small upper body and crossed arms independently from the head.
 * The parent character group owns all returned meshes.
 */
export function createCharacterBody(T,parent,{skin,accent,proportions={}}){
 const bodyScale=proportions.body??1,armScale=proportions.arms??1;
 const torso=puff(T,parent,createStandardMaterial(T,accent),0,-.55,.015,.39*bodyScale,.43*bodyScale,.29*bodyScale);
 torso.name="upper-torso";
 const armMaterial=createStandardMaterial(T,skin,.62);
 const left=tube(T,parent,[[-.29,-.43,.25],[-.42,-.57,.38],[-.18,-.72,.43],[.12,-.64,.45]],.115*armScale,armMaterial,"crossed-arm-left");
 const right=tube(T,parent,[[.29,-.43,.25],[.43,-.56,.39],[.19,-.72,.47],[-.1,-.64,.48]],.115*armScale,armMaterial,"crossed-arm-right");
 const leftHand=puff(T,parent,armMaterial,-.1,-.64,.47,.12*armScale,.105*armScale,.1*armScale);
 const rightHand=puff(T,parent,armMaterial,.1,-.64,.47,.12*armScale,.105*armScale,.1*armScale);
 leftHand.name="hand-left";rightHand.name="hand-right";
 return {torso,arms:[left,right],hands:[leftHand,rightHand],material:armMaterial};
}
