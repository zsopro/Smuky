import test from "node:test";
import assert from "node:assert/strict";
import { applyBilateralSymmetry } from "../src/character/face-symmetry.js";

const sample={
 faceTop:{x:.51,y:.1},chin:{x:.49,y:.9},
 leftCheek:{x:.2,y:.5},rightCheek:{x:.82,y:.55},
 leftEyeOuter:{x:.3,y:.38},leftEyeInner:{x:.44,y:.39},
 rightEyeInner:{x:.57,y:.42},rightEyeOuter:{x:.7,y:.4},
 leftBrow:{x:.37,y:.3},rightBrow:{x:.64,y:.34},
 noseLeft:{x:.46,y:.56},noseRight:{x:.55,y:.58},
 mouthLeft:{x:.4,y:.7},mouthRight:{x:.61,y:.72}
};

test("gentle symmetry reduces left/right horizontal and vertical mismatch",()=>{
 const result=applyBilateralSymmetry(sample,.5);
 const axis=(sample.faceTop.x+sample.chin.x)/2;
 for(const [left,right] of [["leftCheek","rightCheek"],["leftEyeOuter","rightEyeOuter"],["leftEyeInner","rightEyeInner"],["leftBrow","rightBrow"],["noseLeft","noseRight"],["mouthLeft","mouthRight"]]){
  const beforeX=Math.abs((sample[left].x+sample[right].x)/2-axis);
  const afterX=Math.abs((result[left].x+result[right].x)/2-axis);
  const beforeY=Math.abs(sample[left].y-sample[right].y);
  const afterY=Math.abs(result[left].y-result[right].y);
  assert.ok(afterX<=beforeX+1e-10);
  assert.ok(afterY<=beforeY+1e-10);
 }
 assert.ok(Math.abs(result.leftCheek.x+result.rightCheek.x-2*axis)<1e-10);
 assert.notDeepEqual(result.leftEyeOuter,sample.leftEyeOuter);
});
test("missing counterpart is estimated by mirroring",()=>{
 const result=applyBilateralSymmetry({faceTop:{x:.5,y:.1},chin:{x:.5,y:.9},leftEyeOuter:{x:.3,y:.4}},1);
 assert.deepEqual(result.rightEyeOuter,{x:.7,y:.4});
});
test("blend and input validation are enforced",()=>{
 assert.throws(()=>applyBilateralSymmetry(sample,2),/between 0 and 1/);
 assert.throws(()=>applyBilateralSymmetry(null),/required/);
});
