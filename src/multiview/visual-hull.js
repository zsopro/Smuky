import {sampleMask} from "./mask-extraction.js";
function vertex(map,positions,colors,gx,gy,gz,dims,image,frontMask){
 const key=gx+","+gy+","+gz;if(map.has(key))return map.get(key);const id=positions.length/3;positions.push((gx/dims.x-.5)*2,gy/dims.y,(gz/dims.z-.5)*dims.depth);
 const u=Math.max(0,Math.min(1,gx/dims.x)),v=Math.max(0,Math.min(1,1-gy/dims.y)),b=frontMask.bounds;
 const sx=Math.max(0,Math.min(image.width-1,Math.round(b.x+u*(b.width-1)))),sy=Math.max(0,Math.min(image.height-1,Math.round(b.y+v*(b.height-1)))),p=(sy*image.width+sx)*4;
 colors.push(image.data[p]/255,image.data[p+1]/255,image.data[p+2]/255);map.set(key,id);return id;
}
export function buildVisualHull({frontMask,sideMask,backMask=null,threeQuarterMask=null,threeQuarterAngle=45,threeQuarterDirection=1,frontImage,resolution=72,depthScale=.72}){
 if(!frontMask||!sideMask||!frontImage)throw new TypeError("Front mask, side mask, and front image are required.");
 const nx=Math.max(24,Math.min(128,Math.round(resolution))),ny=Math.round(nx*1.48),nz=Math.round(nx*depthScale),dims={x:nx,y:ny,z:nz,depth:1.15},occ=new Uint8Array(nx*ny*nz),at=(x,y,z)=>x+nx*(y+ny*z),angle=Math.max(15,Math.min(75,threeQuarterAngle))*Math.PI/180,ca=Math.cos(angle),sa=Math.sin(angle),extent=(ca+sa)*.5,dir=threeQuarterDirection<0?-1:1;let occupied=0;
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++){const v=1-(y+.5)/ny;for(let x=0;x<nx;x++){const u=(x+.5)/nx,xn=u-.5,zn=(z+.5)/nz-.5,q=.5+(xn*ca+zn*dir*sa)/(2*extent);if(sampleMask(frontMask,u,v)&&(!backMask||sampleMask(backMask,1-u,v))&&sampleMask(sideMask,(z+.5)/nz,v)&&(!threeQuarterMask||sampleMask(threeQuarterMask,q,v))){occ[at(x,y,z)]=1;occupied++;}}}
 if(occupied<80)throw new Error("The silhouettes do not overlap enough to form a model. Check the image scale, camera direction, and background threshold.");
 const positions=[],colors=[],indices=[],map=new Map(),faces=[
 {d:[-1,0,0],c:[[0,0,0],[0,0,1],[0,1,1],[0,1,0]]},{d:[1,0,0],c:[[1,0,0],[1,1,0],[1,1,1],[1,0,1]]},
 {d:[0,-1,0],c:[[0,0,0],[1,0,0],[1,0,1],[0,0,1]]},{d:[0,1,0],c:[[0,1,0],[0,1,1],[1,1,1],[1,1,0]]},
 {d:[0,0,-1],c:[[0,0,0],[0,1,0],[1,1,0],[1,0,0]]},{d:[0,0,1],c:[[0,0,1],[1,0,1],[1,1,1],[0,1,1]]}];
 for(let z=0;z<nz;z++)for(let y=0;y<ny;y++)for(let x=0;x<nx;x++){if(!occ[at(x,y,z)])continue;for(const f of faces){const xx=x+f.d[0],yy=y+f.d[1],zz=z+f.d[2];if(xx>=0&&xx<nx&&yy>=0&&yy<ny&&zz>=0&&zz<nz&&occ[at(xx,yy,zz)])continue;const ids=f.c.map(([cx,cy,cz])=>vertex(map,positions,colors,x+cx,y+cy,z+cz,dims,frontImage,frontMask));indices.push(ids[0],ids[1],ids[2],ids[0],ids[2],ids[3]);}}
 return {positions:new Float32Array(positions),colors:new Float32Array(colors),indices:new Uint32Array(indices),stats:{resolution:{x:nx,y:ny,z:nz},occupiedVoxels:occupied,vertices:positions.length/3,triangles:indices.length/3,foregroundVolumeRatio:occupied/(nx*ny*nz),dimensions:{width:2,height:1,depth:dims.depth}}};
}
