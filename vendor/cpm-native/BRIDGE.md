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
