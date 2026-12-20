import test from "node:test";
import assert from "node:assert/strict";
import { SMUKI_CAST, SMOKE_PROFILES, SMOKE_RENDER_CONFIG } from "../src/character/smuki-cast.js";

test("all five starter Smukis have a valid and distinct signature smoke style", () => {
  const styles = SMUKI_CAST.map(character => character.smokeStyle);
  assert.equal(new Set(styles).size, 5);
  for (const style of styles) {
    assert.ok(SMOKE_PROFILES[style], "Missing smoke profile: " + style);
    assert.ok(SMOKE_PROFILES[style].speed > 0);
    assert.ok(SMOKE_PROFILES[style].energy > 0);
  }
});

test("each smoke profile has a distinct motion identity", () => {
  assert.deepEqual(
    Object.keys(SMOKE_PROFILES).sort(),
    ["burst", "curl", "orbit", "ribbon", "spiral"]
  );
  assert.ok(SMOKE_PROFILES.burst.speed > SMOKE_PROFILES.ribbon.speed);
  assert.ok(SMOKE_PROFILES.spiral.description.includes("spirális"));
});

test("procedural smoke renderer keeps a bounded mobile-friendly geometry budget", () => {
  assert.equal(SMOKE_RENDER_CONFIG.shader, "animated-fbm");
  assert.equal(SMOKE_RENDER_CONFIG.continuousSpine, true);
  assert.equal(SMOKE_RENDER_CONFIG.mobileFriendly, true);
  assert.ok(SMOKE_RENDER_CONFIG.cloudCount >= 24 && SMOKE_RENDER_CONFIG.cloudCount <= 32);
  assert.ok(SMOKE_RENDER_CONFIG.wispCount >= 8 && SMOKE_RENDER_CONFIG.wispCount <= 14);
  assert.ok(SMOKE_RENDER_CONFIG.smokeVisibility > 1);
  assert.ok(SMOKE_RENDER_CONFIG.inertia > 0 && SMOKE_RENDER_CONFIG.inertia <= 0.25);
});
