import {extractForegroundMask} from "./mask-extraction.js";
import {buildVisualHull} from "./visual-hull.js";
export const MULTIVIEW_ENGINE_VERSION="1.0.0";
export const MULTIVIEW_REQUIRED_VIEWS=Object.freeze(["front","side"]);
export const MULTIVIEW_OPTIONAL_VIEWS=Object.freeze(["back","threeQuarter"]);
export function analyzeReferences({front,side,back=null,threeQuarter=null,threshold=46}){
 if(!front||!side)throw new Error("Front and side reference images are required.");
 const masks={front:extractForegroundMask(front,{threshold}),side:extractForegroundMask(side,{threshold}),back:back?extractForegroundMask(back,{threshold}):null,threeQuarter:threeQuarter?extractForegroundMask(threeQuarter,{threshold}):null};
 const ratio=masks.front.height/masks.side.height,agreement=Math.max(0,1-Math.abs(Math.log(ratio)));
 return {masks,quality:{frontForeground:masks.front.foregroundRatio,sideForeground:masks.side.foregroundRatio,heightAgreement:agreement,hasBack:!!masks.back,hasThreeQuarter:!!masks.threeQuarter,warnings:[...(agreement<.72?["A front és oldalnézet karaktermagassága jelentősen eltér; igazítsd azonos méretre a képeket."]:[]),...(!masks.back?["A hátulnézet hiányzik; a hátsó térfogat a frontnézetből becsült."]:[]),...(!masks.threeQuarter?["A háromnegyedes nézet hiányzik; a geometria csak front/oldal/hátul korlátozást használ."]:[])]}};
}
export function generateCharacter({front,side,back=null,threeQuarter=null,threshold=46,resolution=72,depthScale=.72,threeQuarterAngle=45,threeQuarterDirection=1}){
 const a=analyzeReferences({front,side,back,threeQuarter,threshold}),mesh=buildVisualHull({frontMask:a.masks.front,sideMask:a.masks.side,backMask:a.masks.back,threeQuarterMask:a.masks.threeQuarter,threeQuarterAngle,threeQuarterDirection,frontImage:front,sideImage:side,backImage:back, resolution,depthScale});
 return {version:MULTIVIEW_ENGINE_VERSION,algorithm:"orthographic-silhouette-visual-hull",mesh,quality:a.quality,masks:a.masks};
}
