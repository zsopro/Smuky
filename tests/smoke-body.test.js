import test from "node:test";
import assert from "node:assert/strict";
import { createSmokeBody } from "../src/character/smoke-body.js";

class Geometry { constructor(...args){this.args=args;} }
class Group {
  constructor(){this.children=[];this.userData={};}
  add(child){this.children.push(child);}
}
class Mesh {
  constructor(geometry,material){this.geometry=geometry;this.material=material;this.name="";this.userData={};this.position={x:0,y:0,z:0,set(x,y,z){this.x=x;this.y=y;this.z=z;}};this.scale={x:1,y:1,z:1,set(x,y,z){this.x=x;this.y=y;this.z=z;},};this.rotation={x:0,y:0,z:0};}
}
class Material { constructor(options){this.options=options;} }
const THREE={Group,Mesh,MeshStandardMaterial:Material,CapsuleGeometry:Geometry,SphereGeometry:Geometry,CatmullRomCurve3:class{},Vector3:class{},TubeGeometry:Geometry};

test("smoke body exposes reusable movement state and animates vapor and arms",()=>{
 const body=createSmokeBody(THREE);
 assert.equal(body.userData.hasConventionalLegs,false);
 assert.equal(typeof body.userData.setMotionState,"function");
 assert.ok(body.userData.arms.length===2);
 const puff=body.userData.vaporParts[0],before=puff.position.x,arm=body.userData.arms[0],armBefore=arm.rotation.z;
 body.userData.setMotionState({speed:1,running:true,airborne:false});
 body.userData.update(1.25);
 assert.notEqual(puff.position.x,before);
 assert.notEqual(arm.rotation.z,armBefore);
});
test("smoke body clamps invalid and excessive movement state safely",()=>{
 const body=createSmokeBody(THREE);
 body.userData.setMotionState({speed:99,running:false,airborne:true});
 body.userData.update(2);
 assert.ok(body.userData.vaporParts.every(part=>Number.isFinite(part.scale.y)));
});
