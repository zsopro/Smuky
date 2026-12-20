/**
 * Conservative, local capture guidance built from classical image cues.
 * It never claims to identify exact anatomy or estimate metric 3D pose.
 */
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));

export function assessCaptureFrame(result,stepId){
  if(!result)return Object.freeze({ready:false,status:"no-face",message:"Nem látok megbízható arcterületet. Igazítsd az arcod a keretbe és javíts a megvilágításon.",checks:Object.freeze([]),confidence:0});
  const box=result.faceBox,center=result.center,cues=result.cues||{};
  const centered=Math.abs(center.x-.5)<=.13&&center.y>=.28&&center.y<=.72;
  const sizeOk=box.width>=.28&&box.width<=.78&&box.height>=.36&&box.height<=.9;
  const left=Boolean(cues.leftEye?.candidate),right=Boolean(cues.rightEye?.candidate),mouth=Boolean(cues.mouth?.candidate);
  const checks=[
    {id:"center",label:"Arc középen",ok:centered},
    {id:"scale",label:"Megfelelő arcméret",ok:sizeOk},
    {id:"left-eye",label:"Bal szemkörnyék látható",ok:left},
    {id:"right-eye",label:"Jobb szemkörnyék látható",ok:right},
    {id:"mouth",label:"Szájkörnyék látható",ok:mouth}
  ];
  let ready=false,message="";
  if(stepId==="front"){
    ready=centered&&sizeOk&&left&&right&&mouth&&result.quality==="usable";
    message=ready?"A frontális nézet képi ellenőrzése megfelelő. Készíthetsz felvételt.":!centered?"Igazítsd az arcod a keret közepére.":!sizeOk?"Lépj közelebb vagy távolabb, hogy az arc megfelelő méretű legyen.":!left||!right?"Fordulj szembe a kamerával, hogy mindkét szemkörnyék látható legyen.":!mouth?"Tedd szabaddá a száj környékét és javíts a fényen.":"Tartsd stabilan a fejed, a képminőség még bizonytalan.";
  }else if(stepId==="left"||stepId==="right"){
    // The preview and stored selfie frame are mirrored for the user-facing camera.
    // In that mirrored coordinate space, a left turn should expose the image-left
    // eye region more strongly; a right turn should expose the image-right region.
    const leftRatio=cues.leftEye?.ratio||0,rightRatio=cues.rightEye?.ratio||0;
    const directional=stepId==="left"?leftRatio-rightRatio:rightRatio-leftRatio;
    const visible=stepId==="left"?left:right;
    ready=centered&&sizeOk&&visible&&directional>=.03;
    message=ready?"A kért oldalirányú fejfordítás képi jele megfelelő. A felvétel automatikusan készül.":stepId==="left"?"Lassan fordítsd a fejed balra. A balra kért irányhoz még nem látszik elég egyértelmű szemkörnyéki különbség.":"Lassan fordítsd a fejed jobbra. A jobbra kért irányhoz még nem látszik elég egyértelmű szemkörnyéki különbség.";
  }else{
    // A single 2D frame cannot robustly distinguish pitch from camera tilt or
    // facial expression with this non-ML detector. Keep these steps user-confirmed.
    ready=false;
    message="A fel/le billentést ez a képelemző még nem tudja megbízhatóan megkülönböztetni. Kövesd az útmutatást, majd vizuálisan ellenőrizd a képet a rögzítés előtt.";
  }
  const passed=checks.filter(item=>item.ok).length;
  return Object.freeze({ready,status:ready?"candidate":"adjust",message,checks:Object.freeze(checks.map(item=>Object.freeze(item))),confidence:clamp((passed/5)*result.confidence,0,1)});
}
