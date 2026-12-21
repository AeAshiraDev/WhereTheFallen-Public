const clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>{x=clamp(x);return x*x*(3-2*x);};
export function portalRuneColor(code,palette){
  const words=[(code>>8)&15,(code>>4)&15,code&15].map(i=>palette[i][3]);
  return [1,3,5].map(i=>words.reduce((sum,hex)=>sum+parseInt(hex.slice(i,i+2),16),0)/(3*255));
}
export const portalDistanceBlend=(distance,mobile=false)=>1-smooth((distance-(mobile?17:26))/(mobile?19:30));
// Keep outgoing live targets in their own slots until they have faded. A fourth
// gate cannot unexpectedly overwrite a visible gate's framebuffer.
export function selectPortalViews(slots,candidates,dt,mobile=false){
  const available=new Map(candidates.map(e=>[e.gate.id,e]));
  const priority=e=>e.aperture.w*e.aperture.h/(1+e.distance*.018);
  const ranked=candidates.filter(e=>portalDistanceBlend(e.distance,mobile)>.002).sort((a,b)=>{
    const score=e=>priority(e)*(slots.some(s=>s?.id===e.gate.id)?1.28:1);
    return score(b)-score(a)||a.distance-b.distance;
  });
  const wanted=new Set(ranked.slice(0,3).map(e=>e.gate.id));
  const ease=dt=>1-Math.exp(-Math.max(.001,Math.min(.05,dt))*12);
  const active=[];
  for(let i=0;i<3;i++){
    let s=slots[i];
    if(s&&!available.has(s.id)){slots[i]=s=null;}
    if(s){
      const e=available.get(s.id);
      const fade=wanted.has(s.id)?portalDistanceBlend(e.distance,mobile):0;
      if(!wanted.has(s.id)&&s.mix<.035){slots[i]=null;continue;}
      active.push({e,slot:i,state:s,target:fade});
    }
  }
  for(const e of ranked.slice(0,3)){
    if(slots.some(s=>s?.id===e.gate.id))continue;
    const i=slots.findIndex(s=>!s);if(i<0)break;
    const state={id:e.gate.id,mix:0};slots[i]=state;
    active.push({e,slot:i,state,target:portalDistanceBlend(e.distance,mobile)});
  }
  return active.map(v=>({...v,blend:(ready)=>{
    const goal=ready?v.target:0;
    // Crossing must not see a fresh opaque panel on a near return view.
    if(ready&&v.e.distance<3&&v.target>.99){v.state.mix=1;return 1;}
    v.state.mix+=(goal-v.state.mix)*ease(dt);
    return v.state.mix;
  }}));
}
