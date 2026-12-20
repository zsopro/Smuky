/**
 * Computes the exact image rectangle produced by CSS object-fit: contain.
 * Coordinates are relative to the containing preview box.
 */
export function getContainRect(containerWidth,containerHeight,sourceWidth,sourceHeight){
  if(![containerWidth,containerHeight,sourceWidth,sourceHeight].every(Number.isFinite)||containerWidth<=0||containerHeight<=0||sourceWidth<=0||sourceHeight<=0){
    throw new TypeError("Contain dimensions must be positive finite values.");
  }
  const scale=Math.min(containerWidth/sourceWidth,containerHeight/sourceHeight);
  const width=sourceWidth*scale,height=sourceHeight*scale;
  return Object.freeze({left:(containerWidth-width)/2,top:(containerHeight-height)/2,width,height});
}
