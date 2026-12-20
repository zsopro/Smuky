import test from "node:test";
import assert from "node:assert/strict";
import { assessCaptureFrame } from "../src/capture/capture-guidance.js";

const frame={
 faceBox:{x:.2,y:.12,width:.6,height:.76},
 center:{x:.5,y:.5},
 confidence:.9,quality:"usable",
 cues:{leftEye:{candidate:true,ratio:.12},rightEye:{candidate:true,ratio:.1},mouth:{candidate:true,ratio:.08}}
};

test("front view is ready only when face, both eye regions and mouth cues pass",()=>{
 const result=assessCaptureFrame(frame,"front");
 assert.equal(result.ready,true);
 assert.equal(result.status,"candidate");
 assert.equal(result.checks.length,5);
});

test("front view gives actionable centering guidance",()=>{
 const result=assessCaptureFrame({...frame,center:{x:.78,y:.5}},"front");
 assert.equal(result.ready,false);
 assert.match(result.message,/közepére/);
});

test("side view requires a visible asymmetry cue and remains a suggestion",()=>{
 const result=assessCaptureFrame(frame,"left");
 assert.equal(result.ready,false);
 const turned=assessCaptureFrame({...frame,cues:{...frame.cues,leftEye:{candidate:true,ratio:.15},rightEye:{candidate:false,ratio:.005}}},"left");
 assert.equal(turned.ready,true);
 const wrongDirection=assessCaptureFrame({...frame,cues:{...frame.cues,leftEye:{candidate:false,ratio:.005},rightEye:{candidate:true,ratio:.15}}},"left");
 assert.equal(wrongDirection.ready,false);
 const rightTurn=assessCaptureFrame({...frame,cues:{...frame.cues,leftEye:{candidate:false,ratio:.005},rightEye:{candidate:true,ratio:.15}}},"right");
 assert.equal(rightTurn.ready,true);
});

test("pitch views are never auto-approved by this 2D heuristic",()=>{
 for(const id of ["up","down"]){
  const result=assessCaptureFrame(frame,id);
  assert.equal(result.ready,false);
  assert.match(result.message,/nem tudja megbízhatóan/);
 }
});

test("missing face returns a safe no-face state",()=>{
 const result=assessCaptureFrame(null,"front");
 assert.equal(result.ready,false);
 assert.equal(result.status,"no-face");
});
