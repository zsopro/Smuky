import {sampleMask} from "./mask-extraction.js";
function sampleColor(image,mask,u,v,fallback=[.48,.34,.25]){
 if(!image?.data||!mask?.bounds)return fallback;
 const b=mask.bounds,x=Math.max(0,Math.min(image.width-1,Math.round(b.x+Math.max(0,Math.min(1,u))*(b.width-1)))),y=Math.max(0,Math.min(image.height-1,Math.round(b.y+Math.max(0,Math.min(1,1-v))*(b.height-1)))),p=(y*image.width+x)*4;
 return [image.data[p]/255,image.data[p+1]/255,image.data[p+2]/255];
}
function faceColor(face,gx,gy,gz,dims,refs){
 const u=gx/dims.x,v=gy/dims.y,w=gz/dims.z;
 if(face.view==="front")return sampleColor(refs.frontImage,refs.frontMask,u,v);
 if(face.view==="back")return refs.backImage?sampleColor(refs.backImage,refs.backMask,1-u,v):[.48,.34,.25];
 if(face.view==="side")return sampleColor(refs.sideImage,refs.sideMask,face.d[0]<0?1-w:w,v);
 return sampleColor(refs.sideImage,refs.sideMask,w,v);
}
export function buildVisualHull({frontMask,sideMask,backMask=null,threeQuarterMask=null,threeQuarterAngle=45,threeQuarterDirection=1,frontImage,sideImage=null,backImage=null,resolution=72,depthScale=.72}){
 if(!frontMask||!sideMask||!frontImage)throw new TypeError("Front mask, side mask, and front image are required.");
 const nx=Math.max(24,Math.min(128,Math.round(resolution))),width=2,height=width*(frontMask.height/frontMask.width),depth=height*(sideMask.width/sideMask.height)*Math.max(.35,Math.min(1.2,depthScale)),ny=Math.max(24,Math.min(256,Math.round(nx*height/width))),nz=Math.max(12,Math.min(192,Math.round(nx*depth/width))),dims={x:nx,y:ny,z:nz,width,height,depth},occ=new Uint8Array(nx*ny*nz),at=(x,y,z)=>x+nx*(y+ny*z),angle=Math.max(15,Math.min(75,threeQuarterAngle))*Math.PI/180,ca=Math.cos(angle),sa=Math.sin(angle),halfWidth=width/2,halfDepth=depth/2,extent=Math.abs(ca)*halfWidth+Math.abs(sa)*halfDepth,dir=threeQuarterDirection<0?-1:1;
 let occupied=0;
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){const v=1-(y+.5)/ny;for(let x=0;x<nx;x++){const u=(x+.5)/nx,xn=u*width-halfWidth,zn=(z+.5)/nz*depth-halfDepth,q=.5+(xn*ca+zn*dir*sa)/(2*extent);if(sampleMask(frontMask,u,v)&&(!backMask||sampleMask(backMask,1-u,v))&&sampleMask(sideMask,(z+.5)/nz,v)&&(!threeQuarterMask||sampleMask(threeQuarterMask,q,v))){occ[at(x,y,z)]=1;occupied++;}}}
 if(occupied<80)throw new Error("The silhouettes do not overlap enough to form a model. Check the image scale, camera direction, and background threshold.");
 const positions=[],colors=[],indices=[],faces=[
 {d:[-1,0,0],view:"side",c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},{d:[1,0,0],view:"side",c:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
 {d:[0,-1,0],view:"cap",c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},{d:[0,1,0],view:"cap",c:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
 {d:[0,0,-1],view:"back",c:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]},{d:[0,0,1],view:"front",c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]}];
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){if(!occ[at(x,y,z)])continue;for(const f of faces){const xx=x+f.d[0],yy=y+f.d[1],zz=z+f.d[2];if(xx>=0&&xx<nx&&yy>=0&&yy<ny&&zz>=0&&zz<nz&&occ[at(xx,yy,zz)])continue;const base=positions.length/3;for(const [cx,cy,cz] of f.c){const gx=x+cx,gy=y+cy,gz=z+cz;positions.push((gx/dims.x-.5)*dims.width,gy/dims.y*dims.height,(gz/dims.z-.5)*dims.depth);colors.push(...faceColor(f,gx,gy,gz,dims,{frontImage,frontMask,sideImage,sideMask,backImage,backMask}));}indices.push(base,base+1,base+2,base,base+2,base+3);}}
 return {positions:new Float32Array(positions),colors:new Float32Array(colors),indices:new Uint32Array(indices),stats:{resolution:{x:nx,y:ny,z:nz},occupiedVoxels:occupied,vertices:positions.length/3,triangles:indices.length/3,foregroundVolumeRatio:occupied/(nx*ny*nz),dimensions:{width:dims.width,height:dims.height,depth:dims.depth},projectionColors:{front:!!frontImage,back:!!backImage,side:!!sideImage},surfaceRepresentation:"face-projected-voxel-shell"}};
}
