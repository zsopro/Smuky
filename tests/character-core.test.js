import test from "node:test";
import assert from "node:assert/strict";
import {SMUKI_CAST} from "../src/character/smuki-cast.js";
import {createEllipsoid,createTubeMesh,createTaperedFlameLock,createStandardMaterial,validateCharacterProfile,normalizeCharacterProfile} from "../src/character/core/index.js";

class Vector3{
 constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;}
 clone(){return new Vector3(this.x,this.y,this.z);}
 addScaledVector(v,s){this.x+=v.x*s;this.y+=v.y*s;this.z+=v.z*s;return this;}
}
class Geometry{
 constructor(){this.attributes={};}
 setAttribute(k,v){this.attributes[k]=v;}
 setIndex(v){this.index=v;}
 computeVertexNormals(){this.normalsComputed=true;}
}
class Group{constructor(){this.children=[];}add(o){this.children.push(o);}}
class Mesh{constructor(geometry,material){this.geometry=geometry;this.material=material;this.position={set:(...v)=>this.position.value=v};this.scale={set:(...v)=>this.scale.value=v};}}
class Curve{
 constructor(points){this.points=points;}
 getPointAt(t){const a=this.points[0],b=this.points[this.points.length-1];return new Vector3(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t,a.z+(b.z-a.z)*t);}
 computeFrenetFrames(n){return {normals:Array.from({length:n+1},()=>new Vector3(1,0,0)),binormals:Array.from({length:n+1},()=>new Vector3(0,0,1))};}
}
const THREE={MeshStandardMaterial:class{constructor(options){this.options=options;}},SphereGeometry:Geometry,TubeGeometry:Geometry,BufferGeometry:Geometry,Float32BufferAttribute:class{constructor(array,itemSize){this.array=array;this.itemSize=itemSize;}},Mesh,Group,Vector3,CatmullRomCurve3:Curve};

test("all built-in Smuky cast entries satisfy the reusable profile contract",()=>{
 for(const profile of SMUKI_CAST){const result=validateCharacterProfile(profile);assert.equal(result.valid,true,profile.id+":"+result.errors.join(","));assert.equal(normalizeCharacterProfile(profile).id,profile.id);}
});
test("profile validator rejects missing identity and invalid palette values",()=>{
 const result=validateCharacterProfile({id:"",name:"X",body:"round",smokeStyle:"curl",skin:0,accent:0,hair:0,smoke:0,palette:{skin:"red"}});
 assert.equal(result.valid,false);assert.ok(result.errors.includes("id:required"));assert.ok(result.errors.includes("palette.skin:invalid-hex"));
 assert.throws(()=>normalizeCharacterProfile({}),/Invalid character profile/);
});
test("shared material factory validates and preserves material options",()=>{
 const material=createStandardMaterial(THREE,0xff8844,.35,{emissive:0x331100});
 assert.equal(material.options.color,0xff8844);assert.equal(material.options.roughness,.35);assert.equal(material.options.emissive,0x331100);
 assert.throws(()=>createStandardMaterial(THREE,-1),/24-bit integer hex/);
 assert.throws(()=>createStandardMaterial(THREE,0xffffff,1.5),/Roughness/);
});
test("shared ellipsoid primitive creates a named shadow-casting mesh",()=>{
 const parent=new Group(),material={};const mesh=createEllipsoid(THREE,parent,material,[1,2,3],[.4,.5,.6],"test-head");
 assert.equal(parent.children[0],mesh);assert.equal(mesh.name,"test-head");assert.equal(mesh.castShadow,true);assert.equal(mesh.receiveShadow,true);assert.deepEqual(mesh.position.value,[1,2,3]);
});
test("shared tube and tapered flame primitives create finite indexed geometry",()=>{
 const points=[[0,0,0],[.5,1,0],[1,0,0]],material={},parent=new Group();
 const tube=createTubeMesh(THREE,points,.1,material,{segments:8,sides:6,name:"arm"});
 assert.equal(tube.name,"arm");assert.ok(tube.geometry instanceof Geometry);
 const lock=createTaperedFlameLock(THREE,parent,points,material,{radius:.2,segments:12,sides:8,name:"hair-lock"});
 assert.equal(parent.children[0],lock);assert.equal(lock.name,"hair-lock");assert.ok(lock.geometry.attributes.position.array.every(Number.isFinite));assert.ok(lock.geometry.index.length>0);assert.equal(lock.geometry.normalsComputed,true);
});
test("shared geometry primitives reject malformed input early",()=>{
 assert.throws(()=>createTubeMesh(THREE,[[0,0,0]],.1,{}),/at least two/);
 assert.throws(()=>createTaperedFlameLock(THREE, new Group(), [[0,0,0],[1,1,1]], {}, {radius:0}),/positive/);
});
