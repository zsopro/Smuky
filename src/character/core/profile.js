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
 if(profile.faceParameters){for(const [key,value] of Object.entries(profile.faceParameters))if(!Number.isFinite(value))errors.push("faceParameters."+key+":not-finite");}
 return {valid:errors.length===0,errors};
}
function freezeTree(value){
 if(!value||typeof value!=="object"||Object.isFrozen(value))return value;
 for(const child of Object.values(value))freezeTree(child);
 return Object.freeze(value);
}
export function normalizeCharacterProfile(profile){
 const result=validateCharacterProfile(profile);
 if(!result.valid)throw new TypeError("Invalid character profile: "+result.errors.join(", "));
 return freezeTree({...profile,proportions:{...profile.proportions},palette:{...profile.palette},faceParameters:profile.faceParameters?{...profile.faceParameters}:undefined,sourceMeasurements:profile.sourceMeasurements?{...profile.sourceMeasurements}:undefined});
}
