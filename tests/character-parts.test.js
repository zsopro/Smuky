import test from "node:test";
import assert from "node:assert/strict";
import {createSmukyFace,createFlameHair,createParazsHair,createFlameMantle,createCharacterBody,createCharacterAccessory} from "../src/character/parts/index.js";
import {createCharacterBase} from "../src/character/character-composer.js";
import {createCharacterRig} from "../src/character/animation/character-rig.js";

class Vector3{
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
 clone(){return new Vector3(this.x,this.y,this.z);}
 addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this;}
}
class Curve{
 constructor(points){this.points=points;}
 getPointAt(t){const a=this.points[0],b=this.points[this.points.length-1];return new Vector3(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);}
 computeFrenetFrames(n){return {normals:Array.from({length:n+1},()=>new Vector3(1,0,0)),binormals:Array.from({length:n+1},()=>new Vector3(0,0,1))};}
}
class Attribute{
 constructor(array,itemSize){this.array=array;this.itemSize=itemSize;this.needsUpdate=false;}
 setXYZ(i,x,y,z){this.array[i*3]=x;this.array[i*3+1]=y;this.array[i*3+2]=z;}
}
class Geometry{
 constructor(){this.attributes={};this.userData={};}
 setAttribute(k,v){this.attributes[k]=v;}
 setIndex(v){this.index=v;}
 computeVertexNormals(){this.normalsComputed=true;}
}
class Group{constructor(){this.children=[];this.userData={};this.position={set:(...v)=>this.position.value=v};this.scale={set:(...v)=>this.scale.value=v,setScalar:(v)=>this.scale.value=[v,v,v]};this.rotation={x:0,y:0,z:0,set:(...v)=>this.rotation.value=v};}add(o){this.children.push(o);}}
class Mesh{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position={x:0,y:0,z:0,set:(x,y,z)=>{this.position.x=x;this.position.y=y;this.position.z=z;this.position.value=[x,y,z];}};this.scale={x:1,y:1,z:1,set:(x,y,z)=>{this.scale.x=x;this.scale.y=y;this.scale.z=z;this.scale.value=[x,y,z];}};}}
class Color{
 constructor(value){this.set(value);}
 set(value){if(value instanceof Color){this.r=value.r;this.g=value.g;this.b=value.b;}else{this.r=((value>>16)&255)/255;this.g=((value>>8)&255)/255;this.b=(value&255)/255;}return this;}
 clone(){const c=new Color(0);c.r=this.r;c.g=this.g;c.b=this.b;return c;}
 lerp(other,t){this.r+=(other.r-this.r)*t;this.g+=(other.g-this.g)*t;this.b+=(other.b-this.b)*t;return this;}
}
const THREE={Vector3,CatmullRomCurve3:Curve,Group,Mesh,MeshStandardMaterial:class{constructor(options){this.options=options;}},SphereGeometry:Geometry,TubeGeometry:Geometry,BufferGeometry:Geometry,Float32BufferAttribute:Attribute,Color,DoubleSide:2};
const mats={skin:{},hair:{},white:{},iris:{},pupil:{},shine:{},cheek:{},nose:{},mouth:{},tongue:{}};

test("shared face module returns independent eyes, brows and switchable expressions",()=>{
 const head=new Group(),face=createSmukyFace(THREE,head,mats);
 assert.equal(face.eyes.length,2);assert.equal(face.brows.length,2);
 for(const key of ["smile","sadMouth","angryMouth","frown","open","tongue"])assert.ok(face[key]);
 assert.ok(head.children.length>=8);
});
test("face builder adds independent upper and lower eyelid geometry for both eyes",()=>{
 const head=new Group(),face=createSmukyFace(THREE,head,mats);
 assert.equal(face.eyelids.length,2);
 for(const lids of face.eyelids){assert.equal(lids.upper.name,"eyelid-upper");assert.equal(lids.lower.name,"eyelid-lower");assert.ok(lids.upper.position.y>lids.lower.position.y);}
});

test("shared hairstyle modules create separate named 3D locks",()=>{
 const standard=new Group(),parazs=new Group();
 createFlameHair(THREE,standard,mats.hair,1);createParazsHair(THREE,parazs,mats.hair,mats.nose);
 assert.equal(standard.children.length,6);assert.equal(parazs.children.length,8);
 assert.ok(standard.children.every(mesh=>mesh.name==="flame-hair-lock"));
 assert.ok(parazs.children.every(mesh=>mesh.name==="tapered-flame-lock"));
 assert.ok(parazs.children.every(mesh=>mesh.geometry.attributes.position.array.every(Number.isFinite)));
});
test("shared flame-tail module creates a volumetric mesh and updates finite vertices",()=>{
 const result=createFlameMantle(THREE,0xff4b12,2.4);
 assert.equal(result.mesh.name,"smuki-broad-3d-flame-tail");
 const before=Array.from(result.mesh.geometry.attributes.position.array);
 result.update(1.7);
 const after=result.mesh.geometry.attributes.position.array;
 assert.ok(after.every(Number.isFinite));
 assert.ok(after.some((value,index)=>Math.abs(value-before[index])>1e-8));
 assert.equal(result.mesh.geometry.normalsComputed,true);
});

