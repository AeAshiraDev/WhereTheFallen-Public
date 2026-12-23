# Native viewer integration

The upstream pin and original bundled JavaScript SHA-256 are in build-info.json. The copied PowerToolsViewer.java.txt describes the original viewer API. This folder includes its compatible compiled build with a local game bridge; the PowerTools repository is not a runtime dependency.

For this pinned build, the integration adds these hooks:
1. In the 3D panel's compiled $Ub function, use a fresh identity stack and bracket rendering with begin/end when cpmWorldBridge is present.
2. In hXb, report the texture name used by each render stage.
3. In eYb, capture 3D draw packets (indexed triangles, vertex layout and glow flag) instead of drawing the private preview, leaving 2D alone.
4. In LXb, report native texture uploads.
5. The after-pose callback accepts blended position and rotation for roots as well as custom parts, and scale for non-root cubes.
6. In BVb, use the host's distance-based gait phase and eased walk weight for the vanilla limbs.

The host applies the game camera, world depth buffer and player transform. The licensed CPM decoder itself is unchanged. Do not substitute another compiled viewer build without remapping and testing these hooks. No remote model resources are allowed by the iframe's content security policy; data/blob reads are needed by the embedded runtime.

7. The project animation selector also accepts the host equipment-pose bitmask (elytra/armor); exported models are unchanged.
8. The solid-color Glow stage is distinct from ordinary solid-color rendering, captured as emissive and excluded from diffuse shading.
9. The native project preview samples authored Light and Eye Glow from host controls; these inputs do not change the world light or the model file.
10. In the live world the host requests a native pose before drawing each changed visible frame. The hidden viewer skips its own render loop and 3D GPU uploads in capture mode. Crowd Lab still samples from the native loop for baked poses.
11. Orbit follows the add-on CameraPreviewController, ModelRenderManagerMixin and OrbitModelPitchMixin split: use post-animation vanilla HEAD root rotation for the current frame and send the same angles to the authored HEAD_ROTATION_YAW/PITCH tracks for project parts.

12. The capture tags index ranges for the head root, named custom head/neck branches, and head-slot items. The host skips those ranges only in the local FPS color pass. Orbit and shadows draw the full geometry without a second sample or buffer.

13. Gear bits 4–7 map to the four equipped armor poses independently; bit 1 remains the full-set preview. Both native projects and exported files select authored armor poses from these bits.

14. For project locomotion tracks with PowerTools speed metadata, the game samples each authored period using its configured movement reference, multiplier limits and smoothing. Tracks without speed metadata and exported CPM use the compatible distance-based stride clock; setup/finish, emotes and other poses retain their own clock. The opt-in player skin replaces only a single compatible 64x64 render texture, never the underlying file.

15. Authored value properties resolve the visibility they own after pose tracks, with missing keys using authored base visibility. World atlas sampling preserves native UVs and uses nearest repeat where supported. Model-local offsets are added in view space to avoid losing fine layer separation at high world coordinates.

16. The native Box UV edge guard uses 0.064 texel per edge (the original 64px behavior), not a fixed 0.001 of the atlas. This preserves high-resolution facial and thin-box strips. Explicit per-face UVs, including mirrored faces, stay unchanged.

17. Wildgrid reads bounded PowerTools animation-input metadata from CPM projects, evaluates supported local gameplay values without evaluating model scripts, and uses native animation groups and stage clocks. Explicitly unsupported inputs stay unavailable; combo routes and exported-model condition metadata are not implemented. Value and toggle layer overrides are kept per loaded project; UI profiles are browser-local.

18. Held Condition custom poses keep sampling until the gate closes, regardless of the gesture loop checkbox. Non-looping pulse rules (e.g. landing) finish once. Setup/Finish links attach to the full native play group; phase transitions bypass the default blend and outgoing Finish tracks compose over the new base without resetting it.
 
19. Local movement condition directions project post-collision travel onto the body yaw, with a stationary dead zone and 55-degree cones. Tune Conditions overrides numeric comparison thresholds per model/rule in local browser storage, leaving input velocity, physics, and authored CPM files unchanged.

20. World-driven quad capture unwraps only known forwarding buffers and a single native transformed buffer, then emits the identical Float64 packed replay fields directly. Unrecognized paths and non-world mode retain the previous renderer. No model, animation, UV, lighting, atlas or frame-rate changes.

21. The hidden world-driven CPM renderer skips editor mouse-picking-only triangle construction when no selected outline can be drawn. Editor and preview paths and selected outlines stay unchanged. Actual native per-frame position, index, glow/UV, hand transforms, and texture bytes matched with identical animation clocks.

