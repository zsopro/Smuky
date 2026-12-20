import test from 'node:test';
import assert from 'node:assert/strict';
import { suggestFaceLandmarks } from '../src/image/landmark-suggestions.js';

function portrait(width=160,height=200){
 const data=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const dx=(x-width/2)/(width*.29),dy=(y-height*.48)/(height*.36);
  const i=(y*width+x)*4;
  if(dx*dx+dy*dy<1){data[i]=218;data[i+1]=164;data[i+2]=128;data[i+3]=255;}
  else{data[i]=32;data[i+1]=38;data[i+2]=48;data[i+3]=255;}
 }
 for(const [cx,cy,rx,ry] of [[58,90,6,3],[102,90,6,3],[80,130,8,2]])
  for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){const i=(y*width+x)*4;data[i]=25;data[i+1]=20;data[i+2]=18;}
 return {data,width,height};
}
test('returns a clear unavailable result when no face-like region exists',()=>{
 const data=new Uint8ClampedArray(64*64*4);
 for(let i=0;i<data.length;i+=4){data[i]=20;data[i+1]=25;data[i+2]=30;data[i+3]=255;}
 assert.equal(suggestFaceLandmarks({data,width:64,height:64}).available,false);
});
test('anchors all 16 initial points to the detected face box, not fixed image coordinates',()=>{
 const image=portrait(),result=suggestFaceLandmarks(image);
 assert.equal(result.available,true);
 assert.equal(Object.keys(result.landmarks).length,16);
 const b=result.detection.faceBox;
 for(const p of Object.values(result.landmarks)){
  assert.ok(p.x>=b.x-1e-6&&p.x<=b.x+b.width+1e-6);
  assert.ok(p.y>=b.y-1e-6&&p.y<=b.y+b.height+1e-6);
 }
 assert.ok(result.landmarks.leftEyeOuter.x<result.landmarks.rightEyeOuter.x);
 assert.ok(result.landmarks.noseTip.x>.45&&result.landmarks.noseTip.x<.55);
});

test('uses detected eye and mouth image cues instead of only fixed template ratios',()=>{
 const result=suggestFaceLandmarks(portrait());
 assert.equal(result.diagnostics.cuesUsed.leftEye,true);
 assert.equal(result.diagnostics.cuesUsed.rightEye,true);
 assert.equal(result.diagnostics.cuesUsed.mouth,true);
 const b=result.detection.faceBox;
 const mouthY=(result.landmarks.mouthCenter.y-b.y)/b.height;
 assert.ok(mouthY>.65&&mouthY<.82);
 assert.ok(result.landmarks.leftEyeOuter.x<result.landmarks.rightEyeOuter.x);
});
