import {createEllipsoid} from "../core/index.js";
const puff=(T,parent,material,x,y,z,sx,sy,sz)=>createEllipsoid(T,parent,material,[x,y,z],[sx,sy,sz]);

/** Add one profile-driven accessory without coupling the builder to the Smuky cast. */
export function createCharacterAccessory(T,head,root,type,materials={}){
 const {accent,hair,gold}=materials,created=[];
 if(type==="none"||!type)return created;
 if(type==="flower"){
  for(let i=0;i<5;i++){const a=i*Math.PI*2/5;created.push(puff(T,head,accent,Math.cos(a)*.14,.86+Math.sin(a)*.12,.25,.1,.12,.07));}
  created.push(puff(T,head,gold,0,.86,.34,.08,.08,.06));
 }else if(type==="goggles"){
  for(const x of [-.22,.22]){const a=new T.Mesh(new T.TorusGeometry(.13,.03,8,24),hair);a.position.set(x,.62,.48);head.add(a);created.push(a);}
 }else if(type==="wizard"){
  const hat=new T.Mesh(new T.ConeGeometry(.28,.5,24),hair);hat.position.set(0,.98,0);head.add(hat);created.push(hat);
  const brim=new T.Mesh(new T.CylinderGeometry(.31,.31,.045,24),accent);brim.position.y=.74;head.add(brim);created.push(brim);
 }else if(type==="stars"||type==="star"){
  const parent=type==="star"?root:head;
  const count=type==="star"?1:7;
  for(let i=0;i<count;i++){const a=i*2.399,o=new T.Mesh(new T.IcosahedronGeometry(type==="star"?.15:.05,0),accent);o.position.set(type==="star"?0:Math.cos(a)*.45,type==="star"?-.56:.2+Math.sin(a)*.45,type==="star"?.34:.4);if(type==="star")o.scale.setScalar(.42);parent.add(o);created.push(o);}
 }
 return created;
}
