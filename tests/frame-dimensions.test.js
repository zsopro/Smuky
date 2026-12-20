import test from "node:test";
import assert from "node:assert/strict";
import { getCaptureFrameDimensions } from "../src/capture/frame-dimensions.js";
test("preserves complete source aspect ratio",()=>assert.deepEqual(getCaptureFrameDimensions(720,1280,240),{width:135,height:240}));
test("does not upscale",()=>assert.deepEqual(getCaptureFrameDimensions(320,240,640),{width:320,height:240}));
test("rejects invalid dimensions",()=>assert.throws(()=>getCaptureFrameDimensions(0,240),/positive finite values/));
