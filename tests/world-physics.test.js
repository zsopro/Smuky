import test from "node:test";
import assert from "node:assert/strict";
import { terrainHeight, clampWorldPosition, findLandingHeight } from "../src/world/world-physics.js";

test("terrain height is deterministic and finite",()=>{
  assert.equal(terrainHeight(4,-8),terrainHeight(4,-8));
  assert.ok(Number.isFinite(terrainHeight(-12,23)));
});
test("world bounds clamp movement without changing valid positions",()=>{
  assert.deepEqual(clampWorldPosition(4,-8),{x:4,z:-8});
  assert.deepEqual(clampWorldPosition(60,-55),{x:39,z:-39});
});
test("descending player can land on a platform crossed this frame",()=>{
  const platforms=[{x:0,z:0,r:2,top:2}];
  assert.equal(findLandingHeight(.2,.2,2.4,1.8,-1,platforms,0),2);
});
test("ascending player never snaps to a platform",()=>{
  assert.equal(findLandingHeight(0,0,1,1.4,3,[{x:0,z:0,r:2,top:2}],0),null);
});
test("platform is ignored outside its landing radius",()=>{
  assert.equal(findLandingHeight(3,0,2.4,1.8,-1,[{x:0,z:0,r:2,top:2}],0),null);
});
test("ground landing and invalid input are handled",()=>{
  assert.equal(findLandingHeight(0,0,.2,-.1,-2,[],0),0);
  assert.throws(()=>terrainHeight(NaN,1),/finite/);
  assert.throws(()=>clampWorldPosition(0,0,0),/positive finite/);
});
