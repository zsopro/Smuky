import test from "node:test";
import assert from "node:assert/strict";
import { getCoverCrop } from "../src/capture/cover-crop.js";

test("portrait source is cropped vertically to the 4:3 camera viewport",()=>{
  const crop=getCoverCrop(960,1280,640,480);
  assert.equal(crop.sx,0);
  assert.equal(crop.sw,960);
  assert.equal(crop.sh,720);
  assert.equal(crop.sy,280);
  assert.equal(crop.sw/crop.sh,4/3);
});

test("landscape source is cropped horizontally to a portrait viewport",()=>{
  const crop=getCoverCrop(1920,1080,360,640);
  assert.equal(crop.sy,0);
  assert.equal(crop.sh,1080);
  assert.equal(crop.sw,607.5);
  assert.equal(crop.sx,656.25);
  assert.ok(Math.abs(crop.sw/crop.sh-360/640)<1e-12);
});

test("matching aspect ratios keep the full source frame",()=>{
  const crop=getCoverCrop(1280,960,640,480);
  assert.deepEqual(crop,{sx:0,sy:0,sw:1280,sh:960});
});

test("rejects invalid dimensions",()=>{
  assert.throws(()=>getCoverCrop(0,480,640,480),/positive finite/);
  assert.throws(()=>getCoverCrop(640,480,NaN,480),/positive finite/);
});
