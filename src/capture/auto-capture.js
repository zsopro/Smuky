/**
 * Small deterministic gate for hands-free capture.
 * A view must pass several consecutive analysis frames before one capture fires.
 */
export function createAutoCaptureGate(requiredFrames=3){
 if(!Number.isInteger(requiredFrames)||requiredFrames<2||requiredFrames>20)throw new RangeError("requiredFrames must be an integer from 2 to 20.");
 return Object.freeze({requiredFrames,consecutive:0,fired:false});
}
export function updateAutoCaptureGate(state,ready){
 if(!state||!Number.isInteger(state.requiredFrames))throw new TypeError("A valid auto-capture gate is required.");
 if(state.fired)return Object.freeze({...state,shouldCapture:false});
 const consecutive=ready?state.consecutive+1:0;
 const shouldCapture=consecutive>=state.requiredFrames;
 return Object.freeze({...state,consecutive,fired:shouldCapture,shouldCapture});
}
