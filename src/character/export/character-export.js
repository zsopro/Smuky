import {inspectCharacterGeometry} from "../core/geometry-validation.js";

/**
 * Export a composed character to binary glTF (GLB).
 * Inject GLTFExporter from three/examples/jsm/exporters/GLTFExporter.js so this
 * package does not pin a Three.js version or import a viewer/runtime.
 */
export async function exportCharacterGLB(root,{GLTFExporter,options={},validate=true}={}){
 if(typeof GLTFExporter!=="function")throw new TypeError("GLTFExporter constructor is required");
 const report=validate?inspectCharacterGeometry(root):null;
 if(report&&!report.valid)throw new Error("Character export preflight failed: "+report.errors.join(", "));
 const exporter=new GLTFExporter();
 let result;
 if(typeof exporter.parseAsync==="function"){
  result=await exporter.parseAsync(root,{binary:true,...options});
 }else{
  result=await new Promise((resolve,reject)=>exporter.parse(root,resolve,reject,{binary:true,...options}));
 }
 if(!(result instanceof ArrayBuffer))throw new TypeError("GLTFExporter did not return a binary GLB ArrayBuffer");
 return {arrayBuffer:result,report};
}

/** Create a portable Blob without triggering browser downloads or DOM side effects. */
export function createGLBBlob(arrayBuffer,BlobConstructor=globalThis.Blob){
 if(!(arrayBuffer instanceof ArrayBuffer))throw new TypeError("arrayBuffer is required");
 if(typeof BlobConstructor!=="function")throw new TypeError("Blob constructor is unavailable");
 return new BlobConstructor([arrayBuffer],{type:"model/gltf-binary"});
}
