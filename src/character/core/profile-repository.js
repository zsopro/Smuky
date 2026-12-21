import {serializeCharacterProfile,deserializeCharacterProfile} from "./profile-store.js";

/**
 * Small storage adapter for browser localStorage or any compatible key/value store.
 * Storage is injected by the host; this module has no browser-global dependency.
 */
export function createCharacterProfileRepository(storage,{namespace="smuky:characters"}={}){
 if(!storage||typeof storage.getItem!=="function"||typeof storage.setItem!=="function"||typeof storage.removeItem!=="function"||typeof storage.key!=="function"||!Number.isInteger(storage.length))throw new TypeError("A storage adapter compatible with localStorage (getItem, setItem, removeItem, key and length) is required");
 if(typeof namespace!=="string"||!namespace.trim())throw new TypeError("A non-empty storage namespace is required");
 const keyFor=id=>{if(typeof id!=="string"||!id.trim())throw new TypeError("A non-empty profile id is required");return namespace+":"+encodeURIComponent(id);};
 function save(profile){
  const key=keyFor(profile?.id);
  const serialized=serializeCharacterProfile(profile);
  storage.setItem(key,serialized);
  return {id:profile.id,key};
 }
 function load(id){
  const serialized=storage.getItem(keyFor(id));
  return serialized==null?null:deserializeCharacterProfile(serialized);
 }
 function remove(id){const key=keyFor(id),exists=storage.getItem(key)!==null;storage.removeItem(key);return exists;}
 function list(){
  const prefix=namespace+":",ids=[];
  for(let i=0;i<storage.length;i++){const key=storage.key(i);if(typeof key==="string"&&key.startsWith(prefix)){try{ids.push(decodeURIComponent(key.slice(prefix.length)));}catch{}}}
  return ids.sort();
 }
 return Object.freeze({save,load,remove,list});
}
