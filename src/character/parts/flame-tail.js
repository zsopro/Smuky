export function createFlameMantle(T,color,seed=0){
 // A volumetric swept flame plume: broad through the middle, curled at the tip, tapered at both ends.
 const points=[
  [0,-.43,0],[-.16,-.62,.015],[-.42,-.91,0],[-.48,-1.2,-.015],
  [-.28,-1.46,-.02],[.12,-1.58,-.025],[.48,-1.48,-.01],
  [.62,-1.22,.015],[.47,-1.02,.025],[.25,-.94,.035]
 ].map(p=>new T.Vector3(...p));
 const curve=new T.CatmullRomCurve3(points,false,"catmullrom",.45);
 const segments=96,sides=32,frames=curve.computeFrenetFrames(segments,false);
 const positions=[],colors=[],indices=[],base=new T.Color(color);
 const warm=base.clone().lerp(new T.Color(0xff9a32),.62),tip=base.clone().lerp(new T.Color(0xffe6a0),.82);
 const radiusAt=u=>{
  const knots=[[0,.105],[.12,.2],[.3,.34],[.48,.43],[.64,.4],[.78,.29],[.9,.16],[1,.008]];
  for(let k=1;k<knots.length;k++)if(u<=knots[k][0]){
   const [u0,r0]=knots[k-1],[u1,r1]=knots[k],f=(u-u0)/(u1-u0);
   return r0+(r1-r0)*f;
  }
  return .008;
 };
 for(let i=0;i<=segments;i++){
  const u=i/segments,center=curve.getPointAt(u),radius=radiusAt(u),normal=frames.normals[i],binormal=frames.binormals[i];
  for(let j=0;j<=sides;j++){
   const angle=j/sides*Math.PI*2,ca=Math.cos(angle),sa=Math.sin(angle);
   const p=center.clone().addScaledVector(normal,ca*radius).addScaledVector(binormal,sa*radius*.78);
   positions.push(p.x,p.y,p.z);
   const colorMix=Math.max(0,Math.min(1,(u-.48)*1.8+Math.max(0,sa)*.18));
   const col=base.clone().lerp(warm,Math.min(.78,.28+u*.42)).lerp(tip,colorMix*.68);
   colors.push(col.r,col.g,col.b);
  }
 }
 for(let i=0;i<segments;i++)for(let j=0;j<sides;j++){
  const p=i*(sides+1)+j,q=p+sides+1;
  indices.push(p,q,p+1,q,q+1,p+1);
 }
 const geometry=new T.BufferGeometry();
 geometry.setAttribute("position",new T.Float32BufferAttribute(positions,3));
 geometry.setAttribute("color",new T.Float32BufferAttribute(colors,3));
 geometry.setIndex(indices);geometry.computeVertexNormals();
 const material=new T.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.31,metalness:.015,emissive:base,emissiveIntensity:.13,side:T.DoubleSide});
 const mesh=new T.Mesh(geometry,material);mesh.name="smuki-broad-3d-flame-tail";mesh.castShadow=true;mesh.receiveShadow=true;
 const original=positions.slice();
 const update=time=>{
  const attr=geometry.attributes.position;
  for(let i=0;i<=segments;i++){
   const u=i/segments,r=radiusAt(u);
   for(let j=0;j<=sides;j++){
    const idx=i*(sides+1)+j,angle=j/sides*Math.PI*2;
    const wave=Math.sin(time*.82+u*4.4+seed)*(.008+.025*u);
    const pulse=1+Math.sin(time*.68-u*3.1+seed)*.025;
    attr.setXYZ(idx,original[idx*3]+wave*Math.cos(angle),original[idx*3+1]+Math.sin(time*.72+u*3.7+seed)*.012*u,original[idx*3+2]+wave*Math.sin(angle)*.8+(r*(pulse-1))*Math.sin(angle));
   }
  }
  attr.needsUpdate=true;geometry.computeVertexNormals();
 };
 return {mesh,update};
}
