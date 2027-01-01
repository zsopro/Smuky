import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync} from "node:fs";
import {tmpdir} from "node:os";
import {join} from "node:path";
import {spawnSync} from "node:child_process";
import {readFileSync} from "node:fs";

test("Zöldsziget browser module is syntactically valid JavaScript",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 const match=html.match(/<script\s+type="module">([\s\S]*?)<\/script>/i);
 assert.ok(match,"world.html must contain its module script");
 for(const feature of ["function buildHideout","function fallenLog","function pathKindAt","function emitDust","cobbleMat","foliageMotion","spirit.userData.update","state:'wander'","a.state='flee'","a.state='approach_water'","a.state='drinking'","function nearestRiverBank"]){
  assert.ok(html.includes(feature),`world.html must include ${feature}`);
 }
 const dir=mkdtempSync(join(tmpdir(),"smuky-world-"));
 const file=join(dir,"world-check.mjs");
 try{
  writeFileSync(file,match[1],"utf8");
  const result=spawnSync(process.execPath,["--check",file],{encoding:"utf8"});
  assert.equal(result.status,0,result.stderr||result.stdout||"Module syntax check failed");
 }finally{rmSync(dir,{recursive:true,force:true});}
});

test("world provides vertical orbit camera, touch joystick and only one inn instance", () => {
  const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
  assert.match(html, /let yaw=0,pitch=\.48/);
  assert.match(html, /pitch=THREE\.MathUtils\.clamp/);
  assert.match(html, /id="joystick"/);
  assert.match(html, /function updateStick/);
  assert.ok(html.includes("position:fixed;left:0;top:0"));
  assert.ok(html.includes("stickPointer===e.pointerId"));
  assert.ok(html.includes("let cameraPointer=null"));
  assert.ok(html.includes("if(cameraPointer===e.pointerId&&drag&&drag.id===e.pointerId)"));
  assert.ok(!html.includes("if(stickPointer!==null)return"),"camera input must not be blocked by an active joystick pointer");
  assert.ok(html.includes("const inMoveZone=e.clientX<innerWidth*.5&&e.clientY>innerHeight*.5"));
  assert.ok(html.includes("background:#c9fff022"));
  assert.ok(html.includes("avatar.position.y< -8"));
  assert.ok(!html.includes("clampWorldPosition"));
  for(const feature of ["keyForward-stickInput.y","const rocksHit=rockColliders.some","Math.ceil(travel/.2)","if(!blocked(tryX,avatar.position.z,avatar.position.y))","if(!blocked(avatar.position.x,tryZ,avatar.position.y))"])assert.ok(html.includes(feature),`movement feature missing: ${feature}`);
  assert.equal((html.match(/buildHouse\(15,0,1\.18,'inn'\)/g) || []).length, 1);
});
test("building window glazing is opaque and double sided", () => {
  const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
  assert.ok(html.includes("const wallMat=style==='inn'?makeMat('#f0d6a5'"),"inn uses its dedicated plaster material");
  assert.match(html, /side:THREE\.DoubleSide/);
});

test("player movement resolves collisions in small axis-separated steps",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("Math.ceil(travel/.2)"));
 assert.ok(html.includes("if(!blocked(tryX,avatar.position.z,avatar.position.y))"));
 assert.ok(html.includes("if(!blocked(avatar.position.x,tryZ,avatar.position.y))"));
 assert.ok(html.includes("const rocksHit=rockColliders.some"));
});

test("wildlife has wander, flee and riverbank drinking behavior",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 for(const feature of ["state:'wander'","a.state='flee'","a.state='approach_water'","a.state='drinking'","function nearestRiverBank","playerDistance<6.2"])assert.ok(html.includes(feature),`wildlife behavior must include ${feature}`);
});

test("Green Isle water supports swimming, splashes and gesture-gated sound",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 for(const feature of ["function waterInfo(x,z)","function emitWaterSplash","function updateWaterSplashes","function enableWaterAudio","function playWaterSound","speed=(keys.has('shift')?8.3:5.1)*(movementSwimming?.62:movementWading?.78:1)","if(swimming){const swimBase=water.surface-.48-water.depth*.52+swimKick*1.05","wasSwimming=false","updateWaterSplashes(dt)"])assert.ok(html.includes(feature),`water feature missing: ${feature}`);
});


