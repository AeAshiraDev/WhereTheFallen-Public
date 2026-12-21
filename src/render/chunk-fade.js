// Complements use the SAME coverage mask in both shaders. The pattern never
// changes with time; only the cutoff moves, avoiding temporal shimmer.
export const CHUNK_FADE_SECONDS=.42;
export const advanceChunkFade=(value,target,dt)=>{
  const step=Math.max(0,Math.min(dt,.075))/CHUNK_FADE_SECONDS;
  return target>value?Math.min(target,value+step):Math.max(target,value-step);
};
export const chunkFadeShader=[
'float wgDither2(vec2 p){return mod(p.x*2.0+p.y*3.0,4.0);}',
'float wgChunkMask(vec2 p){',
'  vec2 q=mod(floor(p),4.0);',
'  return (4.0*wgDither2(mod(q,2.0))+wgDither2(floor(q*.5))+.5)/16.0;',
'}',
].join('\n');