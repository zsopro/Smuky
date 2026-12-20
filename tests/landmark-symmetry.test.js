import test from 'node:test';
import assert from 'node:assert/strict';
import { completeSymmetricPair } from '../src/image/landmark-symmetry.js';

test('mirrors a single detected eye around the face center',()=>{
 const pair=completeSymmetricPair({x:.38,y:.41},null,.5,.4);
 assert.equal(pair.source,'mirrored-left');
 assert.equal(pair.left.x,.38);
 assert.ok(Math.abs(pair.right.x-.62)<1e-12);
 assert.equal(pair.right.y,.41);
});
test('uses the average bilateral distance and eye-line height when both cues exist',()=>{
 const pair=completeSymmetricPair({x:.36,y:.39},{x:.67,y:.43},.51,.4);
 assert.equal(pair.source,'paired');
 assert.ok(Math.abs(pair.left.x+pair.right.x-1.02)<1e-12);
 assert.equal(pair.left.y,.41000000000000003);
 assert.equal(pair.right.y,pair.left.y);
});
test('falls back to a symmetric template when both cues are absent',()=>{
 const pair=completeSymmetricPair(null,null,.5,.4);
 assert.equal(pair.source,'template');
 assert.ok(Math.abs(pair.left.x-.34)<1e-12);
 assert.ok(Math.abs(pair.right.x-.66)<1e-12);
});
test('rejects invalid face-center inputs',()=>{
 assert.throws(()=>completeSymmetricPair(null,null,NaN,.4),TypeError);
});