test("Zöldsziget character is built once, house shell is aligned, pickup covers head and river normals are not rebuilt per frame",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("avatar.scale.setScalar(.72)"));
 assert.ok(!html.includes("const hairCap="),"face-mesh owns the only hair geometry");
 assert.ok(html.includes("Math.hypot(mesh.position.x-avatar.position.x,mesh.position.y-(avatar.position.y+1.22),mesh.position.z-avatar.position.z)<1.62"));
 assert.ok(html.includes("const upperBase=base+3.18*scale"));
 assert.ok(html.includes("const sidePierWidth=w/2-(2.35*scale+windowWidth/2)"));
 assert.ok(html.includes("panel.rotation.z=side*.43"));
 assert.ok(html.includes("riverGeo.computeVertexNormals()"));assert.ok(!html.includes("rp.needsUpdate=true;riverGeo.computeVertexNormals()"));
 assert.equal((html.match(/buildHouse\(15,0,1\.05,'inn'\)/g)||[]).length,1);
});

test("Zöldsziget loads a tested Smuki cast member and exposes water interaction and admin hideout controls",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("createSmuki(THREE,activeSmukiId)"));
 assert.ok(html.includes("SMUKI_CAST.some(c=>c.id===worldSettings.characterId)"));
 assert.ok(html.includes("flowX:riverTangent.x/len"));
 assert.ok(html.includes("swimKick"));
 assert.ok(html.includes("water.depth>.28"));
 assert.ok(html.includes("hideoutCandidates"));
 assert.ok(html.includes("showHideoutMarkers!==false"));
 assert.ok(html.includes("Math.hypot(avatar.position.x,avatar.position.z)>65"));
 assert.ok(html.includes("PlaneGeometry(132,132,180,180)"));
});

test("hideouts are enterable and individually configurable from the developer admin",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 const admin=readFileSync(new URL("../admin.html",import.meta.url),"utf8");
 assert.ok(html.includes("buildHideout(spot.x,spot.z,.72)"));
 assert.ok(html.includes("keys.has('e')"));
 assert.ok(html.includes("isHidden=true"));
 assert.ok(html.includes("avatar.visible=false"));
 assert.ok(html.includes("playerDistance=isHidden?Infinity"));
 assert.ok(html.includes("let swimming=false"));
 assert.ok(admin.includes("data-hideout"));
 assert.ok(admin.includes("cfg.hideouts[input.dataset.hideout]"));
});

test("world uses one tested Smuki root without a second procedural face or detached hair cap",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("createSmuki(THREE,activeSmukiId)"));
 assert.ok(!html.includes("createFaceModel("),"tested Smuki already owns its head and face");
 assert.ok(!html.includes("hairCap"),"do not add a separate static hair cap");
 assert.equal((html.match(/createSmuki\(THREE,activeSmukiId\)/g)||[]).length,1);
});
test("water state is re-evaluated after movement and leaving water restores ground contact",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("const movementWater=waterInfo("));
 assert.ok(html.includes("const x=avatar.position.x,z=avatar.position.z,ground=groundAt(x,z),water=waterInfo(x,z),inWater=!!water"));
 assert.ok(html.includes("if(!swimming&&avatar.position.y<ground){avatar.position.y=ground;vy=0;onGround=true;}"));
});
test("mobile touch uses separate pointer IDs for joystick and camera",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("let cameraPointer=null"));
 assert.ok(html.includes("if(moveZone&&stickPointer===null)"));
 assert.ok(html.includes("if(cameraZone&&cameraPointer===null)"));
 assert.ok(html.includes("drag={x:e.clientX,y:e.clientY,id:e.pointerId}"));
 assert.ok(html.includes("renderer.domElement.style.touchAction='none'"));
 assert.ok(html.includes("const finishPointer=e=>"));
 assert.ok(!html.includes("if(stickPointer!==null)return"));
});
test("inn roof planes align eaves with the upper wall and meet at the raised ridge",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("base+7.0*scale,z,4.85*scale"));
 assert.ok(html.includes("base+8.0*scale,z,.3*scale,.24*scale,8.5*scale,roofMat"));
});

test("desktop vertical controls are intentionally inverted while horizontal controls stay unchanged",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("Number(keys.has('s')||keys.has('arrowdown'))-Number(keys.has('w')||keys.has('arrowup'))"));
});
test("pond water is translucent and does not depth-occlude the submerged character",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("transparent:true,opacity:.68,depthWrite:false,side:THREE.DoubleSide"));
 assert.ok(html.includes("const cameraLookTarget=new THREE.Vector3()"));
 assert.ok(html.includes("const desiredY=swimming?Math.max(ground+.85,avatar.position.y+.7):ground+1.35"));
});
test("player scale and inn doorway clearance are reduced/increased for walk-in access",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("avatar.scale.setScalar(.56)"));
 assert.ok(html.includes("const opening=doorway?2.9*scale:2.1*scale"));
});


