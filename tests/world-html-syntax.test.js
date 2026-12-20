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
 for(const feature of ["function buildHideout","function fallenLog","function pathKindAt","function emitDust","cobbleMat","foliageMotion","spirit.userData.setMotionState"]){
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
  assert.ok(html.includes("if(stickPointer!==null)return"));\n  assert.ok(html.includes("inMoveZone=e.clientX<innerWidth*.5&&e.clientY>innerHeight*.5"));\n  assert.ok(html.includes("background:#c9fff022"));\n  assert.ok(html.includes("avatar.position.y< -8"));\n  assert.ok(!html.includes("clampWorldPosition"));\n  assert.ok(html.includes("forward-stickInput.y"));
  assert.equal((html.match(/buildHouse\(15,0,1\.05,'inn'\)/g) || []).length, 1);
});
test("building window glazing is opaque and double sided", () => {
  const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
  assert.match(html, /transparent:false,opacity:1,roughness:\.3/);
  assert.match(html, /material\.side=THREE\.DoubleSide/);
});
