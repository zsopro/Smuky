// Fustfeny smoke shader, patched onto the GLB "smoke" material (Three.js r169).
export function applySmokeMaterial(material, { amplitude = 0.018, speed = 1.6, detail = 1 } = {}) {
  const uniforms = { uTime: { value: 0 }, uTrail: { value: [0, 0, 0] }, uAmp: { value: amplitude * detail }, uSpeed: { value: speed } };
  material.transparent = true;
  material.depthWrite = false;
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'uniform float uTime,uAmp,uSpeed;\nuniform vec3 uTrail;\nvarying vec3 vSmoke;\n' + shader.vertexShader.replace(
      '#include <begin_vertex>',
      `#include <begin_vertex>
       float down = clamp((1.0 - position.y) / 0.9, 0.0, 1.0);
       float t = uTime * uSpeed;
       transformed.x += sin(position.y * 11.0 + t * 2.0) * uAmp * down;
       transformed.z += cos(position.y * 9.0 + t * 1.7 + position.x * 7.0) * uAmp * down;
       transformed += uTrail * down * down;
       vSmoke = position;`);
    shader.fragmentShader = 'uniform float uTime;\nvarying vec3 vSmoke;\n' + shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `#include <emissivemap_fragment>
       float band = pow(0.5 + 0.5 * sin(vSmoke.y * 28.0 + vSmoke.x * 19.0 - uTime * 3.0), 6.0);
       float rim = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.0);
       totalEmissiveRadiance += vec3(0.35, 0.55, 0.9) * (band * 0.2 + rim * 0.45);`);
  };
  material.needsUpdate = true;
  return {
    update(time, dt = 0.016, velocity = [0, 0, 0]) {
      uniforms.uTime.value = time;
      const k = 1 - Math.exp(-4 * dt); // elastic follow and gradual settle
      uniforms.uTrail.value = uniforms.uTrail.value.map((v, i) => v + (-velocity[i] * 0.16 - v) * k);
    },
  };
}