22. Normal world-only node collection reuses the native part ID/name and head classification for each loaded model generation, and a frame-local direct ID lookup. Every dynamic visibility, pose, scale, tint, size and offset is refreshed, including the full nodes() API. Capture-only viewers and other previews retain native collection.

23. World-driven native tree pre/post render recursion iterates the same children directly; no per-node temporary Java callback. Editor and capture-only paths retain original recursion. Animation, copy transforms and full geometry unchanged.

24. World-driven polynomial splines with validated unit-spaced integer knots use the direct segment index instead of a binary search. The same polynomial coefficients and phase subtraction are retained. Nonuniform knots, signed negative zero, NaN and non-world preview use the original lookup.

25. Normal world-driven authored cube rest reset avoids the temporary rotation cloned by the generic reset and immediately replaced with the degree-to-radian rotation. The same offset, position, scale copies, visibility, color, flags and attachment data remain; roots, unknown subclasses and editor paths use the original reset. No mutable-vector reuse.

26. Experimental opt-in WebGL2 world GPU palette skips expansion of supported immutable quad mesh commands, uploads local geometry and per-pose matrices, then transforms in the normal color/shadow vertex shader. Mixed/unsupported packets retain exact CPU replay; CPU remains default; GL1 and capture-only viewers use original path. No animation cadence or model detail changes.

- Exact dirty atlas bounding box: scan vertical limits first, then horizontal pixels only outside established bounds; full atlas copy and unaligned fallback retained. Cache dirtybounds1.

- World-only known QuadMesh and no-op mesh render-stage wrappers cached within synchronous pass; invalidated on flush or unknown mesh. cache stagecache1.

- World-driven identity matrix multiplication shortcut with signed-zero normalization and nonfinite fallback; exact local 1 scale, +0 translation/rotation only. cache identity1.

- Exact all-constant polynomial spline fast path for valid world-driven phase; signed zero and range fallback preserved. Cache constspline1.

- World-driven bounded dense ID lookup replaces per-frame Map for ordinary loaded node IDs; length reset prevents stale lookup, large/invalid counters use Map. Cache denseids1.

- Outer matrix values copied by eW once and shared across LV compact commands. Optional direct GL2 uses 8 texels per command plus shared outer rows, 14-texel fallback for high-row/low-sharing packets; CPU replay unaffected. Cache outerpalette1.

- Hidden gameplay runtime opts into cpmWorldSuppressEditorOutlines. The native editor overlay traversal returns before inspecting selection; standalone/editor, capture-only and non-world paths retain existing behavior. Model geometry, texture, transforms and held item paths unchanged. Cache gameplayeditor1.

- Gameplay-only animation texture destination hints: remember exact clipped destination rectangles for known AnimatedTex writes, compute true dirty extent within them at upload. Unknown writes, source replacement, shared array buffers, initial upload, and non-world paths fall back to full pixel comparison. Full CPU copy and revision semantics retained; no texture cadence changes. Cache atlashint1.

- Hidden world-only loaded CPM project reset uses a precompiled preorder list. Exact original pre-render reset and post-render copy transform operations remain ordered. Registered model list mutations, model reload/root replacement and queued callbacks invalidate or fall back to live traversal. Standalone/editor/capture-only retain original recursion. Cache flatreset1.

- Loaded gameplay CPM project node collector captures original rendered preorder and metadata records once for each valid authored reset-plan token, definition and load epoch. Rebuild on topology invalidation/root change. Dynamic fields and per-frame ID lookup are refreshed normally. Other viewer modes use original recursive collection. Cache flatnode1.

2026-12-24: scalarnode1 splits ordinary planned node capture from rare root capture and computes size*scale as scalar values without temporary rU; all live values and original fallback preserved. 52,586,600 same-frame fields and 53,658,920 frozen geometry/texture/index words exact.

2026-12-24: renderwalk1 uses guarded direct live native wZ/cfb child traversal in hidden world loaded projects; preserves all draw/visibility/transform semantics; 1,892,304 exact child refs and 53,658,920 frozen geometry/index/texture words. Original renderer for other paths.

2026-12-24: curvededup1 compiles exact equivalent interpolation curves within a track in hidden world loaded projects, evaluates unique curves once per phase, performs all original per-part writes. 12,570,180 exact live channels; 139,512,760 frozen geometry/index/texture words. Unsupported/fallback native path retained.
