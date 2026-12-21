/**
 * Renderer-injected geometry primitives shared by all Smuky character builders.
 * Coordinates use Y-up; character faces conventionally point toward +Z.
 */
export function createEllipsoid(THREE,parent,material,position,scale,name=""){
 const mesh=new THREE.Mesh(new THREE.SphereGeometry(1,24,18),material);
 mesh.position.set(...position);mesh.scale.set(...scale);mesh.name=name;
 mesh.castShadow=true;mesh.receiveShadow=true;
 parent?.add(mesh);return mesh;
}

export function createTubeMesh(THREE,points,radius,material,{segments=24,sides=8,name=""}={}){
 if(!Array.isArray(points)||points.length<2||points.some(p=>!Array.isArray(p)||p.length!==3||p.some(v=>!Number.isFinite(v))))throw new TypeError("A tube requires at least two finite XYZ points.");
 if(!Number.isFinite(radius)||radius<=0)throw new RangeError("Tube radius must be positive.");
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const mesh=new THREE.Mesh(new THREE.TubeGeometry(curve,segments,radius,sides,false),material);
 mesh.name=name;mesh.castShadow=true;mesh.receiveShadow=true;return mesh;
}

export function createTaperedFlameLock(THREE,parent,points,material,{radius=.14,segments=36,sides=12,depthRatio=.58,taperExponent=.72,start=.08,span=.88,endScale=.82,name="tapered-flame-lock"}={}){
 if(!Array.isArray(points)||points.length<2||points.some(p=>!Array.isArray(p)||p.length!==3||p.some(v=>!Number.isFinite(v))))throw new TypeError("A flame lock requires at least two finite XYZ points.");
 if(!Number.isFinite(radius)||radius<=0)throw new RangeError("Flame-lock radius must be positive.");
 const curve=new THREE.CatmullRomCurve3(points.map(p=>new THREE.Vector3(...p)));
 const frames=curve.computeFrenetFrames(segments,false),positions=[],indices=[];
 for(let i=0;i<=segments;i++){
  const u=i/segments,center=curve.getPointAt(u),taper=Math.pow(Math.max(.025,Math.sin(Math.PI*(start+u*span))),taperExponent)*(1-(1-endScale)*u),r=radius*taper;
  for(let j=0;j<=sides;j++){
   const a=j/sides*Math.PI*2,p=center.clone().addScaledVector(frames.normals[i],Math.cos(a)*r).addScaledVector(frames.binormals[i],Math.sin(a)*r*depthRatio);
   positions.push(p.x,p.y,p.z);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){const p=i*(sides+1)+j,q=p+sides+1;indices.push(p,q,p+1,q,q+1,p+1);}
 const geometry=new THREE.BufferGeometry();geometry.setAttribute("position",new THREE.Float32BufferAttribute(positions,3));geometry.setIndex(indices);geometry.computeVertexNormals();
 const mesh=new THREE.Mesh(geometry,material);mesh.castShadow=true;mesh.receiveShadow=true;mesh.name=name;parent?.add(mesh);return mesh;
}
