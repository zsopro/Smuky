import test from "node:test";
import assert from "node:assert/strict";
import { pointerToImageCoordinates } from "../src/capture/image-coordinates.js";

test("maps pointer against the displayed image rectangle, not its wider wrapper",()=>{
 const rect={left:120,top:40,width:240,height:360};
 assert.deepEqual(pointerToImageCoordinates(240,220,rect),{x:.5,y:.5});
 assert.deepEqual(pointerToImageCoordinates(120,40,rect),{x:0,y:0});
 assert.deepEqual(pointerToImageCoordinates(500,500,rect),{x:1,y:1});
});
test("rejects zero-sized or invalid image rectangles",()=>{
 assert.throws(()=>pointerToImageCoordinates(1,1,{left:0,top:0,width:0,height:10}),/valid displayed image rectangle/);
});
