import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (file) => fs.readFileSync(new URL(file, import.meta.url), 'utf8');
const parse = (file) => JSON.parse(read(file));

test('Green Island is registered with a stable level ID', () => {
  const registry = parse('../assets/asset-registry.json');
  const level = registry.assets.find((asset) => asset.id === 'LVL-0001');
  assert.ok(level);
  assert.equal(level.type, 'level');
  assert.equal(level.manifest, 'levels/LVL-0001_GreenIsland/manifest.json');
});

test('Green Island level manifest and root config agree', () => {
  const manifest = parse('../assets/levels/LVL-0001_GreenIsland/manifest.json');
  const level = parse('../assets/levels/LVL-0001_GreenIsland/level.json');
  assert.equal(manifest.id, 'LVL-0001');
  assert.equal(level.id, manifest.id);
  assert.equal(level.zones, 'zones/zone-registry.json');
  assert.equal(level.gameplay.hideoutPoints, 'gameplay/hideout-points.json');
});

test('Green Island package JSON files are parseable and use the same level ID', () => {
  const base = '../assets/levels/LVL-0001_GreenIsland/';
  const files = [
    'zones/zone-registry.json',
    'gameplay/spawn-points.json',
    'gameplay/hideout-points.json',
    'gameplay/interactions.json',
    'physics/collision-groups.json',
    'optimization/streaming-zones.json',
    'optimization/performance-profiles.json'
  ];
  for (const file of files) assert.equal(parse(base + file).levelId, 'LVL-0001', file);
});

test('Green Island has named zones and adaptive performance profiles', () => {
  const zones = parse('../assets/levels/LVL-0001_GreenIsland/zones/zone-registry.json');
  const profiles = parse('../assets/levels/LVL-0001_GreenIsland/optimization/performance-profiles.json');
  assert.ok(zones.zones.length >= 3);
  assert.ok(profiles.targets.mobileLow);
  assert.ok(profiles.targets.desktop);
  assert.equal(profiles.adaptiveQuality.enabled, true);
});
