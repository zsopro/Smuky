/**
 * Builds a stylized face surface from geometry parameters.
 * Three.js is injected so the geometry engine stays renderer-package agnostic.
 */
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
      const zDepth = 0.52 * (1 - 0.12 * Math.abs(vertical));
      const xPos = Math.sin(angle) * rx;
      const zPos = Math.cos(angle) * zDepth;
      positions.push(xPos, vertical * height * 0.5, zPos);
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
