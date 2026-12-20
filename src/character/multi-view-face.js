import { deriveFaceParameters } from "./face-parameters.js";

const clamp=(v,min,max)=>Math.min(max,Math.max(min,v));
const finitePoint=p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.y)&&p.x>=0&&p.x<=1&&p.y>=0&&p.y<=1;
const PROFILE_KEYS=["forehead","noseTip","cheek","mouth","chin","ear"];

/**
 * Side-profile landmarks are manually checked in the side-view crop.
 * x is normalized image position (0..1), y is normalized vertical position.
 * The profile is normalized against the ear-to-nose direction, so left and
 * right captures can be fused without assuming camera pixel dimensions.
 */
export function validateProfile(profile){
 const errors=PROFILE_KEYS.filter(key=>!finitePoint(profile?.[key]));
 if(!errors.length){
  const nose=profile.noseTip.x,ear=profile.ear.x;
  if(Math.abs(nose-ear)<.08)errors.push("profile-depth-span");
  if(Math.abs(profile.forehead.y-profile.chin.y)<.2)errors.push("profile-height-span");
 }
 return Object.freeze({valid:errors.length===0,errors:Object.freeze(errors)});
}

export function deriveProfileParameters(profile){
 const check=validateProfile(profile);
 if(!check.valid)throw new Error("Invalid side profile: "+check.errors.join(", "));
 const nose=profile.noseTip.x,ear=profile.ear.x;
 const direction=Math.sign(nose-ear);
 const span=Math.abs(nose-ear);
 const depth=key=>clamp(((profile[key].x-ear)*direction)/span,0,1.35);
 const topY=profile.forehead.y,bottomY=profile.chin.y,height=Math.abs(bottomY-topY);
 const vertical=key=>clamp(Math.abs(profile[key].y-topY)/height,0,1.2);
 return Object.freeze({
  noseProjection:clamp(Math.abs(profile.noseTip.x-profile.cheek.x)/span,0,1.2),
  foreheadProjection:clamp(Math.abs(profile.forehead.x-profile.cheek.x)/span,0,1.2),
  cheekProjection:depth("cheek"),
  mouthProjection:clamp(Math.abs(profile.mouth.x-profile.cheek.x)/span,0,1.2),
  chinProjection:clamp(Math.abs(profile.chin.x-profile.cheek.x)/span,0,1.2),
  jawDepth:clamp((Math.abs(profile.cheek.x-profile.ear.x)+Math.abs(profile.chin.x-profile.cheek.x))/(2*span),0,1.2),
  foreheadLevel:vertical("forehead"),
  chinLevel:vertical("chin")
 });
}

function mean(values){return values.reduce((a,b)=>a+b,0)/values.length;}
function fuseField(left,right,key,fallback){
 const values=[left?.[key],right?.[key]].filter(Number.isFinite);
 if(!values.length)return fallback;
 // A single side view is useful; two views reduce asymmetric pose/crop noise.
 return mean(values);
}

/**
 * Fuses front landmarks with optional manually corrected left/right profiles.
 * Missing side views remain explicit estimates rather than fabricated data.
 */
export function fuseMultiViewFace(frontLandmarks,{leftProfile=null,rightProfile=null}={}){
 const front=deriveFaceParameters(frontLandmarks);
 const left=leftProfile?deriveProfileParameters(leftProfile):null;
 const right=rightProfile?deriveProfileParameters(rightProfile):null;
 const hasDepth=Boolean(left||right);
 const depth=Object.freeze({
  noseProjection:fuseField(left,right,"noseProjection",.42),
  foreheadProjection:fuseField(left,right,"foreheadProjection",.68),
  cheekProjection:fuseField(left,right,"cheekProjection",.58),
  mouthProjection:fuseField(left,right,"mouthProjection",.34),
  chinProjection:fuseField(left,right,"chinProjection",.28),
  jawDepth:fuseField(left,right,"jawDepth",.43)
 });
 const sideCount=Number(Boolean(left))+Number(Boolean(right));
 return Object.freeze({
  ...front,
  depth,
  source:Object.freeze({front:true,leftProfile:Boolean(left),rightProfile:Boolean(right)}),
  confidence:Object.freeze({
   front:"user-corrected-landmarks",
   depth:sideCount===2?"two-side-views":sideCount===1?"one-side-view":"estimated-default"
  }),
  depthCoverage:sideCount/2,
  hasMeasuredDepth:hasDepth
 });
}

/** Converts fused measurements to a bounded, renderer-independent head shape. */
export function createFusedGeometryParameters(fused){
 if(!fused||!fused.depth)throw new TypeError("A fused multi-view face model is required.");
 return Object.freeze({
  ...fused,
  headDepth:clamp(.72+fused.depth.cheekProjection*.34,.78,1.16),
  noseProjection3D:clamp(fused.depth.noseProjection,.12,1.05),
  chinProjection3D:clamp(fused.depth.chinProjection,.12,.9),
  foreheadProjection3D:clamp(fused.depth.foreheadProjection,.2,1.05),
  jawDepth3D:clamp(fused.depth.jawDepth,.15,1.05)
 });
}
