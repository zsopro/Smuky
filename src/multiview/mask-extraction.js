export function extractForegroundMask(imageData, options = {}) {
 if(!imageData||!Number.isInteger(imageData.width)||!Number.isInteger(imageData.height)||!imageData.data)throw new TypeError("Expected ImageData-like {width,height,data} input.");
 const {width,height,data}=imageData;if(width<3||height<3||data.length<width*height*4)throw new RangeError("Image is too small or pixel data is incomplete.");
 const threshold=Math.max(0,Math.min(180,Number(options.threshold??46))),alphaThreshold=Number(options.alphaThreshold??12);
 const corners=[[1,1],[width-2,1],[1,height-2],[width-2,height-2]].map(([x,y])=>{const i=(y*width+x)*4;return [data[i],data[i+1],data[i+2]];});
 const isBg=(x,y)=>{const i=(y*width+x)*4;if(data[i+3]<=alphaThreshold)return true;let best=Infinity;for(const c of corners){const dr=data[i]-c[0],dg=data[i+1]-c[1],db=data[i+2]-c[2];best=Math.min(best,Math.sqrt(dr*dr+dg*dg+db*db));}return best<=threshold;};
 const seen=new Uint8Array(width*height),queue=new Int32Array(width*height);let head=0,tail=0;const add=(x,y)=>{const p=y*width+x;if(!seen[p]&&isBg(x,y)){seen[p]=1;queue[tail++]=p;}};
 for(let x=0;x<width;x++){add(x,0);add(x,height-1);}for(let y=1;y<height-1;y++){add(0,y);add(width-1,y);}
 while(head<tail){const p=queue[head++],x=p%width,y=(p/width)|0;if(x>0)add(x-1,y);if(x+1<width)add(x+1,y);if(y>0)add(x,y-1);if(y+1<height)add(x,y+1);}
 const mask=new Uint8Array(width*height);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=y*width+x;if(!seen[p]&&data[p*4+3]>alphaThreshold)mask[p]=1;}
 const isGuideLine=(p)=>{const i=p*4,r=data[i],g=data[i+1],b=data[i+2],chroma=Math.max(r,g,b)-Math.min(r,g,b),luma=(r+g+b)/3;return chroma<38&&luma>48&&luma<232;};
 let removedGuideLinePixels=0;
 for(let y=0;y<height;y++){let n=0;for(let x=0;x<width;x++){const p=y*width+x;if(mask[p]&&isGuideLine(p))n++;}if(n>=width*.52)for(let x=0;x<width;x++){const p=y*width+x;if(mask[p]&&isGuideLine(p)){mask[p]=0;removedGuideLinePixels++;}}}
 for(let x=0;x<width;x++){let n=0;for(let y=0;y<height;y++){const p=y*width+x;if(mask[p]&&isGuideLine(p))n++;}if(n>=height*.52)for(let y=0;y<height;y++){const p=y*width+x;if(mask[p]&&isGuideLine(p)){mask[p]=0;removedGuideLinePixels++;}}}
 let minX=width,minY=height,maxX=-1,maxY=-1,count=0;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){const p=y*width+x;if(mask[p]){count++;minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}}
 if(!count)throw new Error("No foreground found. Lower the background threshold or use a cleaner image.");
 const pad=Math.max(1,Math.round(Math.max(maxX-minX+1,maxY-minY+1)*.012));minX=Math.max(0,minX-pad);minY=Math.max(0,minY-pad);maxX=Math.min(width-1,maxX+pad);maxY=Math.min(height-1,maxY+pad);
 const cw=maxX-minX+1,ch=maxY-minY+1,cropped=new Uint8Array(cw*ch);for(let y=0;y<ch;y++)for(let x=0;x<cw;x++)cropped[y*cw+x]=mask[(y+minY)*width+x+minX];
 return {width:cw,height:ch,mask:cropped,bounds:{x:minX,y:minY,width:cw,height:ch},sourceWidth:width,sourceHeight:height,foregroundRatio:count/(width*height),removedGuideLinePixels};
}
export function sampleMask(mask,u,v){const x=Math.max(0,Math.min(mask.width-1,Math.round(u*(mask.width-1)))),y=Math.max(0,Math.min(mask.height-1,Math.round(v*(mask.height-1))));return mask.mask[y*mask.width+x]===1;}
