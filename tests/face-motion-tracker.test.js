import test from "node:test";
import assert from "node:assert/strict";
import { createFaceMotionTracker } from "../src/capture/face-motion-tracker.js";

const points=Array.from({length:478},()=>({x:.5,y:.5,z:0}));
points[10]={x:.5,y:.2,z:0};points[152]={x:.5,y:.7,z:0};
points[234]={x:.3,y:.45,z:0};points[454]={x:.7,y:.45,z:0};
function result(angle=0){
  const c=Math.cos(angle),s=Math.sin(angle);
  // Column-major rotation around Y.
  return {faceLandmarks:[points],facialTransformationMatrixes:[{data:[c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]}]};
}
test("tracker requires a neutral calibration and valid 3D landmarks",()=>{
 const tracker=createFaceMotionTracker();
 assert.equal(tracker.update(result()).valid,false);
 assert.equal(tracker.calibrate(result()),true);
 assert.equal(tracker.update(result()).valid,true);
});
test("tracker reports relative yaw after neutral calibration",()=>{
 const tracker=createFaceMotionTracker();tracker.calibrate(result());
 const pose=tracker.update(result(.3));
 assert.equal(pose.valid,true);
 assert.ok(Math.abs(pose.yaw)>10);
});
test("tracker rejects incomplete landmarks",()=>{
 const tracker=createFaceMotionTracker();tracker.calibrate(result());
 assert.equal(tracker.update({faceLandmarks:[[]],facialTransformationMatrixes:[result().facialTransformationMatrixes[0]]}).valid,false);
});
