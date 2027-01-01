import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";

const source=fs.readFileSync(new URL("../src/character/parazs-reference-model.js",import.meta.url),"utf8");
test("Parázs lower body is one broad extruded silhouette, not a closed tube bundle",()=>{
 assert.match(source,/new T\.Shape\(\)/);
 assert.match(source,/new T\.ExtrudeGeometry\(silhouette/);
 assert.match(source,/wide-solid-flame-lower-body/);
 assert.doesNotMatch(source,/outer-curl|wide-volumetric-fire-tail/);
 assert.doesNotMatch(source,/const main=swept/);
});
test("Parázs hair is built from swept layered locks and crossed arms remain separated",()=>{
 assert.match(source,/sculpted-swept-flame-hair/);
 assert.match(source,/golden-swept-forelock/);
 assert.match(source,/left-crossed-arm/);
 assert.match(source,/right-crossed-arm/);
});
test("Parázs flame body exposes named parts and vertex animation",()=>{
 assert.match(source,/root\.userData\.parts=/);
 assert.match(source,/tailGeometry\.attributes\.position/);
 assert.match(source,/wide-solid-flame-body/);
});
