import {analyzeCapture} from "./quality-analysis.js";
import {suggestFaceLandmarks} from "./landmark-suggestions.js";
import {deriveFaceParameters} from "../character/face-parameters.js";
import {generateFaceVariants} from "../character/face-variants.js";

/**
 * Local-only photo analysis. Suggestions are never treated as confirmed anatomy.
 * The caller must pass user-reviewed landmarks to createCandidateProfiles().
 */
export function analyzePhotoForCharacter(imageData,{seed=1}={}){
 const quality=analyzeCapture(imageData);
 const suggestions=suggestFaceLandmarks(imageData);
 const variants=suggestions.available?generateFaceVariants(suggestions.landmarks,seed):[];
 return Object.freeze({quality,suggestions,variants:Object.freeze(variants),requiresLandmarkReview:true,accepted:quality.passed&&suggestions.available});
}

/** Build four profile candidates only from explicitly user-confirmed landmarks. */
export function createCandidateProfiles(baseProfile,confirmedLandmarks,{seed=1}={}){
 const measured=deriveFaceParameters(confirmedLandmarks);
 const variants=generateFaceVariants(confirmedLandmarks,seed);
 return Object.freeze(variants.map((variant,index)=>Object.freeze({
  ...baseProfile,
  id:String(baseProfile.id)+"-"+variant.id,
  name:String(baseProfile.name)+" "+(index+1),
  faceParameters:variant.parameters,
  sourceMeasurements:measured
 })));
}
