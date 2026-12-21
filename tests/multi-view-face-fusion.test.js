import test from "node:test";
import assert from "node:assert/strict";
import {fuseMultiViewFaceMeshes} from "../src/capture/multi-view-face-fusion.js";
const matrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function mesh(offset=0){return Array.from({length:478},(_,i)=>({x:.5+offset+(i===454?.2:i===234?-.2:(i%17)*.001),y:.2+Math.floor(i/17)*.001,z:(i%7)*.001}));}
test("aligns and fuses front and side captures into one normalized face-local mesh",()=>{
 const result=fuseMultiViewFaceMeshes({front:{landmarks:mesh(),matrix},left:{landmarks:mesh(.01),matrix}});
 assert.equal(result.pointCount,468);assert.deepEqual(result.views,["front","left"]);
 assert.equal(result.coordinateSpace,"face-local-normalized");
 assert.ok(result.points.every(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&Number.isFinite(p.z)));
});
test("rejects captures without a valid pose transform",()=>assert.throws(()=>fuseMultiViewFaceMeshes({front:{landmarks:mesh(),matrix:[1,2]}}),/valid transformed/));
