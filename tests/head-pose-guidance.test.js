import test from "node:test";
import assert from "node:assert/strict";
import { assessHeadPose, updatePoseStability, POSE_STABLE_FRAMES } from "../src/capture/head-pose-guidance.js";
const pose=(yaw=0,pitch=0,roll=0)=>({valid:true,yaw,pitch,roll,faceWidth:.3,faceHeight:.4});
test("all five capture directions have independent pose windows",()=>{
 assert.equal(assessHeadPose(pose(),"front").ready,true);
 assert.equal(assessHeadPose(pose(-20),"left").ready,true);
 assert.equal(assessHeadPose(pose(20),"right").ready,true);
 assert.equal(assessHeadPose(pose(0,-18),"up").ready,true);
 assert.equal(assessHeadPose(pose(0,18),"down").ready,true);
});
test("wrong direction and excessive roll are rejected",()=>{
 assert.equal(assessHeadPose(pose(20),"left").ready,false);
 assert.equal(assessHeadPose(pose(0,0,25),"front").ready,false);
});
test("capture requires consecutive stable frames and resets on failure",()=>{
 let state={count:0,stepId:"front"};
 for(let i=0;i<POSE_STABLE_FRAMES-1;i++){state=updatePoseStability(state,assessHeadPose(pose(),"front"),"front");assert.equal(state.capture,false);}
 state=updatePoseStability(state,assessHeadPose(pose(),"front"),"front");assert.equal(state.capture,true);
 state=updatePoseStability(state,assessHeadPose(pose(30),"front"),"front");assert.equal(state.count,0);
});