test("reusable body builder creates separately named torso arms and hands",()=>{
 const root=new Group();
 const parts=createCharacterBody(THREE,root,{skin:0xffc77f,accent:0xd83c22,proportions:{body:1.1,arms:.9}});
 assert.equal(parts.torso.name,"upper-torso");
 assert.deepEqual(parts.arms.map(x=>x.name),["crossed-arm-left","crossed-arm-right"]);
 assert.deepEqual(parts.hands.map(x=>x.name),["hand-left","hand-right"]);
 assert.equal(root.children.length,5);
 assert.equal(parts.legs.length,2);
 assert.equal(parts.pivots.leftLeg.name,"rig-leg-left");
 assert.equal(parts.pivots.rightLeg.name,"rig-leg-right");
 assert.equal(parts.pivots.leftKnee.name,"rig-knee-left");
 assert.equal(parts.pivots.leftArm.name,"rig-arm-left");
 assert.equal(parts.pivots.leftElbow.name,"rig-elbow-left");
 assert.equal(parts.pivots.rightWrist.name,"rig-wrist-right");
 assert.equal(parts.pivots.leftFingers.name,"rig-fingers-left");
 assert.equal(parts.pivots.leftAnkle.name,"rig-ankle-left");
 assert.equal(parts.pivots.rightArm.name,"rig-arm-right");
 assert.equal(parts.pivots.torso.name,"rig-torso");
 assert.ok(parts.arms.every(x=>x.geometry instanceof Geometry));
});
test("accessory builder adds profile-selected flower without Smuky cast dependency",()=>{
 const head=new Group(),root=new Group(),materials={accent:{},gold:{}};
 const items=createCharacterAccessory(THREE,head,root,"flower",materials);
 assert.equal(items.length,6);
 assert.equal(head.children.length,6);
});

test("project-neutral character composer returns named reusable parts from a profile",()=>{
 const profile={id:"test-fire",name:"Test Fire",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12,hairstyle:"parazs",accessory:"none",proportions:{head:1.05,body:1.1,arms:.95}};
 const result=createCharacterBase(THREE,profile);
 assert.equal(result.root.name,"character-test-fire");
 assert.equal(result.parts.body.torso.name,"upper-torso");
 assert.equal(result.parts.face.eyes.length,2);
 assert.equal(result.parts.faceBase.name,"face-base");
 assert.ok(result.parts.faceBase.geometry.attributes.position.array.length>0);
 assert.equal(result.parts.faceBase.geometry.userData.faceParameters.faceWidth,.8);
 assert.equal(result.parts.face.eyelids.length,2);
 assert.equal(result.parts.face.eyelids[0].upper.name,"eyelid-upper");
 assert.ok(result.parts.hair.length>=8);
 assert.equal(result.root.userData.profile.id,"test-fire");
 assert.equal(result.root.userData.parts,result.parts);
});

test("character rig exposes stable pivots and deterministic action controls",()=>{
 const root=new Group();
 const body=createCharacterBody(THREE,root,{skin:0xffbd83,accent:0xc92518});
 const head=new Group(),rig=createCharacterRig({head,body});
 assert.deepEqual(rig.actions,["idle","wave","cheer","look","turn"]);
 rig.setAction("wave",10);rig.update(10.5);
 assert.equal(rig.getState().elapsed,.5);
 assert.ok(body.pivots.rightArm.rotation.z<-.8);
 assert.ok(body.pivots.leftLeg.rotation.x!==0);
 assert.ok(body.pivots.rightElbow.rotation.z!==0);
 assert.ok(body.pivots.rightWrist.rotation.x!==0);
 rig.setAction("look",20);rig.update(20.5);
 assert.ok(Math.abs(head.rotation.y)>0);
 rig.setAction("idle",30);rig.update(30.5);
 assert.equal(body.pivots.rightArm.rotation.z,0);
 assert.throws(()=>rig.setAction("dance",0),/Unknown character action/);
});

test("composed character exposes reusable rig controller and pivot groups",()=>{
 const profile={id:"rig-test",name:"Rig Test",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12,hairstyle:"parazs",accessory:"none"};
 const result=createCharacterBase(THREE,profile);
 assert.deepEqual(result.parts.rig.actions,["idle","wave","cheer","look","turn"]);
 assert.equal(result.parts.body.pivots.leftArm.name,"rig-arm-left");
 assert.equal(result.parts.body.pivots.leftLeg.name,"rig-leg-left");
 assert.equal(result.parts.body.pivots.rightKnee.name,"rig-knee-right");
 assert.equal(result.parts.body.pivots.leftElbow.name,"rig-elbow-left");
 assert.equal(result.parts.body.pivots.rightAnkle.name,"rig-ankle-right");
 result.parts.rig.setAction("cheer",0);result.parts.rig.update(.3);
 assert.notEqual(result.parts.body.pivots.leftArm.rotation.z,0);
});

