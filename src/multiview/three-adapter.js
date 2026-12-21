export function createThreeMesh(THREE,meshData,options={}){
 if(!THREE?.BufferGeometry||!meshData?.positions||!meshData?.indices)throw new TypeError("Three.js and valid mesh data are required.");
 const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.BufferAttribute(meshData.positions,3));geometry.setAttribute("color",new THREE.BufferAttribute(meshData.colors,3));geometry.setIndex(new THREE.BufferAttribute(meshData.indices,1));geometry.computeVertexNormals();geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:options.roughness??.82,metalness:options.metalness??0,side:THREE.DoubleSide});
 const mesh=new THREE.Mesh(geometry,material);mesh.name=options.name??"MultiViewCharacter";mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}
