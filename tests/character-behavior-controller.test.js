import test from "node:test";
import assert from "node:assert/strict";
import {createCharacterBehaviorController} from "../src/character/animation/character-behavior-controller.js";

function fixture(){
 const calls=[];
 const rig={actions:["idle","wave","cheer"],setAction(name,time){calls.push(["action",name,time]);},update(time){return {time};},getState(){return {action:"idle"};}};
 const faceController={setExpression(name){calls.push(["mood",name]);},setGaze(x,y){calls.push(["gaze",x,y]);},blink(value){calls.push(["blink",value]);}};
 return {rig,faceController,calls};
}
test("behavior controller coordinates actions, moods, gaze and deterministic blink scheduling",()=>{
 const f=fixture(),controller=createCharacterBehaviorController(f);
 assert.equal(controller.setMood("happy"),"happy");
 controller.play("wave",{now:1,duration:.4});
 assert.deepEqual(controller.lookAt(2,-2),{x:1,y:-1});
 const before=controller.update(1);
 assert.equal(before.mood,"happy");
 const blink=controller.update(4);
 assert.equal(blink.blinkClosed,true);
 assert.equal(controller.getState().blinkClosed,true);
 assert.equal(controller.update(4.2).blinkClosed,false);
 assert.equal(controller.update(8).blinkClosed,true);
 assert.equal(controller.getState().gaze.x,1);
 assert.throws(()=>controller.setMood("unknown"),/Unknown character mood/);
 assert.throws(()=>controller.lookAt(Infinity,0),/finite/);
 assert.throws(()=>controller.update(7),/monotonic/);
});
test("behavior controller has no timer dependency and supports manual blink and stop",()=>{
 const f=fixture(),controller=createCharacterBehaviorController(f);
 assert.equal(controller.blink(true),true);
 assert.equal(controller.update(1).blinkClosed,true);
 controller.blink(false);
 assert.equal(controller.update(1.1).blinkClosed,false);
 assert.equal(controller.stop(1.2).status,"stopped");
 assert.throws(()=>createCharacterBehaviorController({...f,blinkInterval:0}),/blinkInterval/);
});

import {createAnimationStateMachine} from "../src/character/animation/animation-state-machine.js";
test("animation state machine rejects backward host time",()=>{
 const f=fixture(),controller=createCharacterBehaviorController(f);
 controller.update(2);
 assert.throws(()=>controller.update(1),/monotonic/);
 assert.throws(()=>controller.play("wave",{now:1}),/monotonic/);
});
