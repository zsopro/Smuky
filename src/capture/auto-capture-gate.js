/**
 * Requires several consecutive good frames before automatic capture.
 * Pitch views remain manual until the local 2D analyzer can assess head tilt.
 */
export const AUTO_CAPTURE_STABLE_FRAMES = 3;
const AUTO_STEPS = new Set(["front","left","right"]);

export function updateAutoCaptureGate(state, ready, stepId) {
  if (!AUTO_STEPS.has(stepId) || !ready) return Object.freeze({ count:0, capture:false, supported:AUTO_STEPS.has(stepId) });
  const count = Math.min(AUTO_CAPTURE_STABLE_FRAMES, (state?.stepId === stepId ? state.count : 0) + 1);
  return Object.freeze({ count, capture:count >= AUTO_CAPTURE_STABLE_FRAMES, supported:true, stepId });
}
