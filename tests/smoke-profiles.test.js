import test from "node:test";
import assert from "node:assert/strict";
import { SMUKI_CAST, SMOKE_PROFILES, SMOKE_RENDER_CONFIG } from "../src/character/smuki-cast.js";

test("all starter Smukis have a valid and distinct signature smoke style", () => {
  const styles = SMUKI_CAST.map(character => character.smokeStyle);
  assert.equal(new Set(styles).size, 6);
  for (const style of styles) {
    assert.ok(SMOKE_PROFILES[style], "Missing smoke profile: " + style);
    assert.ok(SMOKE_PROFILES[style].speed > 0);
    assert.ok(SMOKE_PROFILES[style].energy > 0);
  }
});

test("each smoke profile has a distinct motion identity", () => {
  assert.deepEqual(
    Object.keys(SMOKE_PROFILES).sort(),
    ["burst", "curl", "firetail", "orbit", "ribbon", "spiral"]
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


test("complete fire-child model has swept hair, crossed arms and a broad animated flame mantle", async () => {
  const fs = await import("node:fs");
  const source = fs.readFileSync(new URL("../src/character/smuki-cast.js", import.meta.url), "utf8");
  assert.match(source, /function createFlameMantle/);
  assert.match(source, /computeFrenetFrames/);
  assert.match(source, /smuki-broad-3d-flame-tail/);
  assert.match(source, /skin:0xffc77f,accent:0xd83c22,smoke:0xff6a24,hair:0xf04a18/);
  assert.match(source, /smuki-broad-3d-flame-tail/);
  assert.match(source, /function addFlameHair/);
  assert.match(source, /flame-hair-lock/);
  assert.match(source, /createCharacterBody/);
  const body = fs.readFileSync(new URL("../src/character/parts/body.js", import.meta.url), "utf8");
  assert.match(body, /upper-torso/);
  assert.match(body, /crossed-arm-left/);
  assert.match(body, /crossed-arm-right/);
  assert.match(source, /mantle\.update\(t\*speed\*locomotion\)/);
  assert.match(source, /root\.userData\.lowerBody=mantle\.mesh/);
  assert.doesNotMatch(source, /createCurlBody/);
});

test("category 3 Fire Muky is a separate full 3D character and the studio selects it first", async () => {
  const fs = await import("node:fs");
  const source = fs.readFileSync(new URL("../src/character/smuki-cast.js", import.meta.url), "utf8");
  const studio = fs.readFileSync(new URL("../character-studio.html", import.meta.url), "utf8");
  assert.match(source, /id:"parazs",name:"Parázs"/);
  assert.match(source, /group:"3-as kategória · Tüzes"/);
  assert.match(source, /smokeStyle:"firetail"/);
  assert.match(source, /function addParazsHair/);
  assert.match(source, /function addTaperedFlameLock/);
  assert.match(source, /tapered-flame-lock/);
  assert.match(studio, /select\('parazs'\)/);
  assert.match(studio, /parazs-c03-1/);
});
