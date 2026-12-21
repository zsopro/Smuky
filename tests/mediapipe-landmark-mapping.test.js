import test from "node:test";
import assert from "node:assert/strict";
import { mapFaceMeshToEditableLandmarks } from "../src/capture/mediapipe-landmark-mapping.js";

test("maps MediaPipe face mesh feature points into all 16 editable landmarks",()=>{
 const points=Array.from({length:478},(_,i)=>({x:.2+(i%20)*.02,y:.15+Math.floor(i/20)*.015,z:0}));
 const result=mapFaceMeshToEditableLandmarks(points);
 assert.equal(Object.keys(result).length,16);
 for(const p of Object.values(result)){assert.ok(p.x>=0&&p.x<=1);assert.ok(p.y>=0&&p.y<=1);}
 assert.deepEqual(result.faceTop,{x:points[10].x,y:points[10].y});
 assert.deepEqual(result.noseTip,{x:points[1].x,y:points[1].y});
});
test("rejects incomplete or invalid face meshes",()=>{
 assert.throws(()=>mapFaceMeshToEditableLandmarks([]),/complete MediaPipe/);
 const points=Array.from({length:478},()=>({x:.5,y:.5,z:0}));points[1].x=NaN;
 assert.throws(()=>mapFaceMeshToEditableLandmarks(points),/missing required/);
});
