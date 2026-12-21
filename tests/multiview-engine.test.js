import test from "node:test";import assert from "node:assert/strict";
import {extractForegroundMask,sampleMask} from "../src/multiview/mask-extraction.js";
import {buildVisualHull} from "../src/multiview/visual-hull.js";
import {generateCharacter,analyzeReferences} from "../src/multiview/engine.js";
function image(w,h,draw){const data=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=(y*w+x)*4;data[i]=245;data[i+1]=240;data[i+2]=250;data[i+3]=255;}draw?.((x,y,r,g,b,a=255)=>{const i=(y*w+x)*4;data[i]=r;data[i+1]=g;data[i+2]=b;data[i+3]=a;});return {width:w,height:h,data};}
function silhouette(w=40,h=60,wide=18){return image(w,h,put=>{for(let y=5;y<h-5;y++)for(let x=(w-wide)>>1;x<(w+wide)>>1;x++)put(x,y,220,70,30);});}
test("extracts border-connected background and crops foreground",()=>{const im=silhouette(),m=extractForegroundMask(im,{threshold:30});assert.ok(m.width<im.width&&m.height<im.height);assert.equal(sampleMask(m,.5,.5),true);assert.equal(sampleMask(m,0,0),false);});
test("rejects images without foreground",()=>assert.throws(()=>extractForegroundMask(image(20,20),{threshold:30}),/No foreground/));
test("visual hull produces indexed surface geometry",()=>{const f=extractForegroundMask(silhouette(48,72,24),{threshold:30}),s=extractForegroundMask(silhouette(48,72,16),{threshold:30}),r=buildVisualHull({frontMask:f,sideMask:s,frontImage:silhouette(48,72,24),resolution:32});assert.ok(r.positions.length&&r.indices.length&&r.stats.occupiedVoxels&&r.stats.triangles&&r.stats.foregroundVolumeRatio<1);});
test("engine requires front and side",()=>assert.throws(()=>analyzeReferences({front:silhouette()}),/required/));
test("same references produce deterministic geometry",()=>{const front=silhouette(48,72,24),side=silhouette(48,72,16),a=generateCharacter({front,side,resolution:28,threshold:30}),b=generateCharacter({front,side,resolution:28,threshold:30});assert.equal(a.mesh.stats.occupiedVoxels,b.mesh.stats.occupiedVoxels);assert.deepEqual(Array.from(a.mesh.indices),Array.from(b.mesh.indices));});
