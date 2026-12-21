import test from "node:test";
import assert from "node:assert/strict";
import { analyzeCapture } from "../src/image/quality-analysis.js";
function image(width,height,pixel){const data=new Uint8ClampedArray(width*height*4);for(let y=0;y<height;y++)for(let x=0;x<width;x++){const v=pixel(x,y);const i=(y*width+x)*4;data[i]=data[i+1]=data[i+2]=v;data[i+3]=255;}return {data,width,height};}
test("rejects a flat blurred frame and requests a new photo",()=>{
 const result=analyzeCapture(image(96,96,()=>128));
 assert.equal(result.passed,false);
 assert.ok(result.feedback.some(x=>x.includes("elmosódott")));
});
test("accepts a sharp, adequately lit high-contrast frame",()=>{
 const result=analyzeCapture(image(96,96,(x,y)=>((Math.floor(x/3)+Math.floor(y/3))%2?220:45)));
 assert.equal(result.passed,true);
});
test("rejects invalid image data",()=>assert.throws(()=>analyzeCapture({width:2,height:2,data:new Uint8Array(2)}),/ImageData/));
