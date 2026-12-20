import test from "node:test";
import assert from "node:assert/strict";
import { suggestLandmarksFromFaceRegion } from "../src/image/landmark-suggestions.js";

test("maps editable landmarks into detected face crop",()=>{
 const result=suggestLandmarksFromFaceRegion({faceBox:{x:.2,y:.1,width:.6,height:.7},cues:{}});
 assert.ok(result);
 assert.ok(result.faceTop.x>.45&&result.faceTop.x<.55);
 assert.ok(result.faceTop.y>.1&&result.faceTop.y<.2);
 assert.ok(result.leftCheek.x<result.rightCheek.x);
 assert.equal(Object.keys(result).length,16);
});
test("strong feature cues gently anchor eye and mouth points",()=>{
 const result=suggestLandmarksFromFaceRegion({faceBox:{x:.2,y:.1,width:.6,height:.7},cues:{
  leftEye:{candidate:true,confidence:.9,center:{x:.4,y:.4}},
  rightEye:{candidate:true,confidence:.9,center:{x:.6,y:.41}},
  mouth:{candidate:true,confidence:.8,center:{x:.5,y:.65}}
 }});
 assert.deepEqual(result.leftEyeInner,{x:.4,y:.4});
 assert.deepEqual(result.rightEyeInner,{x:.6,y:.41});
 assert.deepEqual(result.mouthCenter,{x:.5,y:.65});
});
test("rejects absent or invalid face proposals",()=>{
 assert.equal(suggestLandmarksFromFaceRegion(null),null);
 assert.equal(suggestLandmarksFromFaceRegion({faceBox:{x:0,y:0,width:0,height:1}}),null);
});
