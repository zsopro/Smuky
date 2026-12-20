import test from "node:test";
import assert from "node:assert/strict";
import { analyzeFaceRegion } from "../src/image/face-landmarks.js";

function makePortrait(width=100,height=120){
  const data=new Uint8ClampedArray(width*height*4);
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
    const dx=(x-width/2)/(width*.31),dy=(y-height*.48)/(height*.39);
    if(dx*dx+dy*dy<1){
      const i=(y*width+x)*4;data[i]=218;data[i+1]=164;data[i+2]=128;data[i+3]=255;
    }else{
      const i=(y*width+x)*4;data[i]=32;data[i+1]=38;data[i+2]=48;data[i+3]=255;
    }
  }
  // Dark eye-region and mouth cues inside the synthetic face silhouette.
  for(const [cx,cy,rx,ry] of [[37,48,5,3],[63,48,5,3],[50,78,8,2]]){
    for(let y=cy-ry;y<=cy+ry;y++)for(let x=cx-rx;x<=cx+rx;x++){
      const i=(y*width+x)*4;data[i]=35;data[i+1]=28;data[i+2]=25;
    }
  }
  return {data,width,height};
}

test("rejects malformed image data",()=>{
  assert.throws(()=>analyzeFaceRegion(null),/ImageData/);
  assert.throws(()=>analyzeFaceRegion({data:new Uint8ClampedArray(4),width:8,height:8}),/ImageData/);
});

test("returns no face region for a uniform background",()=>{
  const data=new Uint8ClampedArray(32*32*4);
  for(let i=0;i<data.length;i+=4){data[i]=30;data[i+1]=35;data[i+2]=45;data[i+3]=255;}
  assert.equal(analyzeFaceRegion({data,width:32,height:32}),null);
});

test("finds a skin-like connected region and proposes feature cues",()=>{
  const result=analyzeFaceRegion(makePortrait());
  assert.ok(result);
  assert.ok(result.faceBox.width>0.3&&result.faceBox.width<0.8);
  assert.ok(result.faceBox.height>0.4&&result.faceBox.height<0.9);
  assert.ok(result.center.x>0.4&&result.center.x<0.6);
  assert.ok(result.cues.leftEye.candidate);
  assert.ok(result.cues.rightEye.candidate);
  assert.ok(result.cues.mouth.candidate);
  assert.ok(result.confidence>=0&&result.confidence<=1);
});
