import test from "node:test";
import assert from "node:assert/strict";
import {createCharacterProfileRepository} from "../src/character/core/profile-repository.js";
function memoryStorage(){const values=new Map();return {get length(){return values.size;},key(i){return [...values.keys()][i]??null;},getItem(k){return values.get(k)??null;},setItem(k,v){values.set(k,String(v));},removeItem(k){values.delete(k);}};}
const profile={id:"fire / one",name:"Fire",body:"round",skin:0xffccaa,accent:0x224466,hair:0x332211,smoke:0xff4400};
test("profile repository saves, lists, loads and removes namespaced profiles",()=>{
 const storage=memoryStorage(),repo=createCharacterProfileRepository(storage,{namespace:"test"});
 assert.deepEqual(repo.list(),[]);assert.deepEqual(repo.save(profile),{id:profile.id,key:"test:fire%20%2F%20one"});
 assert.deepEqual(repo.list(),[profile.id]);assert.equal(repo.load(profile.id).name,"Fire");
 assert.equal(repo.remove(profile.id),true);assert.equal(repo.load(profile.id),null);assert.equal(repo.remove(profile.id),false);
});
test("profile repository validates adapter and profile identifiers",()=>{
 assert.throws(()=>createCharacterProfileRepository({}),/storage adapter/);
 const repo=createCharacterProfileRepository(memoryStorage());
 assert.throws(()=>repo.load(""),/profile id/);
});

test("profile repository isolates namespaces and fails closed on corrupted stored JSON",()=>{
 const storage=memoryStorage();
 const first=createCharacterProfileRepository(storage,{namespace:"first"});
 const second=createCharacterProfileRepository(storage,{namespace:"second"});
 first.save(profile);
 assert.deepEqual(first.list(),[profile.id]);
 assert.deepEqual(second.list(),[]);
 storage.setItem("first:broken","{");
 assert.throws(()=>first.load("broken"),/valid JSON/);
 assert.equal(first.remove("broken"),true);
});
test("profile repository propagates storage quota and write failures",()=>{
 const storage=memoryStorage();
 storage.setItem=()=>{throw new Error("quota exceeded");};
 const repo=createCharacterProfileRepository(storage);
 assert.throws(()=>repo.save(profile),/quota exceeded/);
});
