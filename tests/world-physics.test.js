import test from "node:test";
import assert from "node:assert/strict";
import {terrainHeight,clampWorldPosition,isInsideIsland,isInsidePlatformFootprint,findLandingHeight} from "../src/world/world-physics.js";
test("terrain is deterministic, finite and has varied elevation",()=>{
 assert.equal(terrainHeight(4,-8),terrainHeight(4,-8));
 assert.ok(Number.isFinite(terrainHeight(-12,23)));
 assert.notEqual(terrainHeight(-22,-17),terrainHeight(0,0));
});
test("world bounds clamp movement without changing valid positions",()=>{
 assert.deepEqual(clampWorldPosition(4,-8),{x:4,z:-8});
 assert.deepEqual(clampWorldPosition(60,-55),{x:46,z:-46});
 assert.throws(()=>clampWorldPosition(0,0,0),/positive finite/);
});
test("island edge is explicit and deterministic",()=>{
 assert.equal(isInsideIsland(0,0),true);
 assert.equal(isInsideIsland(44,0),false);
});
test("round platform landing uses visible circular footprint",()=>{
 const p={x:0,z:0,radius:2,top:2,shape:"round"};
 assert.equal(isInsidePlatformFootprint(1.9,0,p),true);
 assert.equal(isInsidePlatformFootprint(1.9,1.9,p),false);
 assert.equal(findLandingHeight(.2,.2,2.4,1.8,-1,[p],0),2);
});
test("box and log use their rendered top footprints",()=>{
 const box={x:0,z:0,halfWidth:2,halfDepth:1,top:2,shape:"box"};
 const log={x:0,z:0,halfLength:3,radius:.5,top:1,shape:"log"};
 assert.equal(isInsidePlatformFootprint(1.9,.9,box),true);
 assert.equal(isInsidePlatformFootprint(1.9,1.1,box),false);
 assert.equal(isInsidePlatformFootprint(2.9,.4,log),true);
 assert.equal(isInsidePlatformFootprint(2.9,.6,log),false);
 assert.equal(isInsidePlatformFootprint(0,.6,log),false);
});
test("ascending player never snaps to a platform; descending player can land",()=>{
 const p=[{x:0,z:0,radius:2,top:2,shape:"round"}];
 assert.equal(findLandingHeight(0,0,1,1.4,3,p,0),null);
 assert.equal(findLandingHeight(0,0,2.4,1.8,-1,p,0),2);
});
test("ground landing and invalid input are handled",()=>{
 assert.equal(findLandingHeight(0,0,.2,-.1,-2,[],0),0);
 assert.throws(()=>terrainHeight(NaN,1),/finite/);
});

test("pond terrain is depressed below the surrounding bank",()=>{
 const center=terrainHeight(-17,-9);
 const nearBank=terrainHeight(-10,-9);
 assert.ok(center<nearBank-.25);
});
