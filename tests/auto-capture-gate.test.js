import test from "node:test";
import assert from "node:assert/strict";
import { updateAutoCaptureGate, AUTO_CAPTURE_STABLE_FRAMES } from "../src/capture/auto-capture-gate.js";

test("auto capture waits for three consecutive ready frames",()=>{
 let state={count:0,stepId:"front"};
 state=updateAutoCaptureGate(state,true,"front");
 assert.equal(state.capture,false);
 state=updateAutoCaptureGate(state,true,"front");
 assert.equal(state.capture,false);
 state=updateAutoCaptureGate(state,true,"front");
 assert.equal(state.capture,true);
 assert.equal(state.count,AUTO_CAPTURE_STABLE_FRAMES);
});

test("a bad frame resets the stability counter",()=>{
 let state=updateAutoCaptureGate({count:2,stepId:"front"},false,"front");
 assert.equal(state.count,0);
 assert.equal(state.capture,false);
});

test("changing view restarts stability and pitch views stay manual",()=>{
 let state=updateAutoCaptureGate({count:2,stepId:"front"},true,"left");
 assert.equal(state.count,1);
 state=updateAutoCaptureGate(state,true,"up");
 assert.equal(state.supported,false);
 assert.equal(state.capture,false);
 assert.equal(state.count,0);
});
