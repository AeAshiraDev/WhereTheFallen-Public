// Minecraft's two model pixels apply to the renderer, not to the feet position
// used by collision, camera, or network interpolation.
export const CROUCH_RENDER_OFFSET=2/16;
export function avatarRenderY(actor){
  return actor.y-(actor.sneaking?CROUCH_RENDER_OFFSET:0);
}
