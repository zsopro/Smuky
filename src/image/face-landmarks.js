/**
 * Lightweight, deterministic face-region and feature-cue analysis.
 * This is classical pixel processing only: no ML, model weights, or network calls.
 *
 * The detector proposes a skin-colour region and dark-feature cues. It is not a
 * biometric face detector and must never be treated as proof that a named
 * anatomical landmark has been found. Results are confidence-scored suggestions
 * for user alignment and correction.
 */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

function isSkinLike(r,g,b){
  // Broad YCbCr chroma envelope. Deliberately permissive; lighting and skin
  // tone vary, so the connected-component and shape checks are also required.
  const cb=128-0.168736*r-0.331264*g+0.5*b;
  const cr=128+0.5*r-0.418688*g-0.081312*b;
  return cb>=72&&cb<=136&&cr>=124&&cr<=180&&r>g*0.82&&r>b*0.88;
}

function largestComponent(mask,width,height){
  const seen=new Uint8Array(mask.length), queue=new Int32Array(mask.length);
  let best=null;
  for(let start=0;start<mask.length;start++){
    if(!mask[start]||seen[start])continue;
    let head=0,tail=0,minX=width,maxX=0,minY=height,maxY=0;
    seen[start]=1;queue[tail++]=start;
    while(head<tail){
      const index=queue[head++],x=index%width,y=(index/width)|0;
      minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);
      const neighbors=[x>0?index-1:-1,x+1<width?index+1:-1,y>0?index-width:-1,y+1<height?index+width:-1];
      for(const next of neighbors){if(next>=0&&mask[next]&&!seen[next]){seen[next]=1;queue[tail++]=next;}}
    }
    const boxWidth=maxX-minX+1,boxHeight=maxY-minY+1,ratio=boxWidth/boxHeight;
    if(tail<Math.max(30,width*height*0.012)||ratio<0.48||ratio>1.35)continue;
    const candidate={x:minX,y:minY,width:boxWidth,height:boxHeight,area:tail,ratio};
    if(!best||candidate.area>best.area)best=candidate;
  }
  return best;
}

function darkCue(data,width,height,box,zone){
  const x0=Math.floor(box.x+box.width*zone.x),x1=Math.ceil(box.x+box.width*(zone.x+zone.w));
  const y0=Math.floor(box.y+box.height*zone.y),y1=Math.ceil(box.y+box.height*(zone.y+zone.h));
  let samples=0,dark=0,sumX=0,sumY=0;
  for(let y=Math.max(0,y0);y<Math.min(height,y1);y+=2){
    for(let x=Math.max(0,x0);x<Math.min(width,x1);x+=2){
      const i=(y*width+x)*4;
      const luminance=.2126*data[i]+.7152*data[i+1]+.0722*data[i+2];
      if(data[i+3]>100){samples++;if(luminance<92){dark++;sumX+=x;sumY+=y;}}
    }
  }
  const ratio=samples?dark/samples:0;
  return Object.freeze({ratio,confidence:clamp(ratio/0.18,0,1),candidate:ratio>=0.025,
    center:dark?Object.freeze({x:sumX/dark/width,y:sumY/dark/height}):null});
}

/**
 * @param {{data:Uint8ClampedArray,width:number,height:number}} imageData
 * @returns {null|{faceBox:{x:number,y:number,width:number,height:number},center:{x:number,y:number},confidence:number,cues:object,quality:string}}
 */
export function analyzeFaceRegion(imageData){
  const {data,width,height}=imageData||{};
  if(!data||!Number.isInteger(width)||!Number.isInteger(height)||width<8||height<8||data.length!==width*height*4){
    throw new TypeError("A valid ImageData object is required.");
  }
  const mask=new Uint8Array(width*height);
  for(let p=0,i=0;p<mask.length;p++,i+=4)mask[p]=data[i+3]>100&&isSkinLike(data[i],data[i+1],data[i+2])?1:0;
  const component=largestComponent(mask,width,height);
  if(!component)return null;
  const normalized={x:component.x/width,y:component.y/height,width:component.width/width,height:component.height/height};
  const shapeScore=clamp(1-Math.abs(component.ratio-.78)/.8,0,1);
  const fill=component.area/(component.width*component.height);
  const fillScore=clamp(fill/.62,0,1);
  const confidence=clamp(shapeScore*.55+fillScore*.45,0,1);
  const cues={
    leftEye:darkCue(data,width,height,component,{x:.12,y:.28,w:.36,h:.24}),
    rightEye:darkCue(data,width,height,component,{x:.52,y:.28,w:.36,h:.24}),
    brow:darkCue(data,width,height,component,{x:.12,y:.16,w:.76,h:.2}),
    nose:darkCue(data,width,height,component,{x:.34,y:.43,w:.32,h:.24}),
    mouth:darkCue(data,width,height,component,{x:.24,y:.66,w:.52,h:.22})
  };
  return Object.freeze({
    faceBox:Object.freeze(normalized),
    center:Object.freeze({x:(component.x+component.width/2)/width,y:(component.y+component.height/2)/height}),
    confidence,
    cues:Object.freeze(cues),
    quality:confidence>=.62?"usable":"uncertain"
  });
}
