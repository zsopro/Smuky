# Modular Character Parts

The character builder is composed from independently reusable part builders.

## Public API
Import from `src/character/index.js` for the stable package API, or from `src/character/parts/index.js` for part-only use. The project-neutral `createCharacterBase(THREE, profile)` composer builds head, face, hair, body, and accessories from injected Three.js and a serializable profile. It returns `{ root, head, materials, parts, profile }`.
- `createSmukyFace(THREE, headGroup, materials)` returns eye/brow references and switchable mouth-expression meshes.
- `createFlameHair(THREE, headGroup, hairMaterial, seed)` creates a standard flame hairstyle.
- `createParazsHair(THREE, headGroup, redMaterial, orangeMaterial)` creates the denser Parázs crest.
- `createFlameMantle(THREE, color, seed)` returns `{ mesh, update(time) }` for a volumetric, animated flame lower body.
- `createCharacterBody(THREE, parent, { skin, accent, proportions })` creates a torso, crossed arms, and hands, returning stable references.
- `createCharacterAccessory(THREE, head, root, type, materials)` creates optional profile-selected accessories and returns their meshes.

The package entry point `src/character/index.js` exports the composer, the existing Smuky cast builder, core primitives, and reusable part builders. A consuming project can import `createCharacterBase` without importing the Smuky game loop.

The builders depend only on the shared injected-Three.js primitives. They do not import the Smuky game, DOM, viewer, or project-specific asset paths.

## Ownership and lifecycle
- The parent character group owns child meshes.
- The scene/character owner disposes generated geometries and materials when replacing a model.
- `createFlameMantle.update(time)` updates its own position attribute and recomputes normals; callers pass seconds on a monotonic animation clock.
- Face expression parts are returned explicitly so an animation controller can switch visibility without searching the scene graph by name.

## Composition order
1. Call `createCharacterBase(THREE, profile)` to validate/normalize the profile, create materials, and compose head, face, hair, body, and accessories.
2. Add a lower-body part such as `createFlameMantle` or a project-specific silhouette.
3. Attach an optional animation controller; geometry creation itself remains usable without the game loop.

## Extension rules
- Keep character-specific dimensions and colors in profiles/configuration.
- Keep reusable mesh algorithms in `core/` or `parts/`.
- Keep cast selection, UI, game actions, and smoke shaders outside the portable core.
- Avoid duplicating curve/tube generation; use the shared geometry primitives.
- Every new part should expose a small API, stable mesh names, finite geometry, and unit tests. The composed root also exposes `userData.parts` references for head, body, face, hair, accessories, and flame so animation/export tools do not need fragile scene-name searches.

## Validation
`npm test` runs the full project suite. `tests/character-parts.test.js` verifies that the face, hair, and flame-tail modules build finite, separately named geometry and that the flame tail updates over time.
