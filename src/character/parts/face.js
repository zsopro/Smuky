import {createEllipsoid,createTubeMesh,createStandardMaterial} from "../core/index.js";
const mat=(T,color,roughness=.8,options={})=>createStandardMaterial(T,color,roughness,options);
function puff(T,parent,material,x,y,z,sx,sy,sz){return createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);}
function tube(T,points,radius,material){return createTubeMesh(T,points,radius,material,{segments:24,sides:8});}
/** Build the complete geometric face and its switchable expression parts. */
export function createSmukyFace(T,head,m){
 const eyes=[],brows=[];
 for(const side of [-1,1]){
  const eye=new T.Group();eye.position.set(side*.235,.07,.49);head.add(eye);
  puff(T,eye,m.white,0,0,0,.145,.19,.075);puff(T,eye,m.iris,.018,-.015,.062,.085,.115,.04);puff(T,eye,m.pupil,.025,-.015,.095,.046,.075,.022);puff(T,eye,m.shine,-.012,.055,.116,.027,.035,.015);eyes.push(eye);
  const brow=puff(T,head,m.hair,side*.235,.34,.47,.13,.035,.035);brows.push({brow,side});
  puff(T,head,m.cheek,side*.43,-.12,.405,.105,.055,.025);
 }
 puff(T,head,m.nose,0,-.09,.535,.075,.055,.045);
 const mouth=new T.Group();mouth.position.set(0,-.24,.535);head.add(mouth);
 const smile=tube(T,[[-.14,.015,0],[-.07,-.055,.012],[0,-.075,.018],[.07,-.055,.012],[.14,.015,0]],.018,m.mouth);mouth.add(smile);
 const sadMouth=tube(T,[[-.13,-.035,0],[-.065,.015,.012],[0,.03,.018],[.065,.015,.012],[.13,-.035,0]],.017,m.mouth);mouth.add(sadMouth);sadMouth.visible=false;
 const angryMouth=tube(T,[[-.13,.025,0],[-.06,-.005,.012],[.06,-.005,.012],[.13,.025,0]],.022,m.mouth);mouth.add(angryMouth);angryMouth.visible=false;
 const frown=tube(T,[[-.14,-.045,0],[-.07,.015,.012],[0,.035,.018],[.07,.015,.012],[.14,-.045,0]],.018,m.mouth);mouth.add(frown);frown.visible=false;
 const open=puff(T,mouth,mat(T,0x633e52),0,-.005,.02,.075,.012,.02);open.visible=false;
 const tongue=puff(T,mouth,m.tongue,0,-.045,.035,.038,.018,.01);tongue.visible=false;

 return {eyes,brows,mouth,smile,sadMouth,angryMouth,frown,open,tongue};
}
