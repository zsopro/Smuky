/**
 * Lazy browser-only MediaPipe Face Landmarker adapter.
 * Camera frames are processed locally; no image upload or application server.
 */
const TASKS_URL="https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm";
const MODEL_URL="https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task";
export async function createLocalFaceLandmarker(){
  const vision=await import("https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/+esm");
  const fileset=await vision.FilesetResolver.forVisionTasks(TASKS_URL);
  const landmarker=await vision.FaceLandmarker.createFromOptions(fileset,{
    baseOptions:{modelAssetPath:MODEL_URL,delegate:"GPU"},
    runningMode:"VIDEO",numFaces:1,
    minFaceDetectionConfidence:.6,minFacePresenceConfidence:.6,minTrackingConfidence:.6,
    outputFacialTransformationMatrixes:true,outputFaceBlendshapes:false
  });
  return Object.freeze({
    detectForVideo(video,timestamp){return landmarker.detectForVideo(video,timestamp);},
    close(){landmarker.close();}
  });
}
