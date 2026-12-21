const EASINGS=Object.freeze({linear:t=>t,smoothstep:t=>t*t*(3-2*t),easeInOut:t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2});
/** Host-clock-driven coordinator for a renderer-independent character rig. Transitions use rig pose interpolation when the rig supports it. */
export function createAnimationStateMachine(rig,{initial="idle",easing="smoothstep"}={}){
 if(!rig||!Array.isArray(rig.actions)||typeof rig.setAction!=="function"||typeof rig.update!=="function")throw new TypeError("A compatible character rig is required");
 if(!rig.actions.includes(initial))throw new RangeError("Unknown initial animation: "+initial);
 if(!EASINGS[easing])throw new RangeError("Unknown easing: "+easing);
 let current=initial,previous=null,startedAt=0,duration=0,loop=true,progress=1,status="idle",lastTime=0;
 rig.setAction(initial,0);
 function play(name,options={}){
  if(!rig.actions.includes(name))throw new RangeError("Unknown character action: "+name);
  const now=options.now??lastTime,nextDuration=options.duration??0,nextEasing=options.easing??easing;
  if(now<lastTime)throw new RangeError("Animation time must be monotonic");
  if(!Number.isFinite(now))throw new TypeError("Animation start time must be finite");
  if(!Number.isFinite(nextDuration)||nextDuration<0)throw new RangeError("Animation duration must be a non-negative finite number");
  if(!EASINGS[nextEasing])throw new RangeError("Unknown easing: "+nextEasing);
  previous=current===name?null:current;current=name;startedAt=now;lastTime=now;duration=nextDuration;loop=options.loop??true;easing=nextEasing;progress=duration===0?1:0;status=duration===0?"running":"transitioning";
  if(typeof rig.transitionTo==="function"&&nextDuration>0)rig.transitionTo(name,now,nextDuration);else rig.setAction(name,now);return getState();
 }
 function update(now){
  if(!Number.isFinite(now))return getState();
  if(now<lastTime)throw new RangeError("Animation time must be monotonic");
  lastTime=now;const elapsed=Math.max(0,now-startedAt);
  if(duration===0){progress=1;status="running";}
  else if(loop){progress=EASINGS[easing]((elapsed%duration)/duration);status="transitioning";}
  else{const raw=Math.min(1,elapsed/duration);progress=EASINGS[easing](raw);status=raw>=1?"completed":"transitioning";if(status==="completed")previous=null;}
  const rigState=rig.update(now);return getState(rigState);
 }
 function stop(now=lastTime,{resetTo="idle"}={}){
  if(!rig.actions.includes(resetTo))throw new RangeError("Unknown reset action: "+resetTo);
  if(!Number.isFinite(now))throw new TypeError("Stop time must be finite");
  if(now<lastTime)throw new RangeError("Animation time must be monotonic");
  lastTime=now;
  previous=current;current=resetTo;startedAt=now;duration=0;loop=true;progress=1;status="stopped";rig.setAction(resetTo,now);return getState();
 }
 function getState(rigState=rig.getState?.()){return {current,previous,startedAt,duration,loop,progress,status,easing,rigState};}
 return Object.freeze({play,update,stop,getState,actions:rig.actions});
}
