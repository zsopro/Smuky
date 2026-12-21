import {normalizeCharacterProfile,createStandardMaterial,createEllipsoid} from "./core/index.js";
import {createSmukyFace} from "./parts/face.js";
import {createFaceGeometry} from "./face-mesh.js";
import {createFlameHair,createParazsHair} from "./parts/hair.js";
import {createCharacterBody} from "./parts/body.js";
import {createCharacterAccessory} from "./parts/accessories.js";
import {createCharacterRig} from "./animation/character-rig.js";
import {createFaceController} from "./animation/face-controller.js";
import {createCharacterBehaviorController} from "./animation/character-behavior-controller.js";

const HEAD_SHAPES=Object.freeze({
 round:[.68,.68,.54],drop:[.62,.78,.54],pear:[.72,.62,.57],cloud:[.7,.61,.54],orb:[.65,.65,.58]
});
const puff=(T,parent,material,x,y,z,sx,sy,sz)=>createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);

/**
 * Project-neutral procedural character composer.
 * The caller injects Three.js and a serializable profile; no game, DOM, viewer,
 * asset URL, or Smuky runtime dependency is required.
 */
export function createCharacterBase(THREE,input,{materials:overrides={}}={}){
 const profile=normalizeCharacterProfile(input);
 const root=new THREE.Group(),head=new THREE.Group();
 root.name="character-"+profile.id;head.name="character-head";root.add(head);
 const palette={
  skin:profile.skin,accent:profile.accent,hair:profile.hair,
  iris:profile.irisColor??0x6a351c,mouth:0x754b51,
  ...overrides
 };
 const mat={
  skin:createStandardMaterial(THREE,palette.skin),
  accent:createStandardMaterial(THREE,palette.accent),
  hair:createStandardMaterial(THREE,palette.hair),
  white:createStandardMaterial(THREE,0xfffbf4),
  iris:createStandardMaterial(THREE,palette.iris),
  pupil:createStandardMaterial(THREE,0x263344),
  shine:createStandardMaterial(THREE,0xffffff),
  cheek:createStandardMaterial(THREE,0xf58fa1,.9,{transparent:true,opacity:.38}),
  nose:createStandardMaterial(THREE,0xe99b83),
  mouth:createStandardMaterial(THREE,palette.mouth),
  tongue:createStandardMaterial(THREE,0xef8298),
  gold:createStandardMaterial(THREE,0xffe6a0)
 };
 const faceParameters={faceWidth:.8,faceHeight:.68,chinLength:.25,...(profile.faceParameters??{})};
 const faceBase=new THREE.Mesh(createFaceGeometry(THREE,faceParameters),mat.skin);
 faceBase.name="face-base";head.add(faceBase);
 if(profile.body==="cloud"){
  for(const [x,y,sx,sy] of [[-.43,-.12,.35,.37],[.43,-.1,.35,.36],[-.25,.35,.35,.32],[.25,.34,.35,.32]])puff(THREE,head,mat.skin,x,y,0,sx,sy,.4);
 }
 if(profile.proportions?.head)head.scale.setScalar(profile.proportions.head);
 if(profile.hairstyle==="parazs")createParazsHair(THREE,head,mat.hair,mat.accent);
 else createFlameHair(THREE,head,mat.hair,profile.seed??0);
 const body=createCharacterBody(THREE,root,{skin:profile.skin,accent:profile.accent,proportions:profile.proportions});
 const face=createSmukyFace(THREE,head,mat,faceParameters);
 face.base=faceBase;
 const accessories=createCharacterAccessory(THREE,head,root,profile.accessory??"none",{accent:mat.accent,hair:mat.hair,gold:mat.gold});
 const rig=createCharacterRig({head,body});
 const faceController=createFaceController(face);
 const behavior=createCharacterBehaviorController({rig,faceController});
 const parts={head,body,face,faceBase,faceController,behavior,hair:head.children.filter(part=>String(part.name).includes("flame")),accessories,rig};
 root.userData.profile=profile;
 root.userData.parts=parts;
 return {root,head,materials:mat,parts,profile};
}
