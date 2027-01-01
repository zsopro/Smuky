import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {readFileSync} from "node:fs";

test("Zöldsziget browser module is syntactically valid JavaScript",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 const match=html.match(/<script\s+type="module">([\s\S]*?)<\/script>/i);
 assert.ok(match,"world.html must contain its module script");
 for(const feature of ["function buildHideout","function fallenLog","function pathKindAt","function emitDust","cobbleMat","foliageMotion","spirit.userData.setMotionState","state:'wander'","a.state='flee'","a.state='approach_water'","a.state='drinking'","function nearestRiverBank"]){
  assert.ok(html.includes(feature),`world.html must include ${feature}`);
 }
 const dir=mkdtempSync(join(tmpdir(),"smuky-world-"));
 const file=join(dir,"world-check.mjs");
 try{
  writeFileSync(file,match[1],"utf8");
  const result=spawnSync(process.execPath,["--check",file],{encoding:"utf8"});
  assert.equal(result.status,0,result.stderr||result.stdout||"Module syntax check failed");
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test("world provides vertical orbit camera, touch joystick and only one inn instance", () => {
  const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
  assert.match(html, /let yaw=0,pitch=\.48/);
  assert.match(html, /pitch=THREE\.MathUtils\.clamp/);
  assert.match(html, /id="joystick"/);
  assert.match(html, /function updateStick/);
  assert.ok(html.includes("position:fixed;left:0;top:0"));
  assert.ok(html.includes("stickPointer===e.pointerId"));
  assert.ok(html.includes("let cameraPointer=null"));
  assert.ok(html.includes("if(cameraPointer===e.pointerId&&drag&&drag.id===e.pointerId)"));
  assert.ok(!html.includes("if(stickPointer!==null)return"),"camera input must not be blocked by an active joystick pointer");
  assert.ok(html.includes("const inMoveZone=e.clientX<innerWidth*.5&&e.clientY>innerHeight*.5"));
  assert.ok(html.includes("background:#c9fff022"));
  assert.ok(html.includes("avatar.position.y< -8"));
  assert.ok(!html.includes("clampWorldPosition"));
  for(const feature of ["keyForward-stickInput.y","const rocksHit=rockColliders.some","Math.ceil(travel/.2)","if(!blocked(tryX,avatar.position.z,avatar.position.y))","if(!blocked(avatar.position.x,tryZ,avatar.position.y))"])assert.ok(html.includes(feature),`movement feature missing: ${feature}`);
  assert.equal((html.match(/buildHouse\(15,0,1\.05,'inn'\)/g) || []).length, 1);
});
test("building window glazing is opaque and double sided", () => {
  const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
  assert.match(html, /transparent:false,opacity:1,roughness:\.3/);
  assert.match(html, /side:THREE\.DoubleSide/);
});

test("player movement resolves collisions in small axis-separated steps",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("Math.ceil(travel/.2)"));
 assert.ok(html.includes("if(!blocked(tryX,avatar.position.z,avatar.position.y))"));
 assert.ok(html.includes("if(!blocked(avatar.position.x,tryZ,avatar.position.y))"));
 assert.ok(html.includes("const rocksHit=rockColliders.some"));
});

test("wildlife has wander, flee and riverbank drinking behavior",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 for(const feature of ["state:'wander'","a.state='flee'","a.state='approach_water'","a.state='drinking'","function nearestRiverBank","playerDistance<6.2"])assert.ok(html.includes(feature),`wildlife behavior must include ${feature}`);
});

test("Green Isle water supports swimming, splashes and gesture-gated sound",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 for(const feature of ["function waterInfo(x,z)","function emitWaterSplash","function updateWaterSplashes","function enableWaterAudio","function playWaterSound","speed=(keys.has('shift')?8.3:5.1)*(swimming?.62:1)","if(swimming){const swimBase=water.surface-1.05","wasSwimming=false","updateWaterSplashes(dt)"])assert.ok(html.includes(feature),`water feature missing: ${feature}`);
});


test("upper platform underside does not block a character fully beneath it",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("y+2.35<p.top-.16"));
});
test("camera and joystick use independent global touch pointers",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("let cameraPointer=null"));
 assert.ok(html.includes("window.addEventListener('pointerdown',e=>"));
 assert.ok(html.includes("window.addEventListener('pointermove',e=>"));
 assert.ok(html.includes("if(cameraPointer===e.pointerId&&drag&&drag.id===e.pointerId)"));
 assert.ok(!html.includes("if(stickPointer!==null)return"));
});
