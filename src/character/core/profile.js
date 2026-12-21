/**
 * Stable, serializable character profile contract.
 * Visual builders consume this data; they must not hard-code character identity.
 */
const HEX=/^#[0-9a-f]{6}$/i;
export function validateCharacterProfile(profile){
 const errors=[];
 if(!profile||typeof profile!=="object")return {valid:false,errors:["profile:required"]};
 for(const key of ["id","name","body"])if(typeof profile[key]!=="string"||!profile[key].trim())errors.push(key+":required");
 if(profile.smokeStyle!==undefined&&(typeof profile.smokeStyle!=="string"||!profile.smokeStyle.trim()))errors.push("smokeStyle:invalid");
 for(const key of ["skin","accent","hair","smoke"])if(!Number.isInteger(profile[key])||profile[key]<0||profile[key]>0xffffff)errors.push(key+":invalid-color");
 if(profile.palette){for(const [key,value] of Object.entries(profile.palette))if(typeof value!=="string"||!HEX.test(value))errors.push("palette."+key+":invalid-hex");}
 if(profile.proportions){for(const [key,value] of Object.entries(profile.proportions))if(!Number.isFinite(value)||value<=0||value>5)errors.push("proportions."+key+":out-of-range");}
 if(profile.faceParameters){
  const checkNumbers=(value,path)=>{
   if(typeof value==="number"){if(!Number.isFinite(value))errors.push(path+":not-finite");return;}
   if(Array.isArray(value)){value.forEach((entry,index)=>checkNumbers(entry,path+"["+index+"]"));return;}
   if(value&&typeof value==="object"){for(const [key,entry] of Object.entries(value))checkNumbers(entry,path+"."+key);return;}
   errors.push(path+":not-numeric");
  };
  checkNumbers(profile.faceParameters,"faceParameters");
 }
 return {valid:errors.length===0,errors};
}
/**
 * Clone JSON-compatible profile data without retaining references to caller-owned objects.
 * Reject cycles, exotic prototypes and values JSON would silently discard or corrupt.
 */
function cloneProfileData(value,path="profile",seen=new WeakSet()){
 if(value===null||typeof value==="string"||typeof value==="boolean")return value;
 if(typeof value==="number"){if(!Number.isFinite(value))throw new TypeError(path+" must contain only finite numbers");return value;}
 if(typeof value!=="object")throw new TypeError(path+" contains a non-JSON value");
 if(seen.has(value))throw new TypeError(path+" must not contain circular references");
 const prototype=Object.getPrototypeOf(value);
 if(!Array.isArray(value)&&prototype!==Object.prototype&&prototype!==null)throw new TypeError(path+" must contain only plain objects and arrays");
 seen.add(value);
 let result;
 if(Array.isArray(value))result=value.map((entry,index)=>cloneProfileData(entry,path+"["+index+"]",seen));
 else{
  result={};
  for(const [key,entry] of Object.entries(value)){
   if(entry===undefined)continue;
   result[key]=cloneProfileData(entry,path+"."+key,seen);
  }
 }
 seen.delete(value);
 return result;
}
function freezeTree(value){
 if(!value||typeof value!=="object"||Object.isFrozen(value))return value;
 for(const child of Object.values(value))freezeTree(child);
 return Object.freeze(value);
}
export function normalizeCharacterProfile(profile){
 const result=validateCharacterProfile(profile);
 if(!result.valid)throw new TypeError("Invalid character profile: "+result.errors.join(", "));
 const cloned=cloneProfileData(profile);
 return freezeTree(cloned);
}
