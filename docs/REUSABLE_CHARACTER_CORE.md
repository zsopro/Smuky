# Reusable Smuky Character Core

## Purpose
The character core separates renderer-independent character data from reusable Three.js geometry primitives. A new project can reuse `src/character/core/` without copying the Smuky cast or the game-specific animation system.

## Module map
- `materials.js` — validated standard-material creation.
- `geometry-primitives.js` — ellipsoids, curved tubes, and tapered volumetric flame locks.
- `profile.js` — validation and normalization of serializable character profiles.
- `index.js` — stable public entry point.
- `smuki-cast.js` — Smuky-specific presets, expressions, smoke shaders, and animation orchestration. It now consumes the shared core instead of owning duplicate primitive builders.

## Character profile contract
Required fields:
- `id`, `name`, `body`, `smokeStyle`: non-empty strings.
- `skin`, `accent`, `hair`, `smoke`: integer RGB hex values in `0x000000..0xffffff`.

Optional fields:
- `palette`: named CSS-style hex colors (`#RRGGBB`).
- `proportions`: named positive dimensionless multipliers in the range `(0, 5]`.

Use `validateCharacterProfile(profile)` for diagnostics or `normalizeCharacterProfile(profile)` at a builder boundary. Normalization returns a shallow immutable profile with immutable `palette` and `proportions` objects. Keep geometry scale and color values out of the builder where possible; put them in the profile.

## Geometry API
```js
import {
  createStandardMaterial,
  createEllipsoid,
  createTubeMesh,
  createTaperedFlameLock,
  normalizeCharacterProfile
} from "./core/index.js";
```

All Three.js constructors are injected. This keeps the core decoupled from a particular Three.js import/version and lets tests use lightweight mocks.

- `createEllipsoid(THREE, parent, material, [x,y,z], [sx,sy,sz], name)`
- `createTubeMesh(THREE, points, radius, material, options)`
- `createTaperedFlameLock(THREE, parent, points, material, options)`
- `createStandardMaterial(THREE, color, roughness, options)`

Coordinate convention: Y-up; the front of a character faces +Z. Geometry builders set shadow flags and stable mesh names. The caller owns material and geometry disposal.

## Reuse in another project
1. Copy the complete `src/character/core/` directory.
2. Keep the same injected-Three.js API and coordinate convention.
3. Define a project-specific profile object; do not copy `SMUKI_CAST` unless the project actually uses Smuky characters.
4. Compose the shared primitives in a project-specific builder.
5. Add profile validation and geometry regression tests before adding animation.
6. Treat animations, game actions, smoke shaders, UI, and asset loading as optional adapters rather than dependencies of the core.

## Tests
Run `npm test`. The core suite checks all built-in Smuky profiles, malformed profile rejection, material validation, finite geometry, triangle indices, and early input validation. The existing face and multi-view suites remain independent.

## Current limitations
This is a reusable procedural mesh foundation, not a universal character AI. It does not infer anatomy, UV unwrap meshes, rig arbitrary characters, or guarantee print-manifold export. Face, hair, body, accessories, and animation remain composable higher-level modules. For future projects, introduce a rig/skin layer only when articulated animation is required.
