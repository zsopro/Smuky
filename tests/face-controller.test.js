import test from "node:test";
import assert from "node:assert/strict";
import {createFaceController} from "../src/character/animation/face-controller.js";
function fixture(){
 const eyes=[{rotation:{x:0,y:0,z:0},scale:{x:1,y:1,z:1}},{rotation:{x:0,y:0,z:0},scale:{x:1,y:1,z:1}}];
 const brows=[-1,1].map(side=>({side,brow:{rotation:{z:0},scale:{x:1,y:1,z:1}}}));
 const face={eyes,brows,smile:{visible:true},sadMouth:{visible:false},angryMouth:{visible:false},frown:{visible:false},open:{visible:false},tongue:{visible:false}};
 return {face,eyes,brows};
}
test("face controller switches supported expressions and restores neutral mouth",()=>{
 const {face}=fixture(),controller=createFaceController(face);
 assert.deepEqual(controller.expressions,["neutral","happy","sad","angry","surprised","talking"]);
 controller.setExpression("happy");assert.equal(face.smile.visible,true);
 controller.setExpression("talking");assert.equal(face.open.visible,true);assert.equal(face.tongue.visible,true);assert.equal(face.smile.visible,false);
 controller.setExpression("neutral");assert.equal(face.open.visible,false);assert.equal(face.tongue.visible,false);
 assert.throws(()=>controller.setExpression("dance"),/Unknown face expression/);
});
test("gaze clamps finite input and rejects NaN; blink is deterministic",()=>{
 const {face,eyes}=fixture(),controller=createFaceController(face);
 assert.deepEqual(controller.setGaze(2,-2),{x:1,y:-1});
 assert.deepEqual(controller.getState().gaze,{x:1,y:-1});
 assert.throws(()=>controller.setGaze(Number.NaN,0),/finite/);
 assert.equal(controller.blink(true),true);assert.ok(Math.abs(eyes[0].scale.y-.08)<1e-12);
 assert.equal(controller.blink(false),false);assert.equal(eyes[1].scale.y,1);
 assert.ok(eyes.every(eye=>Object.values(eye.rotation).every(Number.isFinite)));
});
test("face controller requires a complete reusable face contract",()=>{
 assert.throws(()=>createFaceController({eyes:[],brows:[]}),/two eyes and two brows/);
});

test("blink progress moves upper and lower geometric eyelids without scaling the eyeball",()=>{
 const {face,eyes}=fixture();
 face.eyelids=eyes.map(()=>({
  upper:{position:{y:.16},scale:{y:.07}},lower:{position:{y:-.16},scale:{y:.05}},
  openUpperY:.16,openLowerY:-.16,closedUpperY:.02,closedLowerY:-.02,
  openUpperScaleY:.07,openLowerScaleY:.05,closedUpperScaleY:.1,closedLowerScaleY:.09
 }));
 const controller=createFaceController(face);
 controller.setBlinkProgress(.5);
 assert.equal(face.eyelids[0].upper.position.y,.09);
 assert.equal(face.eyelids[0].lower.position.y,-.09);
 assert.equal(eyes[0].scale.y,1);
 controller.blink(true);
 assert.ok(Math.abs(face.eyelids[1].upper.position.y-.02)<1e-12);
 assert.ok(Math.abs(face.eyelids[1].lower.position.y+.02)<1e-12);
 assert.equal(controller.getState().blinkProgress,1);
});
