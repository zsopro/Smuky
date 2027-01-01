import test from "node:test";
import assert from "node:assert/strict";
import {createAutoCaptureGate,updateAutoCaptureGate} from "../src/capture/auto-capture.js";

test("automatic capture waits for consecutive ready frames",()=>{
 let gate=createAutoCaptureGate(3);
 gate=updateAutoCaptureGate(gate,true);assert.equal(gate.shouldCapture,false);
 gate=updateAutoCaptureGate(gate,true);assert.equal(gate.shouldCapture,false);
 gate=updateAutoCaptureGate(gate,true);assert.equal(gate.shouldCapture,true);
});
test("a failed frame resets stability and one gate fires only once",()=>{
 let gate=createAutoCaptureGate(2);
 gate=updateAutoCaptureGate(gate,true);
 gate=updateAutoCaptureGate(gate,false);assert.equal(gate.consecutive,0);
 gate=updateAutoCaptureGate(gate,true);
 gate=updateAutoCaptureGate(gate,true);assert.equal(gate.shouldCapture,true);
 gate=updateAutoCaptureGate(gate,true);assert.equal(gate.shouldCapture,false);
});
test("invalid stability thresholds are rejected",()=>{
 assert.throws(()=>createAutoCaptureGate(1),/2 to 20/);
});
