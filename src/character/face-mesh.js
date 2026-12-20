/**
 * Renderer adapter for the reusable, stylized face engine.
 * Coordinates: Y is up and the front of the face points toward +Z.
 * Three.js is injected; no renderer dependency leaks into the character core.
 */

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export function createFaceGeometry(THREE, parameters, segments = 48) {
  const rows = Math.max(12, Math.trunc(segments));
  const cols = rows * 2;
  const positions = [];
  const uvs = [];
  const indices = [];
  const width = 0.72 * parameters.faceWidth;
  const height = 1.05 * parameters.faceHeight;
  for (let y = 0; y <= rows; y++) {
    const v = y / rows;
    const vertical = (v - 0.5) * 2;
    for (let x = 0; x <= cols; x++) {
      const u = x / cols;
      const angle = (u - 0.5) * Math.PI * 2;
      const taper = 1 - 0.22 * Math.max(0, -vertical) - 0.08 * Math.max(0, vertical);
      const cheekBoost = 0.055 * Math.exp(-Math.pow((vertical + 0.08) / 0.22, 2));
      const jawTaper = vertical < -0.2 ? 1 - Math.abs(vertical + 0.2) * 0.32 : 1;
      const rx = width * (taper + cheekBoost) * jawTaper;
      const depthScale=parameters.headDepth??1;
      const chinDepth=parameters.chinProjection3D??0.28;
      const foreheadDepth=parameters.foreheadProjection3D??0.68;
      const jawDepth=parameters.jawDepth3D??0.43;
      const lowerFace=clamp((-vertical+.05)/1.05,0,1);
      const upperFace=clamp((vertical+.05)/1.05,0,1);
      const profileShape=1+(chinDepth-.28)*.16*lowerFace+(foreheadDepth-.68)*.1*upperFace+(jawDepth-.43)*.08*lowerFace;
      const zDepth = 0.52 * depthScale * profileShape * (1 - 0.12 * Math.abs(vertical));
      positions.push(Math.sin(angle) * rx, vertical * height * 0.5, Math.cos(angle) * zDepth);
      uvs.push(u, 1 - v);
    }
  }
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      const a = y * (cols + 1) + x;
      const b = a + cols + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.userData.faceParameters = { ...parameters };
  return geometry;
}

function material(THREE, supplied, color) {
  return supplied ?? new THREE.MeshStandardMaterial({ color, roughness: 0.82 });
}

function addPart(THREE, group, geometry, mat, position, scale) {
  const part = new THREE.Mesh(geometry, mat);
  part.position.set(...position);
  if (scale) part.scale.set(...scale);
  group.add(part);
  return part;
}

/**
 * Builds a complete, readable cartoon face from measured parameters.
 * Materials can be supplied by the appearance engine; defaults are neutral.
 */
export function createFaceModel(THREE, parameters, materials = {}, segments = 48) {
  const p = parameters;
  const group = new THREE.Group();
  const skin = material(THREE, materials.skin, 0xf1c9a5);
  const hair = material(THREE, materials.hair, 0x493326);
  const eyeWhite = material(THREE, materials.eyeWhite, 0xfffdf7);
  const iris = material(THREE, materials.iris, 0x4b7180);
  const pupil = material(THREE, materials.pupil, 0x20242a);
  const brow = material(THREE, materials.brow, 0x493326);
  const mouth = material(THREE, materials.mouth, 0x8c4c48);

  const head = new THREE.Mesh(createFaceGeometry(THREE, p, segments), skin);
  head.name = "face-base";
  group.add(head);

  const faceWidth = 0.72 * p.faceWidth;
  const faceHeight = 1.05 * p.faceHeight;
  const eyeY = faceHeight * (0.5 - p.eyeLevel);
  const eyeX = faceWidth * p.eyeSpacing * 0.5;
  const eyeW = clamp(faceWidth * 0.22, 0.105, 0.19);
  const eyeH = clamp(faceHeight * 0.19, 0.12, 0.2);
  const eyeZ = 0.505;

  for (const side of [-1, 1]) {
    const x = side * eyeX;
    addPart(THREE, group, new THREE.BoxGeometry(eyeW, eyeH, 0.075), eyeWhite, [x, eyeY, eyeZ]);
    addPart(THREE, group, new THREE.SphereGeometry(0.047, 16, 12), iris, [x + side * 0.012, eyeY - 0.005, eyeZ + 0.047]);
    addPart(THREE, group, new THREE.SphereGeometry(0.025, 12, 10), pupil, [x + side * 0.012, eyeY - 0.005, eyeZ + 0.079]);

    const browY = faceHeight * (0.5 - p.browLevel);
    addPart(THREE, group, new THREE.BoxGeometry(eyeW * 1.08, 0.045, 0.07), brow,
      [x, browY, eyeZ - 0.005]);
    addPart(THREE, group, new THREE.SphereGeometry(0.105, 16, 12), skin,
      [side * faceWidth * 0.99, -0.005, 0.015], [0.72, 1.05, 0.62]);
  }

  const noseY = eyeY - faceHeight * clamp(p.noseLength * 0.75, 0.035, 0.16);
  addPart(THREE, group, new THREE.BoxGeometry(
    clamp(faceWidth * p.noseWidth * 0.72, 0.065, 0.15),
    clamp(faceHeight * p.noseLength * 0.72, 0.07, 0.19),
    0.12
  ), skin, [0, noseY, 0.59 + (p.noseProjection3D ?? 0.42) * 0.12]);

  const mouthY = faceHeight * (0.5 - p.mouthLevel);
  const mouthW = clamp(faceWidth * p.mouthWidth * 0.72, 0.13, 0.29);
  addPart(THREE, group, new THREE.BoxGeometry(mouthW, 0.045, 0.035), mouth, [0, mouthY, 0.535]);

  group.userData.faceParameters = { ...p };\n  group.userData.geometrySource = p.noseProjection3D === undefined ? "front-only-estimate" : "front-plus-side-profile";
  group.userData.faceStyle = "smooth-cartoon";
  return group;
}

/**
 * Converts generated parameter candidates into render-ready face groups.
 * The caller owns selection and scene placement.
 */
export function createFaceCandidateModels(THREE, variants, materials = {}, segments = 48) {
  if (!Array.isArray(variants) || variants.length !== 4) {
    throw new Error("Exactly four face variants are required.");
  }
  return variants.map((variant) => {
    if (!variant?.parameters || typeof variant.id !== "string") {
      throw new Error("Each face variant must include an id and parameters.");
    }
    const model = createFaceModel(THREE, variant.parameters, materials, segments);
    model.name = variant.id;
    model.userData.variantId = variant.id;
    return model;
  });
}
