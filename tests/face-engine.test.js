import test from "node:test";
import assert from "node:assert/strict";
import { deriveFaceParameters, validateLandmarks } from "../src/character/face-parameters.js";
import { generateFaceVariants } from "../src/character/face-variants.js";
import { createFaceGeometry, createFaceModel, createFaceCandidateModels } from "../src/character/face-mesh.js";

const sample = {
  faceTop:{x:.5,y:.08}, chin:{x:.5,y:.91},
  leftCheek:{x:.18,y:.53}, rightCheek:{x:.82,y:.53},
  leftEyeOuter:{x:.28,y:.37}, leftEyeInner:{x:.43,y:.38},
  rightEyeInner:{x:.57,y:.38}, rightEyeOuter:{x:.72,y:.37},
  leftBrow:{x:.35,y:.29}, rightBrow:{x:.65,y:.29},
  noseTip:{x:.5,y:.59}, noseLeft:{x:.44,y:.55}, noseRight:{x:.56,y:.55},
  mouthLeft:{x:.39,y:.7}, mouthRight:{x:.61,y:.7}, mouthCenter:{x:.5,y:.7}
};

function mockThree() {
  class Vector3 { constructor(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;} }
  class Geometry {
    constructor(...args) { this.args = args; this.attributes = {}; this.userData = {}; }
    setAttribute(name, value) { this.attributes[name] = value; }
    setIndex(value) { this.index = value; }
    computeVertexNormals() { this.normalsComputed = true; }
  }
  class Group {
    constructor() { this.children = []; this.userData = {}; }
    add(child) { this.children.push(child); }
  }
  class Mesh {
    constructor(geometry, material) {
      this.geometry = geometry; this.material = material;
      this.position = { set: (...v) => { this.position.value = v; } };
      this.scale = { set: (...v) => { this.scale.value = v; } };
      this.rotation = { set: (...v) => { this.rotation.value = v; } };
    }
  }
  class Material { constructor(options) { this.options = options; } }
  class Curve { constructor(points) { this.points = points; } }
  class TubeGeometry extends Geometry { constructor(curve, ...args) { super(curve, ...args); } }
  return {
    BufferGeometry: Geometry,
    Float32BufferAttribute: class { constructor(array, size) { this.array = array; this.itemSize = size; } },
    BoxGeometry: Geometry, SphereGeometry: Geometry, CapsuleGeometry: Geometry, TubeGeometry, CatmullRomCurve3: Curve, Vector3, Group, Mesh,
    MeshStandardMaterial: Material
  };
}

test("accepts a complete normalized landmark set", () => {
  assert.equal(validateLandmarks(sample).valid, true);
});
test("derives bounded face parameters", () => {
  const p = deriveFaceParameters(sample);
  for (const [key,value] of Object.entries(p)) { if(key==="featurePoints"){assert.ok(Object.values(value).every(point=>Number.isFinite(point.x)&&Number.isFinite(point.y)));}else assert.ok(Number.isFinite(value)); }
  assert.ok(p.faceWidth >= .48 && p.faceWidth <= 1.05);
  assert.ok(p.eyeWidth >= .12 && p.eyeWidth <= .34);
  assert.ok(p.eyeTilt >= -.22 && p.eyeTilt <= .22);
  assert.ok(p.browAsymmetry >= -.12 && p.browAsymmetry <= .12);
  assert.ok(p.noseBridgeWidth >= .045 && p.noseBridgeWidth <= .22);
  assert.ok(p.noseProjection >= .015 && p.noseProjection <= .16);
  assert.ok(p.smileCurvature >= -.08 && p.smileCurvature <= .12);
});
test("generates four distinct but bounded candidates", () => {
  const variants = generateFaceVariants(sample, 7);
  assert.equal(variants.length, 4);
  assert.equal(new Set(variants.map(v => v.id)).size, 4);
  for (const v of variants) assert.ok(v.parameters.faceWidth >= .48 && v.parameters.faceWidth <= 1.05);
  assert.equal(new Set(variants.map(v => JSON.stringify(v.parameters))).size, 4);
  assert.equal(new Set(variants.map(v => v.parameters.noseProjection)).size, 4);
  assert.equal(new Set(variants.map(v => v.parameters.smileCurvature)).size, 4);
  assert.equal(new Set(variants.map(v => JSON.stringify(v.parameters.featurePoints))).size, 4);
});
test("rejects incomplete landmarks", () => {
  assert.throws(() => deriveFaceParameters({}), /Invalid face landmarks/);
});
test("creates finite indexed head geometry with computed normals", () => {
  const THREE = mockThree();
  const geometry = createFaceGeometry(THREE, deriveFaceParameters(sample), 24);
  assert.ok(geometry.attributes.position.array.every(Number.isFinite));
  assert.ok(geometry.index.every(i => i >= 0 && i < geometry.attributes.position.array.length / 3));
  assert.equal(geometry.normalsComputed, true);
  assert.equal(geometry.userData.sculptedLandmarkSurface,true);
  assert.deepEqual(geometry.index.slice(0,3),[0,1,49]);
});
test("builds a complete stylized face with separate eyes, brows, nose, mouth and ears", () => {
  const THREE = mockThree();
  const model = createFaceModel(THREE, deriveFaceParameters(sample));
  assert.equal(model.children.length, 26);
  assert.equal(model.userData.faceStyle, "smuky-smooth-cartoon");
  assert.ok(model.children.some(part => part.material.options?.color === 0x493326));
  assert.ok(model.children.every(part => part.geometry && part.material));
});

