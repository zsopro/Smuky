/**
 * Returns a downscaled size while preserving the complete camera frame.
 * No crop is applied: the output aspect ratio always matches the source.
 */
export function getCaptureFrameDimensions(sourceWidth,sourceHeight,maxWidth=0){
  if(![sourceWidth,sourceHeight,maxWidth].every(Number.isFinite)||sourceWidth<=0||sourceHeight<=0||maxWidth<0){
    throw new TypeError("Camera frame dimensions must be positive finite values.");
  }
  const scale=maxWidth>0?Math.min(1,maxWidth/sourceWidth):1;
  return Object.freeze({
    width:Math.max(1,Math.round(sourceWidth*scale)),
    height:Math.max(1,Math.round(sourceHeight*scale))
  });
}
