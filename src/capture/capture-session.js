/**
 * Guided multi-view capture state.
 * A green item means the requested view was captured and confirmed by the user.
 * This module deliberately does not claim automatic facial-feature recognition.
 */
export const CAPTURE_STEPS = Object.freeze([
  Object.freeze({ id:"front", title:"Nézz egyenesen a kamerába", instruction:"Tartsd egyenesen a fejed. Mindkét szem, az orr és a száj legyen jól látható.", parts:["Bal szem","Jobb szem","Szemöldökök","Orr","Száj","Áll és arckontúr"] }),
  Object.freeze({ id:"left", title:"Fordítsd a fejed balra", instruction:"Lassan fordulj balra, amíg az arcod háromnegyedes nézetbe kerül. Ne fordulj teljesen oldalra.", parts:["Bal orca","Bal fül","Bal arcél"] }),
  Object.freeze({ id:"right", title:"Fordítsd a fejed jobbra", instruction:"Lassan fordulj jobbra, amíg az arcod háromnegyedes nézetbe kerül.", parts:["Jobb orca","Jobb fül","Jobb arcél"] }),
  Object.freeze({ id:"up", title:"Emeld meg kissé az állad", instruction:"A fejed maradjon középen, csak az álladat emeld meg enyhén.", parts:["Homlok","Orr alsó formája","Áll alatti kontúr"] }),
  Object.freeze({ id:"down", title:"Engedd le kissé az állad", instruction:"Finoman billentsd lefelé a fejed, hogy az állkapocs és a hajvonal is látható legyen.", parts:["Állkapocs","Állcsúcs","Felső hajvonal"] })
]);

export function createCaptureSession() {
  return Object.freeze({ captures:Object.freeze({}), faceMeshes:Object.freeze({}), activeIndex:0 });
}

export function recordCapture(session, stepId, imageDataUrl, confirmed = false, faceMesh = null) {
  const step = CAPTURE_STEPS.find(item => item.id === stepId);
  if (!step) throw new Error("Unknown capture step.");
  if (!imageDataUrl || typeof imageDataUrl !== "string" || !imageDataUrl.startsWith("data:image/")) {
    throw new TypeError("A local image data URL is required.");
  }
  if (!confirmed) throw new Error("The user must confirm the captured view.");
  const captures = { ...session.captures, [stepId]: imageDataUrl };
  const faceMeshes = { ...(session.faceMeshes || {}) };
  if (faceMesh) {
    if (!Array.isArray(faceMesh.landmarks) || faceMesh.landmarks.length < 468 || !faceMesh.matrix || (faceMesh.matrix.data || faceMesh.matrix).length !== 16) throw new TypeError("A valid local 3D face mesh and pose matrix are required.");
    faceMeshes[stepId] = Object.freeze({ landmarks:Object.freeze(faceMesh.landmarks.slice(0,478).map(p=>Object.freeze({x:p.x,y:p.y,z:p.z,...(Number.isFinite(p.visibility)?{visibility:p.visibility}:{})}))), matrix:Object.freeze(Array.from(faceMesh.matrix.data || faceMesh.matrix)) });
  }
  const nextIndex = Math.min(CAPTURE_STEPS.length, CAPTURE_STEPS.findIndex(item => item.id === stepId) + 1);
  return Object.freeze({ captures:Object.freeze(captures), faceMeshes:Object.freeze(faceMeshes), activeIndex:nextIndex });
}

export function getCaptureProgress(session) {
  const completed = CAPTURE_STEPS.filter(step => Boolean(session.captures[step.id]));
  const completedIds = new Set(completed.map(step => step.id));
  return Object.freeze({
    completed:completed.length,
    total:CAPTURE_STEPS.length,
    ready:completed.length === CAPTURE_STEPS.length,
    steps:CAPTURE_STEPS.map(step => Object.freeze({
      ...step,
      complete:completedIds.has(step.id),
      color:completedIds.has(step.id) ? "green" : "orange"
    }))
  });
}
