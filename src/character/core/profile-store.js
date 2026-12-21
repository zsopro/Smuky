import {normalizeCharacterProfile,validateCharacterProfile} from "./profile.js";

export const CHARACTER_PROFILE_FORMAT="smuky-character-profile";
export const CHARACTER_PROFILE_VERSION=1;

/** Encode a normalized profile as portable, versioned JSON. */
export function serializeCharacterProfile(profile){
  const normalized=normalizeCharacterProfile(profile);
  return JSON.stringify({format:CHARACTER_PROFILE_FORMAT,version:CHARACTER_PROFILE_VERSION,profile:normalized});
}

/** Decode and validate a profile; unknown formats and versions fail closed. */
export function deserializeCharacterProfile(serialized){
  if(typeof serialized!=="string")throw new TypeError("Serialized character profile must be a string");
  let envelope;
  try{envelope=JSON.parse(serialized);}catch{throw new TypeError("Serialized character profile is not valid JSON");}
  if(!envelope||envelope.format!==CHARACTER_PROFILE_FORMAT)throw new TypeError("Unsupported character profile format");
  if(envelope.version!==CHARACTER_PROFILE_VERSION)throw new RangeError("Unsupported character profile version: "+envelope.version);
  const validation=validateCharacterProfile(envelope.profile);
  if(!validation.valid)throw new TypeError("Invalid character profile: "+validation.errors.join(", "));
  return normalizeCharacterProfile(envelope.profile);
}
