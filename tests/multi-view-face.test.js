import test from "node:test";
import assert from "node:assert/strict";
import {deriveProfileParameters,validateProfile,fuseMultiViewFace,createFusedGeometryParameters} from "../src/character/multi-view-face.js";

const front={
 faceTop:{x:.5,y:.1},chin:{x:.5,y:.9},leftCheek:{x:.2,y:.52},rightCheek:{x:.8,y:.52},
 leftEyeOuter:{x:.3,y:.38},leftEyeInner:{x:.44,y:.39},rightEyeInner:{x:.56,y:.39},rightEyeOuter:{x:.7,y:.38},
 leftBrow:{x:.38,y:.3},rightBrow:{x:.62,y:.3},noseTip:{x:.5,y:.58},noseLeft:{x:.46,y:.56},noseRight:{x:.54,y:.56},
 mouthLeft:{x:.4,y:.7},mouthRight:{x:.6,y:.7},mouthCenter:{x:.5,y:.7}
};
const left={forehead:{x:.35,y:.12},noseTip:{x:.9,y:.43},cheek:{x:.63,y:.52},mouth:{x:.72,y:.68},chin:{x:.58,y:.88},ear:{x:.1,y:.52}};
const right={forehead:{x:.65,y:.12},noseTip:{x:.1,y:.43},cheek:{x:.37,y:.52},mouth:{x:.28,y:.68},chin:{x:.42,y:.88},ear:{x:.9,y:.52}};

test("validates normalized profile landmarks",()=>{
 assert.equal(validateProfile(left).valid,true);
 assert.equal(validateProfile({...left,noseTip:{x:1.2,y:.4}}).valid,false);
});
test("left and mirrored right profiles produce comparable depth estimates",()=>{
 const a=deriveProfileParameters(left),b=deriveProfileParameters(right);
 assert.ok(Math.abs(a.noseProjection-b.noseProjection)<1e-10);
 assert.ok(Math.abs(a.cheekProjection-b.cheekProjection)<1e-10);
});
test("multi-view fusion labels measured and estimated depth correctly",()=>{
 const frontOnly=fuseMultiViewFace(front);
 assert.equal(frontOnly.hasMeasuredDepth,false);
 assert.equal(frontOnly.confidence.depth,"estimated-default");
 const fused=fuseMultiViewFace(front,{leftProfile:left,rightProfile:right});
 assert.equal(fused.hasMeasuredDepth,true);
 assert.equal(fused.depthCoverage,1);
 assert.equal(fused.confidence.depth,"two-side-views");
 assert.ok(fused.depth.noseProjection>0&&fused.depth.noseProjection<1.2);
 const geometry=createFusedGeometryParameters(fused);
 assert.ok(geometry.headDepth>=.78&&geometry.headDepth<=1.16);
});
test("one side view contributes depth without pretending both sides were measured",()=>{
 const fused=fuseMultiViewFace(front,{leftProfile:left});
 assert.equal(fused.depthCoverage,.5);
 assert.equal(fused.confidence.depth,"one-side-view");
});

test("left and right profile measurements are fused independently",()=>{
 const alteredRight={...right, noseTip:{x:.02,y:right.noseTip.y}, cheek:{x:.31,y:right.cheek.y}};
 const fused=fuseMultiViewFace(front,{leftProfile:left,rightProfile:alteredRight});
 const leftOnly=deriveProfileParameters(left);
 const rightOnly=deriveProfileParameters(alteredRight);
 assert.ok(Math.abs(fused.depth.noseProjection-(leftOnly.noseProjection+rightOnly.noseProjection)/2)<1e-10);
 assert.equal(fused.source.leftProfile,true);
 assert.equal(fused.source.rightProfile,true);
 assert.equal(fused.depthCoverage,1);
});
test("moving a side landmark changes the fused 3D geometry parameters",()=>{
 const changed={...left,noseTip:{x:.82,y:left.noseTip.y}};
 const a=createFusedGeometryParameters(fuseMultiViewFace(front,{leftProfile:left,rightProfile:right}));
 const b=createFusedGeometryParameters(fuseMultiViewFace(front,{leftProfile:changed,rightProfile:right}));
 assert.notEqual(a.noseProjection3D,b.noseProjection3D);
});
test("profile editor defaults satisfy the same normalized-coordinate contract",()=>{
 const editorLeft={forehead:{x:.40,y:.18},noseTip:{x:.78,y:.43},cheek:{x:.59,y:.52},mouth:{x:.68,y:.64},chin:{x:.54,y:.82},ear:{x:.22,y:.49}};
 const editorRight={forehead:{x:.60,y:.18},noseTip:{x:.22,y:.43},cheek:{x:.41,y:.52},mouth:{x:.32,y:.64},chin:{x:.46,y:.82},ear:{x:.78,y:.49}};
 assert.equal(validateProfile(editorLeft).valid,true);
 assert.equal(validateProfile(editorRight).valid,true);
});