test("main inn has a coherent shell, entrance, upper floor and walkable stair run",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("const doorWidth=2.5*scale"),"the centered entrance is a real gap in the front wall");
 assert.ok(html.includes("addWall(x,base+h/2,z-d/2,w,h,t,wallMat)"),"the rear wall closes the lower shell");
 assert.ok(html.includes("const upperY=base+3.05*scale"),"the upper floor is supported just above the ground-floor shell");
 assert.ok(html.includes("for(let i=0;i<9;i++)"),"the interior stair has nine continuous treads");
 assert.ok(html.includes("mesh:tread,stair:true"),"stair treads are registered as walkable");
 assert.ok(html.includes("function stairTopAt(x,z,baseY)"),"stair tread height is resolved from its footprint");
 assert.ok(html.includes("if(p.stair)return false"),"stair side colliders do not block climbing");
 assert.ok(html.includes("stairTopAt(x,z,avatar.position.y)"),"movement advances the player up the stair run");
 assert.ok(html.includes("roofLeft.rotation.z=-.52")&&html.includes("roofRight.rotation.z=.52"),"the two roof planes meet as a pitched roof");
});
test("Smuky face overlaps the torso and uses one hairstyle assembly",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("face.position.set(0,1.58,0)"),"face is lowered onto the upper torso");
 assert.ok(html.includes("face.position.y=(swimming?1.35:1.58)"),"face animation preserves the aligned resting height");
 assert.ok(html.includes("avatar.scale.setScalar(.9)"),"the character is uniformly scaled");
 assert.ok(!html.includes("const hairCap=new THREE.Mesh"),"a second oversized hair cap is not layered over the face model");
});


test("camera and joystick touches are captured globally regardless of HUD hit target",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("window.addEventListener('pointerdown',e=>"),"touch starts are observed in capture phase, including over HUD labels");
 assert.ok(html.includes("window.addEventListener('pointermove',e=>"),"both independent pointers continue to be tracked globally");
 assert.ok(html.includes("if(stickPointer===e.pointerId)"),"joystick movement is routed by pointer ID");
 assert.ok(html.includes("if(cameraPointer===e.pointerId&&drag&&drag.id===e.pointerId)"),"camera movement is routed independently by pointer ID");
 assert.ok(html.includes("function isJumpControl(target)"),"jump control remains reserved for jumping");
 assert.ok(html.includes(".right-controls{display:flex;align-items:end;gap:7px;pointer-events:none}.right-controls .jump{pointer-events:auto}"),"camera hint text no longer intercepts camera touches");
 assert.ok(html.includes("const doorWidth=2.5*scale"),"the house entrance is widened for comfortable entry");
});


test("upper floor platform does not block the ground-floor interior",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("y+2.45>w.minY")||html.includes("y+2.35<p.top-.16"),"a character fully below the upper floor can pass underneath it");
 assert.ok(html.includes("y>=p.top-.16"),"a character already on or above the platform is not blocked by its underside");
 assert.ok(html.includes("findLandingHeight(x,z,previous,next,vy,platforms,ground)"),"vertical landing detection remains responsible for stepping onto the upper floor");
});


test("upper platform underside does not block a character fully beneath it",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("y+2.35<p.top-.16"));
});
test("camera and joystick use independent global touch pointers",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("let cameraPointer=null"));
 assert.ok(html.includes("window.addEventListener('pointerdown',e=>"));
 assert.ok(html.includes("window.addEventListener('pointermove',e=>"));
 assert.ok(html.includes("if(cameraPointer===e.pointerId&&drag&&drag.id===e.pointerId)"));
 assert.ok(!html.includes("if(stickPointer!==null)return"));
});


test("inn proportions, character scale, stair traversal and wall collision stay aligned",()=>{
 const html=readFileSync(new URL("../world.html",import.meta.url),"utf8");
 assert.ok(html.includes("avatar.scale.setScalar(.9)"),"player model is uniformly scaled");
 assert.ok(html.includes("buildHouse(15,0,1.18,'inn')"),"main inn is enlarged proportionally");
 assert.ok(html.includes("for(let i=0;i<9;i++)"),"nine stair treads provide a continuous climb to the upper landing");
 assert.ok(html.includes("mesh:tread,stair:true"),"each visible stair tread is registered as a walkable stair");
 assert.ok(html.includes("function stairTopAt(x,z,baseY)"),"stair top height is resolved from actual tread footprints");
 assert.ok(html.includes("if(p.stair)return false"),"stair treads are not treated as blocking platform sides");
 assert.ok(html.includes("stairTopAt(x,z,avatar.position.y)"),"movement snaps the player onto stair treads");
 assert.ok(html.includes("y+2.45>w.minY&&y<w.maxY"),"wall collision spans the scaled character height");
 assert.ok(html.includes("Math.ceil(travel/.2)"),"movement uses substeps to prevent tunnelling through walls");
});
