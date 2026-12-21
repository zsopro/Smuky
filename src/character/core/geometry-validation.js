/**
 * Lightweight, renderer-independent geometry preflight for character assets.
 * Works with Three.js BufferGeometry and deliberately avoids mutating meshes.
 */
export function inspectCharacterGeometry(root,{minTriangleArea=1e-10}={}){
 const meshes=[];
 if(!root||typeof root!=="object")return {valid:false,errors:["root:required"],warnings:[],meshCount:0,vertexCount:0,triangleCount:0};
 const visit=(node,path="root")=>{
  if(!node)return;
  if(node.geometry)meshes.push({node,path});
  if(Array.isArray(node.children))node.children.forEach((child,i)=>visit(child,path+"/"+(child.name||i)));
 };
 visit(root);
 const errors=[],warnings=[];
 let vertexCount=0,triangleCount=0;
 if(!meshes.length)errors.push("geometry:no-meshes");
 for(const {node,path} of meshes){
  const g=node.geometry,p=g?.attributes?.position;
  if(!p||!p.array||!Number.isInteger(p.itemSize)||p.itemSize<3){errors.push(path+":position-attribute-missing");continue;}
  const count=Number.isInteger(p.count)?p.count:Math.floor(p.array.length/p.itemSize);
  vertexCount+=count;
  if(count<3)errors.push(path+":too-few-vertices");
  for(let i=0;i<count*p.itemSize;i++)if(!Number.isFinite(p.array[i])){errors.push(path+":non-finite-position");break;}
  const idx=g.index?.array??g.index;
  const indexCount=idx?.length??count;
  if(indexCount%3!==0)errors.push(path+":triangle-index-count-not-divisible-by-3");
  const triCount=Math.floor(indexCount/3);triangleCount+=triCount;
  for(let i=0;i<indexCount;i++){
   const vi=idx?idx[i]:i;
   if(!Number.isInteger(vi)||vi<0||vi>=count){errors.push(path+":index-out-of-range");break;}
  }
  if(!errors.some(e=>e.startsWith(path+":"))){
   for(let t=0;t<triCount;t++){
    const a=idx?idx[t*3]:t*3,b=idx?idx[t*3+1]:t*3+1,c=idx?idx[t*3+2]:t*3+2;
    const at=a*p.itemSize,bt=b*p.itemSize,ct=c*p.itemSize;
    const abx=p.array[bt]-p.array[at],aby=p.array[bt+1]-p.array[at+1],abz=p.array[bt+2]-p.array[at+2];
    const acx=p.array[ct]-p.array[at],acy=p.array[ct+1]-p.array[at+1],acz=p.array[ct+2]-p.array[at+2];
    const cx=aby*acz-abz*acy,cy=abz*acx-abx*acz,cz=abx*acy-aby*acx;
    const area2=Math.hypot(cx,cy,cz);
    if(!Number.isFinite(area2)||area2<=minTriangleArea){warnings.push(path+":degenerate-triangle");break;}
   }
  }
  if(!node.material)warnings.push(path+":material-missing");
 }
 return {valid:errors.length===0,errors,warnings,meshCount:meshes.length,vertexCount,triangleCount};
}
