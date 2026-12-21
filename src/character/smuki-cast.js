import {createStandardMaterial as mat,createEllipsoid,createTubeMesh,createTaperedFlameLock as createTaperedFlameLockPrimitive,normalizeCharacterProfile} from "./core/index.js";
import {createFlameHair,createParazsHair} from "./parts/hair.js";
import {createFlameMantle as buildFlameMantle} from "./parts/flame-tail.js";
export const SMUKI_CAST = Object.freeze([
{id:"bubi",name:"Bubi",role:"A kíváncsi",group:"Alap",body:"round",skin:0xffc77f,accent:0xd83c22,smoke:0xff6a24,hair:0xf04a18,accessory:"none",smokeStyle:"curl",description:"Kerek, barátságos, csillagdísszel."},
{id:"lili",name:"Lili",role:"A kedves",group:"Alap",body:"drop",skin:0xffc0d8,accent:0xf38bb9,smoke:0xff9ed0,hair:0xe875ac,accessory:"flower",smokeStyle:"ribbon",description:"Csepp alakú, virágdísszel."},
{id:"ferko",name:"Ferkó",role:"A felfedező",group:"Tüzes",body:"pear",skin:0xffb35d,accent:0xff743e,smoke:0xff9a42,hair:0xf47a28,accessory:"goggles",smokeStyle:"burst",description:"Narancsszínű, energikus felfedező."},
{id:"zola",name:"Zola",role:"A bölcs",group:"Varázslatos",body:"cloud",skin:0xb9a4f3,accent:0xffd66e,smoke:0xa98af2,hair:0x7256ba,accessory:"wizard",smokeStyle:"spiral",description:"Puha lila felhőlény."},
{id:"galaxis",name:"Galaxis",role:"A különleges",group:"Ritka",body:"orb",skin:0x5c5b91,accent:0x9de8ef,smoke:0x7774c9,hair:0x35345f,accessory:"stars",smokeStyle:"orbit",description:"Éjkék, csillagfényes lény."},
{id:"parazs",name:"Parázs",role:"A tüzes",group:"3-as kategória · Tüzes",body:"round",skin:0xffbd83,accent:0xc92518,smoke:0xff4b12,hair:0xf04418,accessory:"none",smokeStyle:"firetail",description:"Vörös hajkoronájú, barackos arcú tűzlény; alsó teste szélesen kunkorodó narancs-arany láng."}
]);
export const SMUKI_MOODS=Object.freeze([{id:"idle",label:"Lebegés"},{id:"happy",label:"Öröm"},{id:"sad",label:"Szomorúság"},{id:"surprised",label:"Meglepetés"},{id:"angry",label:"Harag"}]);
export const SMOKE_RENDER_CONFIG=Object.freeze({cloudCount:27,wispCount:11,shader:"animated-fbm",continuousSpine:false,curledBody:true,smokeVisibility:1.28,inertia:.2,mobileFriendly:true});
export const SMOKE_PROFILES=Object.freeze({
 curl:{speed:1.9,energy:1.05,spread:.7,style:"curl",description:"Játékos, kunkorodó gomolygás."},
 ribbon:{speed:1.05,energy:.72,spread:.58,style:"ribbon",description:"Lágy, szalagszerűen hullámzó füst."},
 burst:{speed:2.8,energy:1.45,spread:1.05,style:"burst",description:"Gyors, rövid kitörésekkel pulzáló füst."},
 spiral:{speed:1.35,energy:.92,spread:.82,style:"spiral",description:"Felfelé csavarodó, spirális füstoszlop."},
 orbit:{speed:1.15,energy:.85,spread:.9,style:"orbit",description:"Lassú, mély, körkörösen keringő füst."},
 firetail:{speed:1.12,energy:1.08,spread:1.12,style:"firetail",description:"Széles, egybefüggő lángtest lassú, hullámzó kunkorodással."}
});
function puff(T,p,m,x,y,z,sx,sy,sz){return createEllipsoid(T,p,m,[x,y,z],[sx,sy,sz]);}
function tube(T,pts,r,m){return createTubeMesh(T,pts,r,m,{segments:24,sides:8});}
// Shared tapered-flame-lock primitive; wrapper preserves the original cast-builder signature.
function addTaperedFlameLock(T,parent,points,material,radius=.14){return createTaperedFlameLockPrimitive(T,parent,points,material,{radius});}
function smokeMaterial(T,color,opacity,seed){
 return new T.ShaderMaterial({
  uniforms:{uColor:{value:new T.Color(color)},uTime:{value:0},uOpacity:{value:opacity},uSeed:{value:seed}},
  vertexShader:`
   varying vec3 vLocal;
   varying vec2 vUvSmoke;
   uniform float uTime;
   uniform float uSeed;
   float hash31(vec3 p){p=fract(p*.1031);p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
   void main(){
    vLocal=position;vUvSmoke=uv;
    float n=hash31(position*2.1+vec3(uSeed,uTime*.035,uSeed*.7));
    float wave=sin(position.y*4.2+uTime*.42+uSeed)*.012;
    vec3 displaced=position*(1.0+(n-.5)*.045+wave);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(displaced,1.0);
   }`,
  fragmentShader:`
   varying vec3 vLocal;
   varying vec2 vUvSmoke;
   uniform vec3 uColor;
   uniform float uTime;
   uniform float uOpacity;
   uniform float uSeed;
   float hash(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
   float noise(vec3 p){
    vec3 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
    return mix(mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
               mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),f.z);
   }
   float fbm(vec3 p){
    float v=0.0,a=.56;
    for(int i=0;i<3;i++){v+=noise(p)*a;p*=2.03;a*=.5;}
    return v;
   }
   void main(){
    vec3 p=vLocal*3.2+vec3(uSeed*.71,uTime*.34,uSeed*1.17);
    float n=fbm(p);
    float edge=1.0-smoothstep(.35,.98,length(vLocal.xy)*1.12);
    float wisps=smoothstep(.19,.79,n);
    float density=edge*wisps;
    float alpha=clamp(density*uOpacity,0.0,.78);
    if(alpha<.012)discard;
    gl_FragColor=vec4(uColor*(.82+n*.32),alpha);
   }`,
  transparent:true,depthWrite:false,side:T.DoubleSide
 });
}

function createFlameMantle(T,color,seed=0){return buildFlameMantle(T,color,seed);}
function addFlameHair(T,head,hairMat,seed=0){return createFlameHair(T,head,hairMat,seed);}
function addParazsHair(T,head,red,orange){return createParazsHair(T,head,red,orange);}


