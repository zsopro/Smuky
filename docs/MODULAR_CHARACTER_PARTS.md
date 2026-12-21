# Modular Character Parts

The character builder is composed from independently reusable part builders.

## Public API
Import from `src/character/parts/index.js`:
- `createSmukyFace(THREE, headGroup, materials)` returns eye/brow references and switchable mouth-expression meshes.
- `createFlameHair(THREE, headGroup, hairMaterial, seed)` creates a standard flame hairstyle.
- `createParazsHair(THREE, headGroup, redMaterial, orangeMaterial)` creates the denser Parázs crest.
- `createFlameMantle(THREE, color, seed)` returns `{ mesh, update(time) }` for a volumetric, animated flame lower body.
- `createCharacterBody(THREE, parent, { skin, accent, proportions })` creates a torso, crossed arms, and hands, returning stable references.
- `createCharacterAccessory(THREE, head, root, type, materials)` creates optional profile-selected accessories and returns their meshes.

The builders depend only on the shared injected-Three.js primitives. They do not import the Smuky game, DOM, viewer, or project-specific asset paths.

## Ownership and lifecycle
- The parent character group owns child meshes.
- The scene/character owner disposes generated geometries and materials when replacing a model.
- `createFlameMantle.update(time)` updates its own position attribute and recomputes normals; callers pass seconds on a monotonic animation clock.
- Face expression parts are returned explicitly so an animation controller can switch visibility without searching the scene graph by name.

## Composition order
1. Validate/normalize a character profile using `core/profile.js`.
2. Create materials using `core/materials.js`.
3. Create a head group and compose face + hair parts.
4. Compose torso/arms using `createCharacterBody`; add optional profile accessories using `createCharacterAccessory`.
5. Compose the lower-body part (flame mantle, smoke tail, or another silhouette).
6. Attach an optional animation controller; geometry creation itself remains usable without the game loop.

## Extension rules
- Keep character-specific dimensions and colors in profiles/configuration.
- Keep reusable mesh algorithms in `core/` or `parts/`.
- Keep cast selection, UI, game actions, and smoke shaders outside the portable core.
- Avoid duplicating curve/tube generation; use the shared geometry primitives.
- Every new part should expose a small API, stable mesh names, finite geometry, and unit tests. The composed root also exposes `userData.parts` references for head, body, face, hair, accessories, and flame so animation/export tools do not need fragile scene-name searches.

## Validation
`npm test` runs the full project suite. `tests/character-parts.test.js` verifies that the face, hair, and flame-tail modules build finite, separately named geometry and that the flame tail updates over time.
