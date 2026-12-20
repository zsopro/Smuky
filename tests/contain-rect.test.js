import test from "node:test";
import assert from "node:assert/strict";
import { getContainRect } from "../src/capture/contain-rect.js";

test("centers a portrait source inside a landscape preview without cropping",()=>{
 assert.deepEqual(getContainRect(440,330,720,1280),{left:127.1875,top:0,width:185.625,height:330});
});
test("centers a landscape source inside a portrait preview without cropping",()=>{
 assert.deepEqual(getContainRect(330,440,1280,720),{left:0,top:127.1875,width:330,height:185.625});
});
test("uses the full preview when source and container ratios match",()=>{
 assert.deepEqual(getContainRect(640,480,1280,960),{left:0,top:0,width:640,height:480});
});
test("rejects invalid dimensions",()=>{
 assert.throws(()=>getContainRect(0,480,1280,720),/positive finite values/);
});
