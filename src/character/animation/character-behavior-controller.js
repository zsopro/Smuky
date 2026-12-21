import {createAnimationStateMachine} from "./animation-state-machine.js";

const MOODS=Object.freeze({
  neutral:"neutral", happy:"happy", sad:"sad", angry:"angry",
  surprised:"surprised", talking:"talking"
});
const clamp=(value,min,max)=>Math.max(min,Math.min(max,value));

/**
 * Coordinates body animation and facial expression without owning a timer.
 * The embedding application supplies a monotonic time in seconds to update().
 */
export function createCharacterBehaviorController({rig,faceController,initialAction="idle",initialMood="neutral",blinkInterval=3.8,blinkDuration=.14}={}){
  if(!rig)throw new TypeError("A character rig is required");
  if(!faceController)throw new TypeError("A face controller is required");
  if(!Object.hasOwn(MOODS,initialMood))throw new RangeError("Unknown initial mood: "+initialMood);
  if(!Number.isFinite(blinkInterval)||blinkInterval<=0)throw new RangeError("blinkInterval must be positive and finite");
  if(!Number.isFinite(blinkDuration)||blinkDuration<=0||blinkDuration>=blinkInterval)throw new RangeError("blinkDuration must be positive and shorter than blinkInterval");
  const animation=createAnimationStateMachine(rig);
  let mood=initialMood,lastTime=0,nextBlink=blinkInterval,blinkUntil=-1,manualBlink=false,autoBlinkClosed=false,gaze={x:0,y:0};
  faceController.setExpression(mood);
  function play(action,options={}){return animation.play(action,options);}
  function setMood(next){if(!Object.hasOwn(MOODS,next))throw new RangeError("Unknown character mood: "+next);mood=next;faceController.setExpression(mood);return mood;}
  function lookAt(x=0,y=0){if(!Number.isFinite(x)||!Number.isFinite(y))throw new TypeError("Gaze coordinates must be finite");gaze={x:clamp(x,-1,1),y:clamp(y,-1,1)};faceController.setGaze(gaze.x,gaze.y);return {...gaze};}
  function blink(closed=true){manualBlink=Boolean(closed);faceController.blink(manualBlink||autoBlinkClosed);return manualBlink;}
  function update(now){
    if(!Number.isFinite(now))throw new TypeError("Character update time must be finite");
    if(now<lastTime)throw new RangeError("Character update time must be monotonic");
    lastTime=now;
    if(now>=nextBlink){blinkUntil=now+blinkDuration;nextBlink=now+blinkInterval;}
    autoBlinkClosed=now<blinkUntil;
    faceController.blink(manualBlink||autoBlinkClosed);
    const animationState=animation.update(now);
    return getState(animationState);
  }
  function stop(now=lastTime){manualBlink=false;autoBlinkClosed=false;faceController.blink(false);return animation.stop(now);}
  function getState(animationState=animation.getState()){return {mood,gaze:{...gaze},blinkClosed:manualBlink||autoBlinkClosed,animation:animationState};}
  return Object.freeze({actions:animation.actions,moods:Object.freeze(Object.keys(MOODS)),play,setMood,lookAt,blink,update,stop,getState});
}
