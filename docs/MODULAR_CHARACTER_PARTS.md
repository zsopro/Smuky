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


## Geometry quality gate and GLB export

The reusable package exposes `inspectCharacterGeometry(root, options)` from the core API. It performs a non-mutating preflight over mesh position buffers and triangle indices, checking finite coordinates, minimum vertex counts, triangle index alignment, and index bounds. Degenerate triangles and missing materials are reported as warnings so projects can choose their own acceptance policy.

The package entry point also exports:

- `exportCharacterGLB(root, { GLTFExporter, options, validate })`: creates a binary GLB using an injected Three.js `GLTFExporter`. Injection keeps the engine independent of a particular Three.js version and bundler.
- `createGLBBlob(arrayBuffer)`: wraps the binary result in a `model/gltf-binary` Blob. It does not trigger a browser download or access the DOM.

Consumer example:

```js
import { GLTFExporter } from "three/addons/exporters/GLTFExporter.js";
import { createCharacterBase, exportCharacterGLB, createGLBBlob } from "./src/character/index.js";

const { root } = createCharacterBase(THREE, profile);
const { arrayBuffer, report } = await exportCharacterGLB(root, { GLTFExporter });
const blob = createGLBBlob(arrayBuffer);
// The consuming application decides whether to save, upload, or preview the Blob.
```

The export API is intentionally separate from UI/download behavior. This allows browser apps, desktop wrappers, and server-side pipelines to reuse the same character geometry and export validation.


## Procedural rig

The composer now returns `parts.rig`, a renderer-independent controller built from stable pivot groups:

- `parts.body.pivots.torso`
- `parts.body.pivots.leftArm`
- `parts.body.pivots.rightArm`
- `parts.head`

The controller API is `setAction(name, timeSeconds)`, `update(timeSeconds)`, `reset()`, and `getState()`. Initial actions are `idle`, `wave`, `cheer`, `look`, and `turn`. The host supplies the animation clock; the module does not create timers or depend on a render loop.

A dedicated browser test page is available at `character-engine-test.html`. It builds a project-neutral character from profile controls, tests rig actions, supports orbit controls, and exports GLB through the shared quality gate.


## Advanced rig extension: legs and knees

The procedural body provides stable pivots for shoulders, elbows, wrists, finger groups, hips, knees, and ankles in addition to the torso. Arms are built from separate upper-arm and forearm geometry; hands contain independently grouped finger meshes. Legs have separate upper/lower geometry and an ankle pivot for foot motion. The rig discovers these optional pivots and keeps compatibility with older/custom body implementations. Existing `arms` and `hands` arrays continue to expose mesh references. The rig controller discovers these pivots when present, preserving compatibility with older/custom body implementations that only provide torso and arms. Idle, wave, and cheer include subtle lower-body poses.

## Animation state machine

`createAnimationStateMachine(rig, options)` coordinates reusable rigs through `play(name, { now, duration, loop, easing })`, `update(now)`, `stop(now, { resetTo })`, and `getState()`. It validates actions and time values, supports linear/smoothstep/ease-in-out progress, finite or looping durations, and exposes previous/current action plus progress/status. The consumer supplies monotonic seconds; no timer or render loop is created. The rig action changes immediately: progress is transition metadata, not a visual crossfade.

## Rig pose transitions

The rig exposes `transitionTo(action, now, duration)`. It snapshots the current joint rotations, evaluates the target action pose, and interpolates each available pivot with smoothstep easing over the host-supplied time. `setAction` remains an immediate compatibility API. The state machine uses `transitionTo` when a positive duration is supplied and the rig supports it; custom legacy rigs continue to work with immediate action switching.


## Facial expression controller

The composer exposes `parts.faceController`, created independently from the body rig. The public API exports `createFaceController(face)`. Supported expressions are `neutral`, `happy`, `sad`, `angry`, `surprised`, and `talking`; `setExpression(name)` updates available mouth meshes and brow transforms. `setGaze(x, y)` (also `lookAt`) clamps normalized gaze inputs to -1..1. `blink(closed)` applies or releases a deterministic eye-scale pose. The host owns blink timing and animation scheduling; this module creates no timers and has no dependency on the body rig.


## Coordinated character behavior

The composer now exposes `parts.behavior`, a host-clock-driven coordinator that combines the body rig and face controller. Its API is `play(action, options)`, `setMood(mood)`, `lookAt(x, y)`, `blink(closed)`, `update(timeSeconds)`, `stop(timeSeconds)`, and `getState()`. Supported moods are neutral, happy, sad, angry, surprised, and talking. Idle blinking is scheduled deterministically from the supplied monotonic clock; no timers, DOM APIs, or render loop are created. The lower-level rig and face controller remain independently usable.

## Portable profile persistence

The core exports `serializeCharacterProfile(profile)` and `deserializeCharacterProfile(json)`. The JSON envelope carries a format identifier and explicit schema version. Unknown versions, malformed JSON, and invalid profiles are rejected rather than silently coerced. The API returns normalized immutable profile data; storage location and synchronization remain the responsibility of the embedding application.


The optional `createCharacterProfileRepository(storage, options)` adapter adds namespaced `save`, `load`, `remove`, and `list` operations on top of the versioned profile format. Pass browser `localStorage` or a compatible storage implementation explicitly. The core never reads browser globals and does not synchronize data to a server.


## Landmark-driven facial geometry

