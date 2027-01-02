import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const read = (file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const parse = (file) => JSON.parse(read(file));

test('SMK-0001 registry and manifest use the same stable asset ID', () => {
  const registry = parse('../assets/asset-registry.json');
  const manifest = parse('../assets/characters/SMK-0001_SmukyBase/manifest.json');
  const asset = registry.assets.find((item) => item.id === 'SMK-0001');
  assert.ok(asset);
  assert.equal(manifest.id, asset.id);
  assert.equal(manifest.type, 'character');
  assert.equal(manifest.files.model, 'model/SMK-0001.glb');
  assert.equal(manifest.files.config, 'config/SMK-0001.json');
});

test('SMK-0001 JSON configuration is valid and references the expected model', () => {
  const config = parse('../assets/characters/SMK-0001_SmukyBase/config/SMK-0001.json');
  assert.equal(config.id, 'SMK-0001');
  assert.equal(config.assetType, 'character');
  assert.equal(config.model, '../model/SMK-0001.glb');
  assert.ok(config.animations.idle);
  assert.ok(Array.isArray(config.lod.levels));
});

test('animation configuration uses unique ANI identifiers', () => {
  const config = parse('../assets/characters/SMK-0001_SmukyBase/animations/animation-config.json');
  const ids = config.clips.map((clip) => clip.id);
  assert.equal(new Set(ids).size, ids.length);
  assert.ok(config.clips.some((clip) => clip.state === 'idle'));
  assert.ok(config.clips.some((clip) => clip.state === 'move'));
});

test('asset preview exposes repository and local GLB/JSON loading', () => {
  const html = read('../asset-preview.html');
  assert.match(html, /GLTFLoader/);
  assert.match(html, /SMK-0001\.glb/);
  assert.match(html, /accept="\.glb/);
  assert.match(html, /accept="\.json/);
  assert.match(html, /OrbitControls/);
});
