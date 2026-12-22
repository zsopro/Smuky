import { deriveFaceParameters } from "./face-parameters.js";

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

/**
 * Creates four nearby interpretations of the same measured face.
 * Variation is deliberately bounded so candidates remain related to the source.
 */
export function generateFaceVariants(landmarks, seed = 1) {
  const base = deriveFaceParameters(landmarks);
  const profiles = [
    { width: -0.035, eyes: -0.018, nose: 0.012, chin: 0.025, projection: -0.008, smile: -0.012 },
    { width: 0.035, eyes: 0.018, nose: -0.012, chin: -0.018, projection: 0.008, smile: 0.012 },
    { width: -0.012, eyes: 0.028, nose: 0.025, chin: -0.035, projection: 0.014, smile: 0.006 },
    { width: 0.018, eyes: -0.028, nose: -0.025, chin: 0.035, projection: -0.014, smile: -0.006 }
  ];
  const offset = Math.abs(Math.trunc(seed)) % profiles.length;
  return profiles.map((_, index) => {
    const p = profiles[(index + offset) % profiles.length];
    return Object.freeze({
      id: "face-" + (index + 1),
      parameters: Object.freeze({
        ...base,
        // Move measured landmarks with the candidate; otherwise the four previews
        // only differ in metadata while their eyes and mouth remain in the same place.
        featurePoints: Object.freeze(Object.fromEntries(Object.entries(base.featurePoints).map(([key, point]) => {
          const eye = key.toLowerCase().includes("eye");
          const mouth = key.toLowerCase().includes("mouth");
          const brow = key.toLowerCase().includes("brow");
          const side = point.x < 0 ? -1 : point.x > 0 ? 1 : 0;
          const x = point.x * (1 + p.width * 1.8) + (eye ? side * p.eyes * .65 : 0);
          const y = point.y + (brow ? -p.chin * .12 : mouth ? p.smile * .18 : 0);
          return [key, Object.freeze({ x: clamp(x, -.65, .65), y: clamp(y, 0, 1) })];
        }))),
        faceWidth: clamp(base.faceWidth + p.width, 0.48, 1.05),
        eyeSpacing: clamp(base.eyeSpacing + p.eyes, 0.22, 0.58),
        noseWidth: clamp(base.noseWidth + p.nose, 0.08, 0.42),
        noseProjection: clamp(base.noseProjection + p.projection, 0.015, 0.16),
        smileCurvature: clamp(base.smileCurvature + p.smile, -0.08, 0.12),
        chinLength: clamp(base.chinLength + p.chin, 0.12, 0.5)
      })
    });
  });
}
