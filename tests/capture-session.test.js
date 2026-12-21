import test from "node:test";
import assert from "node:assert/strict";
import { createCaptureSession, recordCapture, getCaptureProgress, CAPTURE_STEPS } from "../src/capture/capture-session.js";

test("capture session starts with every requested view orange", () => {
  const progress = getCaptureProgress(createCaptureSession());
  assert.equal(progress.completed, 0);
  assert.equal(progress.ready, false);
  assert.ok(progress.steps.every(step => step.color === "orange"));
});

test("each confirmed local view turns its requested feature group green", () => {
  let session = createCaptureSession();
  for (const step of CAPTURE_STEPS) {
    session = recordCapture(session, step.id, "data:image/jpeg;base64,AA==", true);
    const progress = getCaptureProgress(session);
    assert.equal(progress.steps.find(item => item.id === step.id).color, "green");
  }
  const progress = getCaptureProgress(session);
  assert.equal(progress.completed, 5);
  assert.equal(progress.ready, true);
});

test("rejects unconfirmed, remote, and unknown captures", () => {
  const session = createCaptureSession();
  assert.throws(() => recordCapture(session, "front", "data:image/jpeg;base64,AA=="), /confirm/);
  assert.throws(() => recordCapture(session, "front", "https://example.com/photo.jpg", true), /data URL/);
  assert.throws(() => recordCapture(session, "side", "data:image/jpeg;base64,AA==", true), /Unknown/);
});

test("confirmed views retain their local 3D mesh and transform for later fusion",()=>{
 const points=Array.from({length:478},(_,i)=>({x:.4+(i%12)*.01,y:.2+(i%20)*.01,z:0}));
 const matrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
 const session=recordCapture(createCaptureSession(),"front","data:image/jpeg;base64,AA==",true,{landmarks:points,matrix});
 assert.equal(session.faceMeshes.front.landmarks.length,478);
 assert.equal(session.faceMeshes.front.matrix.length,16);
 assert.equal(session.activeIndex,1);
 assert.ok(Object.isFrozen(session.faceMeshes.front.landmarks[0]));
});
test("rejects malformed optional 3D mesh metadata",()=>{
 const points=Array.from({length:10},()=>({x:0,y:0,z:0}));
 assert.throws(()=>recordCapture(createCaptureSession(),"front","data:image/jpeg;base64,AA==",true,{landmarks:points,matrix:[]}),/valid local 3D face mesh/);
});
