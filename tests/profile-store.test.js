import test from "node:test";
import assert from "node:assert/strict";
import {serializeCharacterProfile,deserializeCharacterProfile,CHARACTER_PROFILE_VERSION} from "../src/character/core/profile-store.js";
const profile={id:"portable",name:"Portable",body:"round",skin:0xffccaa,accent:0x224466,hair:0x332211,smoke:0xff4400,proportions:{head:1.1},faceParameters:{eyeSpacing:.42},sourceMeasurements:{nested:{tilt:.02}}};
test("character profiles round-trip through a versioned portable JSON envelope",()=>{
 const encoded=serializeCharacterProfile(profile),decoded=deserializeCharacterProfile(encoded);
 assert.equal(decoded.id,profile.id);assert.equal(decoded.proportions.head,1.1);assert.equal(CHARACTER_PROFILE_VERSION,1);
 assert.ok(Object.isFrozen(decoded));assert.ok(Object.isFrozen(decoded.proportions));assert.ok(Object.isFrozen(decoded.faceParameters));assert.ok(Object.isFrozen(decoded.sourceMeasurements));assert.ok(Object.isFrozen(decoded.sourceMeasurements.nested));
});
test("profile decoder rejects malformed JSON, unknown formats and versions",()=>{
 assert.throws(()=>deserializeCharacterProfile("{"),/valid JSON/);
 assert.throws(()=>deserializeCharacterProfile(JSON.stringify({format:"other",version:1,profile})),/format/);
 assert.throws(()=>deserializeCharacterProfile(JSON.stringify({format:"smuky-character-profile",version:99,profile})),/version/);
});
