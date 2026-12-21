import test from "node:test";
import assert from "node:assert/strict";
import {inspectCharacterGeometry} from "../src/character/core/geometry-validation.js";
import {exportCharacterGLB,importCharacterGLB,createGLBBlob} from "../src/character/export/character-export.js";

function mesh(positions,indices=null){
 const array=new Float32Array(positions);
 const geometry={attributes:{position:{array,itemSize:3,count:array.length/3}},index:indices?{array:new Uint16Array(indices)}:null};
 return {name:"test-mesh",geometry,material:{},children:[]};
}
function rootWith(child){return {name:"character",children:[child]};}

test("geometry preflight accepts finite indexed triangle meshes",()=>{
 const report=inspectCharacterGeometry(rootWith(mesh([0,0,0,1,0,0,0,1,0],[0,1,2])));
 assert.equal(report.valid,true);
 assert.equal(report.meshCount,1);
 assert.equal(report.vertexCount,3);
 assert.equal(report.triangleCount,1);
 assert.deepEqual(report.errors,[]);
});

test("geometry preflight rejects non-finite coordinates and invalid indices",()=>{
 const bad=mesh([0,0,0,1,0,0,0,NaN,0],[0,1,9]);
 const report=inspectCharacterGeometry(rootWith(bad));
 assert.equal(report.valid,false);
 assert.ok(report.errors.includes("root/test-mesh:non-finite-position"));
 assert.ok(report.errors.includes("root/test-mesh:index-out-of-range"));
});

test("geometry preflight reports missing meshes and degenerate triangles",()=>{
 assert.equal(inspectCharacterGeometry({children:[]}).valid,false);
 const report=inspectCharacterGeometry(rootWith(mesh([0,0,0,1,0,0,2,0,0])));
 assert.equal(report.valid,true);
 assert.ok(report.warnings.includes("root/test-mesh:degenerate-triangle"));
});

test("GLB export uses injected exporter and returns binary plus QA report",async()=>{
 const binary=new ArrayBuffer(12);new DataView(binary).setUint32(0,0x46546c67,true);new DataView(binary).setUint32(4,2,true);new DataView(binary).setUint32(8,12,true);
 class Exporter{async parseAsync(scene,options){assert.equal(scene.name,"character");assert.equal(options.binary,true);return binary;}}
 const result=await exportCharacterGLB(rootWith(mesh([0,0,0,1,0,0,0,1,0])),{GLTFExporter:Exporter});
 assert.equal(result.arrayBuffer,binary);
 assert.equal(result.report.valid,true);
});

test("GLB export blocks invalid geometry before invoking exporter",async()=>{
 let called=false;
 class Exporter{async parseAsync(){called=true;return new ArrayBuffer(8);}}
 await assert.rejects(()=>exportCharacterGLB(rootWith(mesh([0,0,0,1,0,0,0,NaN,0])),{GLTFExporter:Exporter}),/preflight failed/);
 assert.equal(called,false);
});

test("GLB export supports callback exporters and creates the correct Blob type",async()=>{
 const binary=new ArrayBuffer(12);new DataView(binary).setUint32(0,0x46546c67,true);new DataView(binary).setUint32(4,2,true);new DataView(binary).setUint32(8,12,true);
 class Exporter{parse(scene,resolve){resolve(binary);}}
 const result=await exportCharacterGLB(rootWith(mesh([0,0,0,1,0,0,0,1,0])),{GLTFExporter:Exporter});
 assert.equal(result.arrayBuffer,binary);
 const blob=createGLBBlob(binary);
 assert.equal(blob.type,"model/gltf-binary");
 assert.equal(blob.size,12);
});

test("GLB export requires an explicit exporter implementation",async()=>{
 await assert.rejects(()=>exportCharacterGLB({}),/GLTFExporter constructor is required/);
});

test("GLB import validates container and geometry with an injected loader",async()=>{
 const binary=new ArrayBuffer(12),view=new DataView(binary);
 view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,12,true);
 class Loader{parse(data,path,resolve){assert.equal(data,binary);resolve({scene:rootWith(mesh([0,0,0,1,0,0,0,1,0]))});}}
 const result=await importCharacterGLB(binary,{GLTFLoader:Loader});
 assert.equal(result.report.valid,true);
});
test("GLB import rejects invalid container headers and missing loader",async()=>{
 await assert.rejects(()=>importCharacterGLB(new ArrayBuffer(12),{GLTFLoader:class{}}),/magic/);
 await assert.rejects(()=>importCharacterGLB(new ArrayBuffer(12)),/GLTFLoader/);
});

test("GLB export rejects non-GLB buffers returned by an exporter",async()=>{
 class BadExporter{async parseAsync(){return new ArrayBuffer(16);}}
 await assert.rejects(()=>exportCharacterGLB(rootWith(mesh([0,0,0,1,0,0,0,1,0])),{GLTFExporter:BadExporter}),/GLB magic/);
});

test("callback GLTFExporter cannot have binary mode disabled by caller options",async()=>{
 const binary=new ArrayBuffer(12),view=new DataView(binary);view.setUint32(0,0x46546c67,true);view.setUint32(4,2,true);view.setUint32(8,12,true);
 class CallbackExporter{parse(scene,resolve,reject,options){assert.equal(options.binary,true);resolve(binary);}}
 await exportCharacterGLB(rootWith(mesh([0,0,0,1,0,0,0,1,0])),{GLTFExporter:CallbackExporter,options:{binary:false}});
});
test("GLTFExporter options must be a plain options object",async()=>{
 await assert.rejects(()=>exportCharacterGLB(rootWith(mesh([0,0,0,1,0,0,0,1,0])),{GLTFExporter:class{},options:null}),/options must be an object/);
});
