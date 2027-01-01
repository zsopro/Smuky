import {inspectCharacterGeometry} from "./geometry-validation.js";

/**
 * Technical acceptance report for imported or generated character assets.
 * This gate checks structure and scale; visual style still requires a human review.
 */
export function inspectCharacterAsset(root,{
  minMeshes=1,
  minTriangles=24,
  maxTriangles=250000,
  minDimension=.05,
  maxDimension=20,
  maxAspectRatio=12,
  requiredPartNames=[]
}={}){
  const geometry=inspectCharacterGeometry(root);
  const errors=[...geometry.errors],warnings=[...geometry.warnings],meshes=[];
  if(!root||typeof root!=="object")return {...geometry,valid:false,errors,warnings,bounds:null,partNames:[]};
  root.updateMatrixWorld?.(true);
  const visit=(node,path="root")=>{
    if(!node)return;
    if(node.geometry)meshes.push({node,path});
    if(Array.isArray(node.children))node.children.forEach((child,i)=>visit(child,path+"/"+(child.name||i)));
  };
  visit(root);
  const partNames=meshes.map(({node})=>String(node.name||"")).filter(Boolean);
  if(meshes.length<minMeshes)errors.push("asset:too-few-meshes");
  if(geometry.triangleCount<minTriangles)errors.push("asset:too-few-triangles");
  if(geometry.triangleCount>maxTriangles)errors.push("asset:triangle-budget-exceeded");
  const missing=requiredPartNames.filter(name=>!partNames.includes(name));
  for(const name of missing)errors.push("asset:required-part-missing:"+name);
  const min=[Infinity,Infinity,Infinity],max=[-Infinity,-Infinity,-Infinity];
  for(const {node} of meshes){
    const p=node.geometry?.attributes?.position;
    if(!p?.array)continue;
    const e=node.matrixWorld?.elements;
    for(let i=0;i<p.count;i++){
      const x=p.array[i*p.itemSize],y=p.array[i*p.itemSize+1],z=p.array[i*p.itemSize+2];
      const wx=e?e[0]*x+e[4]*y+e[8]*z+e[12]:x;
      const wy=e?e[1]*x+e[5]*y+e[9]*z+e[13]:y;
      const wz=e?e[2]*x+e[6]*y+e[10]*z+e[14]:z;
      min[0]=Math.min(min[0],wx);min[1]=Math.min(min[1],wy);min[2]=Math.min(min[2],wz);
      max[0]=Math.max(max[0],wx);max[1]=Math.max(max[1],wy);max[2]=Math.max(max[2],wz);
    }
  }
  let bounds=null;
  if(min.every(Number.isFinite)&&max.every(Number.isFinite)){
    const size=max.map((v,i)=>v-min[i]),largest=Math.max(...size),smallest=Math.min(...size.filter(v=>v>1e-8));
    bounds={min,max,size};
    if(largest>maxDimension)errors.push("asset:dimension-exceeds-limit");
    if(largest<minDimension)errors.push("asset:dimension-below-minimum");
    if(smallest>0&&largest/smallest>maxAspectRatio)warnings.push("asset:extreme-aspect-ratio");
  }else errors.push("asset:bounds-unavailable");
  return {
    valid:errors.length===0,errors,warnings,meshCount:geometry.meshCount,
    vertexCount:geometry.vertexCount,triangleCount:geometry.triangleCount,
    bounds,partNames,missingRequiredParts:missing
  };
}
