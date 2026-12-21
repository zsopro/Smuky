/**
 * Smuky Face Geometry Engine — normalized face measurements.
 * No ML, remote service, or photo texture is used here.
 * Landmark coordinates are normalized to [0, 1] in the aligned face crop.
 */
export const LANDMARK_KEYS = Object.freeze([
  "faceTop", "chin", "leftCheek", "rightCheek",
  "leftEyeOuter", "leftEyeInner", "rightEyeInner", "rightEyeOuter",
  "leftBrow", "rightBrow", "noseTip", "noseLeft", "noseRight",
  "mouthLeft", "mouthRight", "mouthCenter"
]);

const clamp = (v, min, max) => Math.min(max, Math.max(min, v));
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

export function validateLandmarks(landmarks) {
  const errors = [];
  for (const key of LANDMARK_KEYS) {
    const p = landmarks?.[key];
    if (!p || !Number.isFinite(p.x) || !Number.isFinite(p.y)) errors.push(key);
    else if (p.x < 0 || p.x > 1 || p.y < 0 || p.y > 1) errors.push(key + ":out-of-range");
  }
  return { valid: errors.length === 0, errors };
}

/**
 * Converts user-adjusted landmarks into stable, dimensionless geometry ratios.
 * Values are estimates, not anthropometric measurements.
 */
export function deriveFaceParameters(landmarks) {
  const check = validateLandmarks(landmarks);
  if (!check.valid) throw new Error("Invalid face landmarks: " + check.errors.join(", "));
  const eyeDistance = distance(landmarks.leftEyeInner, landmarks.rightEyeInner);
  const faceHeight = distance(landmarks.faceTop, landmarks.chin);
  const cheekWidth = distance(landmarks.leftCheek, landmarks.rightCheek);
  const mouthWidth = distance(landmarks.mouthLeft, landmarks.mouthRight);
  const noseWidth = distance(landmarks.noseLeft, landmarks.noseRight);
  const noseBaseY = (landmarks.noseLeft.y + landmarks.noseRight.y) / 2;
  const noseProjection = distance(landmarks.noseTip, { x: (landmarks.noseLeft.x + landmarks.noseRight.x) / 2, y: noseBaseY });
  const mouthCornerY = (landmarks.mouthLeft.y + landmarks.mouthRight.y) / 2;
  const leftEyeWidth = distance(landmarks.leftEyeOuter, landmarks.leftEyeInner);
  const rightEyeWidth = distance(landmarks.rightEyeInner, landmarks.rightEyeOuter);
  const eyeLineDx = landmarks.rightEyeInner.x - landmarks.leftEyeInner.x;
  const eyeLineDy = landmarks.rightEyeInner.y - landmarks.leftEyeInner.y;
  if (faceHeight < 0.2 || eyeDistance < 0.04 || cheekWidth < 0.15) {
    throw new Error("The face landmarks are too close together; realign the face.");
  }
  return Object.freeze({
    faceWidth: clamp(cheekWidth / faceHeight, 0.48, 1.05),
    faceHeight: clamp(faceHeight, 0.45, 0.9),
    eyeSpacing: clamp(eyeDistance / cheekWidth, 0.22, 0.58),
    eyeWidth: clamp(((leftEyeWidth + rightEyeWidth) / 2) / cheekWidth, 0.12, 0.34),
    eyeTilt: clamp(Math.atan2(eyeLineDy, Math.max(eyeLineDx, 0.001)), -0.22, 0.22),
    browAsymmetry: clamp((landmarks.rightBrow.y - landmarks.leftBrow.y) / faceHeight, -0.12, 0.12),
    eyeLevel: clamp((landmarks.faceTop.y - ((landmarks.leftEyeInner.y + landmarks.rightEyeInner.y) / 2)) / faceHeight, 0.2, 0.58),
    noseWidth: clamp(noseWidth / cheekWidth, 0.08, 0.42),
    noseBridgeWidth: clamp((noseWidth / cheekWidth) * 0.52, 0.045, 0.22),
    noseProjection: clamp(noseProjection / faceHeight, 0.015, 0.16),
    noseTipHeight: clamp((noseBaseY - landmarks.noseTip.y) / faceHeight, -0.08, 0.12),
    noseLength: clamp(distance(landmarks.noseTip, { x: (landmarks.noseLeft.x + landmarks.noseRight.x) / 2, y: (landmarks.noseLeft.y + landmarks.noseRight.y) / 2 }) / faceHeight, 0.02, 0.24),
    mouthWidth: clamp(mouthWidth / cheekWidth, 0.18, 0.62),
    smileCurvature: clamp((mouthCornerY - landmarks.mouthCenter.y) / faceHeight, -0.08, 0.12),
    mouthLevel: clamp((landmarks.faceTop.y - landmarks.mouthCenter.y) / faceHeight, 0.45, 0.9),
    chinLength: clamp(distance(landmarks.mouthCenter, landmarks.chin) / faceHeight, 0.12, 0.5),
    browLevel: clamp((landmarks.faceTop.y - ((landmarks.leftBrow.y + landmarks.rightBrow.y) / 2)) / faceHeight, 0.15, 0.52),
    // Preserve measured 2D feature locations so the 3D builder can place parts directly.
    featurePoints: Object.freeze(Object.fromEntries(LANDMARK_KEYS.map(key => [key, Object.freeze({
      x: clamp((landmarks[key].x - (landmarks.leftCheek.x + landmarks.rightCheek.x) / 2) / cheekWidth, -0.65, 0.65),
      y: clamp((landmarks.faceTop.y - landmarks[key].y) / faceHeight, -0.12, 1.12)
    })])))
  });
}
