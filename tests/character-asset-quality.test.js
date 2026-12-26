import test from "node:test";
import assert from "node:assert/strict";
import {inspectCharacterAsset} from "../src/character/core/asset-quality.js";

function makeMesh(name,positions){
 const array=new Float32Array(positions);
 return {name,material:{},geometry:{attributes:{position:{array,itemSize:3,count:array.length/3}},index:{array:new Uint16Array([0,1,2])}},children:[]};
}
function character(){
 return {name:"master-smuky",children:[
  makeMesh("face",[0,0,0,.5,0,0,0,.6,0]),
  makeMesh("hair",[-.4,.4,0,.4,.4,0,0,.8,0]),
  makeMesh("flame-lower-body",[-.5,-1,0,.5,-1,0,0,-1.5,0])
 ]};
}
test("character asset quality gate reports bounds, mesh names and triangle totals",()=>{
 const report=inspectCharacterAsset(character(),{minMeshes:3,minTriangles:3,requiredPartNames:["face","hair","flame-lower-body"]});
 assert.equal(report.valid,true);
 assert.equal(report.meshCount,3);
 assert.equal(report.triangleCount,3);
 assert.deepEqual(report.missingRequiredParts,[]);
 assert.ok(report.bounds.size[1]>2);
});
test("character asset quality gate rejects missing required parts and out-of-scale assets",()=>{
 const report=inspectCharacterAsset(character(),{minMeshes:3,minTriangles:3,maxDimension:1,requiredPartNames:["face","hair","tail"]});
 assert.equal(report.valid,false);
 assert.ok(report.errors.includes("asset:dimension-exceeds-limit"));
 assert.ok(report.errors.includes("asset:required-part-missing:tail"));
});
test("character asset quality gate rejects an empty or geometry-free asset",()=>{
 const report=inspectCharacterAsset({children:[]});
 assert.equal(report.valid,false);
 assert.ok(report.errors.includes("geometry:no-meshes"));
});
