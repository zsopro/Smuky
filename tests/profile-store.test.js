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

test("profile normalization clones nested input data before freezing it",()=>{
 const nested={details:{eye:{width:.4}}};
 const source={id:"clone",name:"Clone",body:"round",skin:0xffccaa,accent:0x224466,hair:0x332211,smoke:0xff4400,sourceMeasurements:nested};
 const decoded=deserializeCharacterProfile(serializeCharacterProfile(source));
 assert.equal(Object.isFrozen(nested),false);
 assert.equal(Object.isFrozen(nested.details),false);
 assert.equal(decoded.sourceMeasurements.details.eye.width,.4);
 assert.notEqual(decoded.sourceMeasurements,nested);
 assert.ok(Object.isFrozen(decoded.sourceMeasurements.details.eye));
});
test("profile normalization rejects circular and non-JSON profile values",()=>{
 const circular={};circular.self=circular;
 const source={id:"bad",name:"Bad",body:"round",skin:0xffccaa,accent:0x224466,hair:0x332211,smoke:0xff4400,sourceMeasurements:circular};
 assert.throws(()=>serializeCharacterProfile(source),/circular references/);
 assert.throws(()=>serializeCharacterProfile({...source,sourceMeasurements:{callback(){}}}),/non-JSON value/);
});
