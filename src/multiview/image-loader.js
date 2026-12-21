export function loadImageFile(file){
 if(!file||!file.type?.startsWith("image/"))return Promise.reject(new TypeError("Please choose an image file."));
 return new Promise((resolve,reject)=>{const url=URL.createObjectURL(file),img=new Image();img.onload=()=>{URL.revokeObjectURL(url);const canvas=document.createElement("canvas");canvas.width=img.naturalWidth;canvas.height=img.naturalHeight;const ctx=canvas.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0);try{resolve({width:canvas.width,height:canvas.height,data:ctx.getImageData(0,0,canvas.width,canvas.height).data});}catch(e){reject(e);}};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("The selected image could not be decoded."));};img.src=url;});
}
