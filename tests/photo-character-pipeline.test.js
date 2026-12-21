import test from "node:test";
import assert from "node:assert/strict";
import {createCandidateProfiles} from "../src/image/photo-character-pipeline.js";
const landmarks={
 faceTop:{x:.5,y:.08},chin:{x:.5,y:.91},leftCheek:{x:.18,y:.53},rightCheek:{x:.82,y:.53},
 leftEyeOuter:{x:.28,y:.37},leftEyeInner:{x:.43,y:.38},rightEyeInner:{x:.57,y:.38},rightEyeOuter:{x:.72,y:.37},
 leftBrow:{x:.35,y:.29},rightBrow:{x:.65,y:.29},noseTip:{x:.5,y:.59},noseLeft:{x:.44,y:.55},noseRight:{x:.56,y:.55},
 mouthLeft:{x:.39,y:.7},mouthRight:{x:.61,y:.7},mouthCenter:{x:.5,y:.7}
};
test("photo pipeline creates four distinct procedural profiles from confirmed landmarks",()=>{
 const base={id:"photo",name:"Photo",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12};
 const candidates=createCandidateProfiles(base,landmarks,{seed:2});
 assert.equal(candidates.length,4);
 assert.equal(new Set(candidates.map(x=>x.id)).size,4);
 assert.ok(candidates.every(x=>Number.isFinite(x.faceParameters.noseProjection)));
 assert.ok(candidates.every(x=>x.sourceMeasurements.eyeWidth>0));
});
test("photo pipeline rejects incomplete user-confirmed landmarks",()=>{
 assert.throws(()=>createCandidateProfiles({id:"x",name:"X"},{}),/Invalid face landmarks/);
});

import {createComposablePhotoProfiles} from "../src/image/photo-character-pipeline.js";
test("reviewed photo landmarks become validated immutable profiles ready for the character composer",()=>{
 const base={id:"photo-ready",name:"Photo Ready",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12};
 const profiles=createComposablePhotoProfiles(base,landmarks,{seed:7});
 assert.equal(profiles.length,4);
 assert.ok(Object.isFrozen(profiles));
 assert.ok(profiles.every(profile=>Object.isFrozen(profile)&&Object.isFrozen(profile.faceParameters)&&Object.isFrozen(profile.sourceMeasurements)));
 assert.ok(profiles.every(profile=>profile.id.startsWith("photo-ready-")));
 assert.throws(()=>createComposablePhotoProfiles({...base,skin:-1},landmarks),/Invalid character profile/);
});

test("reviewed profiles preserve finite measured feature coordinates",()=>{
 const base={id:"feature-points",name:"Feature Points",body:"round",skin:0xffbd83,accent:0xc92518,hair:0xf04418,smoke:0xff4b12};
 const profiles=createComposablePhotoProfiles(base,landmarks,{seed:3});
 const points=profiles[0].faceParameters.featurePoints;
 assert.ok(points.leftEyeOuter&&points.rightEyeOuter&&points.noseTip&&points.mouthCenter);
 assert.ok(Object.values(points).every(point=>Number.isFinite(point.x)&&Number.isFinite(point.y)));
});
