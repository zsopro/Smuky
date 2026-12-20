import test from "node:test";
import assert from "node:assert/strict";
import { getCaptureFrameDimensions } from "../src/capture/frame-dimensions.js";

test("keeps the complete source aspect ratio when scaling",()=>{
 assert.deepEqual(getCaptureFrameDimensions(720,1280),{width:720,height:1280});
 assert.deepEqual(getCaptureFrameDimensions(720,1280,240),{width:135,height:240});
});
test("does not upscale a smaller frame",()=>{
 assert.deepEqual(getCaptureFrameDimensions(320,240,640),{width:320,height:240});
});
test("rejects invalid source dimensions",()=>{
 assert.throws(()=>getCaptureFrameDimensions(0,240),/positive finite values/);
});
