import test from "node:test";
import assert from "node:assert/strict";
import { createSmokeBody } from "../src/character/smoke-body.js";

function mockThree(){
  class Group{constructor(){this.children=[];this.userData={};}add(child){this.children.push(child);}}
  class Mesh{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position={set:(x,y,z)=>{this.position.value=[x,y,z];}};this.scale={set:(x,y,z)=>{this.scale.value=[x,y,z];}};this.rotation={x:0,y:0,z:0};this.userData={};}}
  class Geometry{constructor(...args){this.args=args;}}
  class Material{constructor(options){this.options=options;}}
  class Vector3{constructor(x,y,z){Object.assign(this,{x,y,z});}}
  class Curve{constructor(points){this.points=points;}}
  return {Group,Mesh,MeshStandardMaterial:Material,CapsuleGeometry:Geometry,SphereGeometry:Geometry,TubeGeometry:Geometry,CatmullRomCurve3:Curve,Vector3};
}

test("smoke body has a compact torso, hands, vapor and no conventional legs",()=>{
  const body=createSmokeBody(mockThree());
  assert.equal(body.userData.style,"smuky-smoke-spirit");
  assert.equal(body.userData.hasConventionalLegs,false);
  assert.ok(body.children.some(part=>part.name==="smuky-torso"));
  assert.ok(body.children.some(part=>part.name==="smuky-hand-left"));
  assert.ok(body.children.some(part=>part.name==="smuky-hand-right"));
  assert.equal(body.userData.vaporParts.length,4);
  assert.equal(body.userData.wisps.length,3);
  assert.ok(body.children.every(part=>part.geometry&&part.material));
});

test("smoke animation update remains finite and deterministic for a timestamp",()=>{
  const body=createSmokeBody(mockThree());
  body.userData.update(2.5);
  const first=body.userData.vaporParts.map(part=>[...part.position.value,part.scale.value[1]]);
  body.userData.update(2.5);
  const second=body.userData.vaporParts.map(part=>[...part.position.value,part.scale.value[1]]);
  assert.deepEqual(first,second);
  assert.ok(first.flat().every(Number.isFinite));
  assert.doesNotThrow(()=>body.userData.update(NaN));
});