`deriveFaceParameters(landmarks)` converts the editable 16-point face landmark set into normalized face proportions. `generateFaceVariants(landmarks, seed)` creates four bounded candidate profiles. Pass one candidate's `parameters` as `profile.faceParameters` to `createCharacterBase`; the composer applies the measured face width, eye spacing/size/level, nose dimensions/projection and mouth width/level to actual 3D geometry. The face remains procedural and editable: no source photo is embedded as a texture and no remote AI service is required.


## GLB import validation

`importCharacterGLB(arrayBuffer, { GLTFLoader, validate })` complements export with an injected Three.js GLTFLoader. It validates the GLB magic, version and declared byte length before parsing, then runs the same geometry preflight against the imported default scene. The consumer still owns file selection, download, scene disposal and renderer integration.


## Photo Character Studio

The standalone `photo-character-studio.html` workflow accepts a local portrait, runs capture-quality analysis and conservative landmark suggestions, lets the user drag all 16 editable landmarks, and generates four procedural 3D face candidates. The chosen candidate can be saved as a versioned character profile JSON file. The page links to the Multi-View Studio for a separate silhouette-based full-body reconstruction. The original photograph is not uploaded or embedded in the saved profile.


The browser test page also provides a real Three.js GLB round-trip action: it exports the current composed character, parses the resulting binary with the injected GLTFLoader, and reports original/imported mesh and triangle counts. This is a manual browser acceptance control in addition to the deterministic injected-loader unit tests.


## Complete profile portability and persistence contract

The stable package entry point (src/character/index.js) exports the complete profile API:

- validateCharacterProfile and normalizeCharacterProfile validate identity, colors and bounded numeric parameters. Normalization clones JSON-compatible input into a deeply immutable profile; it does not freeze or retain caller-owned nested objects.
- serializeCharacterProfile and deserializeCharacterProfile use the smuky-character-profile envelope with an explicit schema version. Unknown format/version, malformed JSON, invalid profile values, circular references, exotic objects and non-JSON values are rejected.
- createCharacterProfileRepository(storage, { namespace }) provides namespaced save, load, remove and list operations over an injected localStorage-compatible adapter. Storage errors are propagated to the host; no hidden network sync or browser-global storage access occurs in the portable core.
- createComposablePhotoProfiles(base, confirmedLandmarks, options) turns user-reviewed photo landmarks into four validated, immutable profiles suitable for the normal composer.

The Character Engine browser test page exercises the host integration: save/load/delete in local browser storage, portable versioned JSON import/export, GLB download, and an actual Three.js GLB export/import round-trip. Browser local storage remains local to the current browser profile/device; JSON export is the portable transfer mechanism. The core itself remains independent of browser storage and file-picker APIs.

The GLB exporter always requests binary output, including the callback-based Three.js exporter API. It validates the GLB header, version, byte length and generated/imported geometry before returning a model. Exporter/loader implementations are injected so consuming projects can select a compatible Three.js release.


## Geometric eyelids and blink control

The reusable face builder now returns two independent eyelid pairs through `face.eyelids`. Each eye owns a named upper and lower skin-colored 3D lid mesh; the parts move from their open positions toward the eye center during a blink. `createFaceController(face)` exposes `setBlinkProgress(0..1)` for host-driven interpolation and keeps `blink(true|false)` as the deterministic close/open shortcut. Custom legacy face objects without eyelid meshes retain the previous eye-scale blink fallback. The behavior controller continues to own no timers or render loop; the host supplies time and calls its update method.


## Main composer face integration

The project-neutral `createCharacterBase()` now uses `createFaceGeometry()` as the actual named `face-base` mesh instead of a generic ellipsoid head shell. The geometry is built from the same serializable `profile.faceParameters` passed to the facial feature builder, with stable defaults for width, height, and chin length. The resulting mesh is exposed as `parts.faceBase` and `parts.face.base` for inspection and downstream tooling. The existing face parts, controller, and profile contract remain available.


## Character asset acceptance gate and master-model workflow

The project exports `inspectCharacterAsset(root, options)` from the stable character core API. It combines the geometry preflight with asset-level checks for mesh/triangle budgets, world-space bounds, scale and required named parts. The report includes bounds, mesh/vertex/triangle counts, part names, warnings and actionable errors. This is a technical integrity gate only: it cannot determine whether a character is cute, on-style, proportionally pleasing or visually faithful to a reference.

Recommended master-model workflow:
1. Import a hand-authored or externally-created GLB using `importCharacterGLB`.
2. Run `inspectCharacterAsset` and fix missing geometry, bad scale, malformed indices and missing required named parts.
3. Preserve the accepted master GLB as the immutable visual baseline.
4. Derive new characters by editing a copy of the master, retaining its topology/material quality and stable named-part contract wherever possible.
5. Compare front, side, rear and three-quarter views in the browser; human visual approval is mandatory before a derivative becomes a production cast member.
6. Keep the original editable source project (for example Blender) alongside the GLB. A GLB alone is not a guaranteed sculpting source.

Parázs lower-body revision:
- The previous lower-body implementation used a curved tube plus multiple return curls; this repeatedly produced a ring/serpent silhouette in the viewer.
- The replacement uses one beveled, extruded, asymmetric solid flame silhouette as the lower body, with a single restrained surface streak and vertex-level wave animation.
- Hair locks are broader and swept back, and the forearms cross the chest rather than looping under the chin.
- These source-level regression tests protect the intended structure. They do not replace browser/WebGL visual acceptance.
