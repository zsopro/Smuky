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
  assert.equal(SMOKE_RENDER_CONFIG.curledBody, true);
  assert.equal(SMOKE_RENDER_CONFIG.mobileFriendly, true);
  assert.ok(SMOKE_RENDER_CONFIG.cloudCount >= 24 && SMOKE_RENDER_CONFIG.cloudCount <= 32);
  assert.ok(SMOKE_RENDER_CONFIG.wispCount >= 8 && SMOKE_RENDER_CONFIG.wispCount <= 14);
  assert.ok(SMOKE_RENDER_CONFIG.smokeVisibility > 1);
  assert.ok(SMOKE_RENDER_CONFIG.inertia > 0 && SMOKE_RENDER_CONFIG.inertia <= 0.25);
});

test("movement renderer exposes lower-body smoke origin and richer locomotion", async () => {
  const { SMOKE_RENDER_CONFIG } = await import("../src/character/smuki-cast.js");
  assert.equal(SMOKE_RENDER_CONFIG.curledBody, true);
  assert.ok(SMOKE_RENDER_CONFIG.inertia >= 0.18);
  const fs = await import("node:fs");
  const source = fs.readFileSync(new URL("../src/character/smuki-cast.js", import.meta.url), "utf8");
  assert.match(source, /setAction/);
  assert.match(source, /doubleJump/);
  assert.match(source, /sadMouth/);
  assert.match(source, /angryMouth/);
  assert.match(source, /jumpPulse/);
  assert.match(source, /locomotion/);
});


test("movement actions are callable and the character studio exposes all demo controls", async () => {
  const fs = await import("node:fs");
  const source = fs.readFileSync(new URL("../src/character/smuki-cast.js", import.meta.url), "utf8");
  const studio = fs.readFileSync(new URL("../character-studio.html", import.meta.url), "utf8");
  assert.match(source, /root\.userData\.setAction=\(type,at=0\)/);
  assert.match(source, /const allowed=\["idle","run","jump","doubleJump"\]/);
  assert.match(source, /action\.type==="doubleJump"\?1\.4:1\.15/);
  for (const action of ["idle", "run", "jump", "doubleJump"]) {
    assert.match(studio, new RegExp('data-action="' + action + '"'));
  }
  assert.match(studio, /performance\.now\(\)\/1000/);
});


test("smoke lower body is a thick animated curl rather than a vertical plume", async () => {
  const fs = await import("node:fs");
  const source = fs.readFileSync(new URL("../src/character/smuki-cast.js", import.meta.url), "utf8");
  assert.match(source, /function createCurlBody/);
  assert.match(source, /curled-smoke-lower-body/);
  assert.match(source, /new T\.CatmullRomCurve3\(points,false,"centripetal"\)/);
  assert.match(source, /Broad flame\/smoke mantle/);
  assert.match(source, /const widthAt=u=>/);
  assert.match(source, /a.position.set\(\.48,\.39,\.39\)/);
  assert.doesNotMatch(source, /const torso=puff\(T,root,m\.accent/);
  assert.match(source, /const depthAt=u=>widthAt\(u\)\*\.72/);
  assert.match(source, /curlBody\.update\(t\*speed\*locomotion\)/);
  assert.match(source, /curlBody\.curve\.getPointAt\(u\)/);
  assert.match(source, /addScaledVector\(outward,spread\*1\.2\)/);
  assert.match(source, /clouds\.forEach/);
  assert.match(source, /wisps\.forEach/);
  assert.doesNotMatch(source, /spine\.material\.uniforms\.uTime\.value/);
});