import {createAnimationStateMachine} from "../src/character/animation/animation-state-machine.js";
test("animation state machine validates actions and advances on host-supplied time",()=>{
 const body=createCharacterBody(THREE,new Group(),{skin:0xffbd83,accent:0xc92518}),rig=createCharacterRig({head:new Group(),body}),machine=createAnimationStateMachine(rig);
 assert.equal(machine.getState().current,"idle");machine.play("wave",{now:4,duration:2,loop:false});
 assert.equal(machine.getState().status,"transitioning");assert.equal(machine.update(5).progress,.5);
 assert.equal(machine.getState().current,"wave");assert.equal(machine.update(6).status,"completed");
 assert.equal(rig.getState().action,"wave");assert.throws(()=>machine.play("dance",{now:7}),/Unknown character action/);
 assert.throws(()=>machine.play("idle",{now:7,duration:-1}),/duration/);
});
test("animation state machine supports looping and explicit stop without owning a timer",()=>{
 const body=createCharacterBody(THREE,new Group(),{skin:0xffbd83,accent:0xc92518}),rig=createCharacterRig({head:new Group(),body}),machine=createAnimationStateMachine(rig);
 machine.play("cheer",{now:10,duration:4,loop:true,easing:"linear"});assert.equal(machine.update(12).progress,.5);
 assert.equal(machine.update(14).progress,0);const stopped=machine.stop(15);
 assert.equal(stopped.current,"idle");assert.equal(stopped.status,"stopped");assert.equal(rig.getState().action,"idle");
});

test("rig transitionTo blends from the current pose to the next action over host time",()=>{
 const body=createCharacterBody(THREE,new Group(),{skin:0xffbd83,accent:0xc92518}),head=new Group(),rig=createCharacterRig({head,body});
 rig.setAction("wave",0);rig.update(.3);const start=body.pivots.rightArm.rotation.z;
 rig.transitionTo("cheer",.3,1);rig.update(.8);const middle=body.pivots.rightArm.rotation.z;
 assert.notEqual(middle,start);assert.equal(rig.getState().transitioning,true);
 rig.update(1.3);assert.equal(rig.getState().transitioning,false);
 assert.ok(Math.abs(body.pivots.leftArm.rotation.z)>.5);
});


test("composed character exposes coordinated behavior for body and facial animation",()=>{
 const profile={id:"behavior-test",name:"Behavior Test",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12,hairstyle:"parazs",accessory:"none"};
 const result=createCharacterBase(THREE,profile),behavior=result.parts.behavior;
 assert.ok(behavior);
 assert.deepEqual(behavior.actions,["idle","wave","cheer","look","turn"]);
 behavior.setMood("happy");behavior.play("wave",{now:0,duration:.3});
 const state=behavior.update(.2);
 assert.equal(state.mood,"happy");
 assert.equal(result.parts.face.smile.visible,true);
 assert.ok(result.parts.body.pivots.rightArm.rotation.z<0,"wave transition should rotate the right arm upward");
 behavior.setMood("neutral");behavior.update(.4);
 assert.equal(result.parts.face.smile.visible,false);
});


test("measured face parameters change the composed 3D face geometry",()=>{
 const profile={id:"measured-face",name:"Measured Face",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12,hairstyle:"parazs",accessory:"none",faceParameters:{faceWidth:1.02,eyeSpacing:.55,eyeWidth:.32,noseWidth:.35,noseProjection:.14,mouthWidth:.58,mouthLevel:.82}};
 const result=createCharacterBase(THREE,profile);
 assert.ok(result.parts.face.eyes[0].position.value[0]<-.25);
 assert.equal(result.parts.faceBase.geometry.userData.faceParameters.faceWidth,1.02);
 assert.ok(result.parts.face.mouth.scale.x>1.4);
 assert.ok(result.parts.face.eyes[0].children[0].scale.value[0]>.145);
});

test("photo landmark coordinates place eyes and mouth on the composed 3D face",()=>{
 const profile={id:"landmark-face",name:"Landmark Face",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12,hairstyle:"parazs",accessory:"none",
  faceParameters:{faceWidth:.8,faceHeight:.68,featurePoints:{
   leftEyeOuter:{x:-.32,y:.3},leftEyeInner:{x:-.12,y:.3},
   rightEyeInner:{x:.12,y:.3},rightEyeOuter:{x:.32,y:.3},
   leftBrow:{x:-.22,y:.2},rightBrow:{x:.22,y:.2},
   noseTip:{x:.02,y:.52},mouthLeft:{x:-.18,y:.68},mouthRight:{x:.22,y:.68},mouthCenter:{x:.02,y:.68}
  }}};
 const result=createCharacterBase(THREE,profile);
 assert.ok(Math.abs(result.parts.face.eyes[0].position.value[0]-(-.12672))<1e-9);
 assert.ok(Math.abs(result.parts.face.eyes[0].position.value[1]-.1428)<1e-9);
 assert.ok(Math.abs(result.parts.face.mouth.position.value[0]-.01152)<1e-9);
 assert.ok(Math.abs(result.parts.face.mouth.position.value[1]-(-.12852))<1e-9);
});
