import test from "node:test";
import assert from "node:assert/strict";
import {mkdtempSync,writeFileSync,rmSync,readFileSync,existsSync} from "node:fs";
import {tmpdir} from "node:os";
import {join,resolve} from "node:path";
import {spawnSync} from "node:child_process";

for(const page of ["character-engine-test.html","photo-character-studio.html","multiview-studio.html"]){
 test(page+" module script is syntactically valid and references existing local modules",()=>{
  const html=readFileSync(new URL("../"+page,import.meta.url),"utf8");
  const matches=[...html.matchAll(/<script\s+type="module"[^>]*>([\s\S]*?)<\/script>/gi)];
  assert.ok(matches.length>0,page+" must contain an inline module script");
  const dir=mkdtempSync(join(tmpdir(),"smuky-character-page-"));
  try{
   matches.forEach((match,index)=>{
    const file=join(dir,"page-"+index+".mjs");
    writeFileSync(file,match[1],"utf8");
    const result=spawnSync(process.execPath,["--check",file],{encoding:"utf8"});
    assert.equal(result.status,0,result.stderr||result.stdout||page+" module syntax failed");
    for(const specifier of match[1].matchAll(/from\s+['"]\.\/([^'"]+)['"]/g)){
     const local=resolve(new URL("../",import.meta.url).pathname,specifier[1]);
     assert.ok(existsSync(local),page+" missing module "+specifier[1]);
    }
   });
  }finally{rmSync(dir,{recursive:true,force:true});}
 });
}

test("photo character studio imports every analysis function used by its controls",()=>{
 const html=readFileSync(new URL("../photo-character-studio.html",import.meta.url),"utf8");
 const script=[...html.matchAll(/<script\\s+type="module"[^>]*>([\\s\\S]*?)<\\/script>/gi)][0]?.[1]||"";
 for(const symbol of ["analyzeCapture","suggestFaceLandmarks","createCandidateProfiles","createFaceModel","serializeCharacterProfile"]){
  assert.match(script,new RegExp("import\\\\s*\\\\{[^}]*\\\\b"+symbol+"\\\\b[^}]*\\\\}"));
 }
 assert.match(script,/analyzeCapture\\(data\\)/);
 assert.match(script,/suggestFaceLandmarks\\(data\\)/);
});
