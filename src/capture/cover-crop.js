/**
 * Computes the exact source rectangle shown by an object-fit: cover video
 * inside its display box. All returned values are source-video pixels.
 */
export function getCoverCrop(sourceWidth,sourceHeight,boxWidth,boxHeight){
  for(const value of [sourceWidth,sourceHeight,boxWidth,boxHeight]){
    if(!Number.isFinite(value)||value<=0)throw new TypeError("Crop dimensions must be positive finite numbers.");
  }
  const sourceRatio=sourceWidth/sourceHeight;
  const boxRatio=boxWidth/boxHeight;
  if(sourceRatio>boxRatio){
    const width=sourceHeight*boxRatio;
    return Object.freeze({sx:(sourceWidth-width)/2,sy:0,sw:width,sh:sourceHeight});
  }
  const height=sourceWidth/boxRatio;
  return Object.freeze({sx:0,sy:(sourceHeight-height)/2,sw:sourceWidth,sh:height});
}
