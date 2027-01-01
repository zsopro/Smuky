/**
 * Maps a pointer position to normalized coordinates in the actual displayed
 * image rectangle (not its card, wrapper, or camera viewport).
 */
export function pointerToImageCoordinates(clientX,clientY,rect){
  if(!rect||![clientX,clientY,rect.left,rect.top,rect.width,rect.height].every(Number.isFinite)||rect.width<=0||rect.height<=0){
    throw new TypeError("A valid displayed image rectangle and pointer position are required.");
  }
  return Object.freeze({
    x:Math.max(0,Math.min(1,(clientX-rect.left)/rect.width)),
    y:Math.max(0,Math.min(1,(clientY-rect.top)/rect.height))
  });
}