test("nose and mouth landmarks change bridge, tip and smile geometry", () => {
  const baseline = deriveFaceParameters(sample);
  const adjusted = structuredClone(sample);
  adjusted.noseTip.y -= .055;
  adjusted.noseTip.x += .018;
  adjusted.noseLeft.x -= .025;
  adjusted.noseRight.x += .025;
  adjusted.mouthCenter.y += .045;
  const changed = deriveFaceParameters(adjusted);
  assert.notEqual(changed.noseProjection, baseline.noseProjection);
  assert.notEqual(changed.noseBridgeWidth, baseline.noseBridgeWidth);
  assert.notEqual(changed.noseTipHeight, baseline.noseTipHeight);
  assert.notEqual(changed.smileCurvature, baseline.smileCurvature);
});

test("builds four render-ready face candidates with stable identities", () => {
  const THREE = mockThree();
  const variants = generateFaceVariants(sample, 3);
  const models = createFaceCandidateModels(THREE, variants);
  assert.equal(models.length, 4);
  assert.deepEqual(models.map(model => model.name), variants.map(variant => variant.id));
  assert.equal(new Set(models.map(model => JSON.stringify(model.userData.faceParameters))).size, 4);
  assert.throws(() => createFaceCandidateModels(THREE, variants.slice(0, 3)), /Exactly four/);
});

test("eye width, eye-line tilt and brow asymmetry respond to adjusted landmarks", () => {
  const baseline = deriveFaceParameters(sample);
  const adjusted = structuredClone(sample);
  adjusted.leftEyeOuter.x -= .035;
  adjusted.rightEyeOuter.x += .035;
  adjusted.rightEyeInner.y += .035;
  adjusted.rightBrow.y += .025;
  const changed = deriveFaceParameters(adjusted);
  assert.notEqual(changed.eyeWidth, baseline.eyeWidth);
  assert.notEqual(changed.eyeTilt, baseline.eyeTilt);
  assert.notEqual(changed.browAsymmetry, baseline.browAsymmetry);
});

test("measured feature coordinates remain attached to derived face parameters",()=>{
 const p=deriveFaceParameters(sample);
 const close=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
 close(p.featurePoints.leftEyeOuter.x,(sample.leftEyeOuter.x-.5)/.64);
 close(p.featurePoints.leftEyeOuter.y,(sample.leftEyeOuter.y-sample.faceTop.y)/.83);
 close(p.featurePoints.noseTip.x,0);
 close(p.featurePoints.noseTip.y,(sample.noseTip.y-sample.faceTop.y)/.83);
 assert.ok(Object.values(p.featurePoints).every(point=>point.x>=-.65&&point.x<=.65&&point.y>=0&&point.y<=1));
});

test("fused multi-view depth samples measurably alter the 3D face surface",()=>{
 const THREE=mockThree(),base=deriveFaceParameters(sample);
 const plain=createFaceGeometry(THREE,base,24);
 const fused=createFaceGeometry(THREE,{...base,multiViewSurface:[{x:0,y:0,z:.6,confidence:1}]},24);
 const a=plain.attributes.position.array,b=fused.attributes.position.array;
 assert.ok(b.some((value,index)=>Math.abs(value-a[index])>1e-5));
 assert.ok(b.every(Number.isFinite));
});


test("facial hair styles create separate geometry and retain their profile setting",()=>{
 const THREE=mockThree(),base=deriveFaceParameters(sample);
 const clean=createFaceModel(THREE,base);
 const moustache=createFaceModel(THREE,{...base,facialHairStyle:"moustache"});
 const full=createFaceModel(THREE,{...base,facialHairStyle:"full"});
 assert.equal(clean.userData.facialHairStyle,"none");
 assert.equal(moustache.userData.facialHairStyle,"moustache");
 assert.equal(full.userData.facialHairStyle,"full");
 assert.ok(moustache.children.length>clean.children.length);
 assert.ok(full.children.length>moustache.children.length);
});
