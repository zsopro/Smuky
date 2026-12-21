import {createTubeMesh,createTaperedFlameLock} from "../core/index.js";
function addTaperedFlameLock(T,parent,points,material,radius=.14){return createTaperedFlameLock(T,parent,points,material,{radius});}
export function createFlameHair(T,head,hairMat,seed=0){
 // Layered swept locks frame the face and rise into a flame-shaped crest.
 const locks=[
  [[-.43,.28,.04],[-.67,.52,.02],[-.78,.82,-.01],[-.66,1.02,-.02]],
  [[-.34,.48,.12],[-.43,.83,.08],[-.3,1.13,.02],[-.08,1.25,0]],
  [[-.12,.53,.2],[.02,.91,.16],[.27,1.12,.08],[.48,1.02,.02]],
  [[.22,.48,.13],[.48,.72,.08],[.65,.91,0],[.69,.68,-.02]],
  [[.38,.22,.02],[.68,.38,-.02],[.78,.61,-.04],[.7,.78,-.03]],
  [[-.42,.08,-.02],[-.66,.18,-.08],[-.72,.42,-.08],[-.58,.59,-.04]]
 ];
 locks.forEach((pts,i)=>{
  const mesh=createTubeMesh(T,pts,.105+(i%2)*.025,hairMat,{segments:32,sides:10,name:"flame-hair-lock"});head.add(mesh);
 });
}

export function createParazsHair(T,head,red,orange){
 // Chunky, overlapping swept locks create the recognisable red-orange flame crest.
 const locks=[
  [[-.43,.22,.02],[-.72,.38,.04],[-.91,.67,-.01],[-.78,.91,-.02]],
  [[-.36,.4,.15],[-.56,.72,.14],[-.47,1.02,.08],[-.23,1.18,.02]],
  [[-.16,.48,.22],[-.22,.84,.19],[-.02,1.18,.1],[.22,1.28,.02]],
  [[.02,.5,.2],[.22,.83,.16],[.48,1.08,.06],[.63,1.01,.01]],
  [[.25,.42,.14],[.52,.62,.08],[.76,.86,.01],[.82,.64,-.02]],
  [[.42,.16,.03],[.7,.3,-.03],[.82,.53,-.04],[.7,.75,-.03]],
  [[-.45,.04,-.04],[-.72,.11,-.06],[-.84,.35,-.06],[-.68,.56,-.03]],
  [[-.26,.55,-.16],[-.45,.82,-.2],[-.38,1.04,-.18],[-.14,1.16,-.12]]
 ];
 locks.forEach((pts,i)=>addTaperedFlameLock(T,head,pts,i%3===0?orange:red,.17+(i%2)*.025));
}

