/**
 * Shared material factories for procedural Smuky characters.
 * Three.js is injected by the caller so this module remains renderer-version agnostic.
 */
export function createStandardMaterial(THREE,color,roughness=.8,options={}){
 if(!THREE?.MeshStandardMaterial)throw new TypeError("A Three.js namespace is required.");
 if(!Number.isInteger(color)||color<0||color>0xffffff)throw new TypeError("Material color must be a 24-bit integer hex value.");
 if(!Number.isFinite(roughness)||roughness<0||roughness>1)throw new RangeError("Roughness must be between 0 and 1.");
 return new THREE.MeshStandardMaterial({color,roughness,...options});
}
