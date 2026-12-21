import {inspectCharacterGeometry} from "../core/geometry-validation.js";

function validateGLBContainer(buffer){
 if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<12)throw new TypeError("A complete GLB ArrayBuffer is required");
 const view=new DataView(buffer);
 if(view.getUint32(0,true)!==0x46546c67)throw new TypeError("Invalid GLB magic header");
 if(view.getUint32(4,true)!==2)throw new TypeError("Unsupported GLB version");
 if(view.getUint32(8,true)!==buffer.byteLength)throw new TypeError("GLB declared length does not match the buffer");
}

/** Import a GLB through an injected Three.js GLTFLoader and run the same geometry gate. */
export async function importCharacterGLB(arrayBuffer,{GLTFLoader,validate=true,path=""}={}){
 if(typeof GLTFLoader!=="function")throw new TypeError("GLTFLoader constructor is required");
 validateGLBContainer(arrayBuffer);
 const loader=new GLTFLoader();
 const gltf=await new Promise((resolve,reject)=>{
  try{loader.parse(arrayBuffer,path,resolve,reject);}catch(error){reject(error);}
 });
 if(!gltf?.scene)throw new TypeError("GLTFLoader returned no default scene");
 const report=validate?inspectCharacterGeometry(gltf.scene):null;
 if(report&&!report.valid)throw new Error("Imported character failed geometry validation: "+report.errors.join(", "));
 return {...gltf,report};
}

export async function exportCharacterGLB(root,{GLTFExporter,options={},validate=true}={}){
 if(!options||typeof options!=="object"||Array.isArray(options))throw new TypeError("GLTFExporter options must be an object");
 if(typeof GLTFExporter!=="function")throw new TypeError("GLTFExporter constructor is required");
 const report=validate?inspectCharacterGeometry(root):null;
 if(report&&!report.valid)throw new Error("Character export preflight failed: "+report.errors.join(", "));
 const exporter=new GLTFExporter();
 let result;
 if(typeof exporter.parseAsync==="function")result=await exporter.parseAsync(root,{...options,binary:true});
 else result=await new Promise((resolve,reject)=>exporter.parse(root,resolve,reject,{...options,binary:true}));
 if(!(result instanceof ArrayBuffer))throw new TypeError("GLTFExporter did not return a binary GLB ArrayBuffer");
 validateGLBContainer(result);
 return {arrayBuffer:result,report};
}

export function createGLBBlob(arrayBuffer,BlobConstructor=globalThis.Blob){
 validateGLBContainer(arrayBuffer);
 if(typeof BlobConstructor!=="function")throw new TypeError("Blob constructor is unavailable");
 return new BlobConstructor([arrayBuffer],{type:"model/gltf-binary"});
}
