// Small, deterministic square flames, sparks and smoke. Visual-only; no world
// edits, light sources or emitters created. Reuse one pool and one points draw.
export const FLAME_SOURCE_LIMIT=12,FLAME_PARTICLE_LIMIT=96;
const fract=n=>n-Math.floor(n);
const rand=(seed,i)=>fract(Math.sin(seed*127.1+i*311.7)*43758.5453);
export function flameAnchorFromPose(pose,ox=0,oz=0,seed=0){
 if(!pose)return null;
 // Original torch mesh has its wick at local +.20 to +.30. Anchor to
 // the wick, not the existing painted flame tip, so the new flame overlaps.
 return {x:pose[12]+pose[4]*.25+ox,y:pose[13]+pose[5]*.25,z:pose[14]+pose[6]*.25+oz,
  scale:Math.max(.3,Math.min(1,Math.hypot(pose[4],pose[5],pose[6])*1.15)),seed};
}
export function placedFlameAnchor(t){
 if(t.type!=='torch'&&t.type!=='cast_iron_crown_lit')return null;
 return {x:t.x+.5,y:t.y+(t.type==='torch'?.63:.96),z:t.z+.5,scale:t.type==='torch'?1:1.16,
  seed:t.x*17+t.y*31+t.z*47};
}
// Furnace vents use the same pool and draw as flames, with no fake light.
export function furnaceSmokeAnchor(x,y,z,dir=0,vent=true,front=false){
 const d=[[0,1],[-1,0],[0,-1],[1,0]][dir&3];
 return {x:x+.5,y:y+1.03,z:z+.5,scale:1,seed:x*17+y*31+z*47,kind:'furnace',vent,front,dx:d[0],dz:d[1]};
}
export function makePixelFlames(){
 const pool=Array.from({length:FLAME_PARTICLE_LIMIT},()=>({x:0,y:0,z:0,uv:[0,0,-4,0],tint:[1,1,1],age:0,life:1,size:.1}));
 const points=[];
 function build(anchors,time,low=false){
  points.length=0;
  const add=(a,dx,dy,dz,size,color,style,fade=1)=>{
   if(points.length>=pool.length)return;
   const p=pool[points.length],s=a.scale??1;
   p.x=a.x+dx*s;p.y=a.y+dy*s;p.z=a.z+dz*s;p.size=size*s;
   p.uv[2]=style;p.uv[3]=0;p.tint[0]=color[0];p.tint[1]=color[1];p.tint[2]=color[2];p.age=1-fade/7;p.life=1;
   points.push(p);return p;
  };
  let fires=0;
  for(const a of anchors)if(a?.kind==='wildfire'&&!a.volumeOnly&&fires++<32){
    const phase=time+rand(a.seed,0)*2;
    const p=add(a,0,0,0,.82,[1,1,1],-8,1);if(p)p.uv[3]=phase%64;
    if(!low&&!a.essentialOnly){
      const offset=.28*Math.sin(a.seed*1.41);
      const q=add(a,a.sideX*offset,-.06,a.sideZ*offset,.48,[1,1,1],-8,1);
      if(q)q.uv[3]=(phase+.62)%64;
    }
  }
  for(let n=0;n<Math.min(anchors.length,low?6:FLAME_SOURCE_LIMIT);n++){
   const a=anchors[n];if(!a)continue;
   const seed=a.seed??n,phase=time+rand(seed,0)*2;
   if(a.kind==='wildfire'){
    if(a.essentialOnly)continue;
    const v=fract(phase*1.32+.4);
    add(a,(rand(seed,20)-.5)*v*.30,.26+v*.55,(rand(seed,21)-.5)*v*.2,.038,[1,.56,.15],-4,(1-v)*.95);
    continue;
   }
   if(a.kind==='furnace'){
    // A few tiny embers at the vent, not a floating torch.
    const u=fract(phase*1.45+.2);
    if(a.vent)add(a,(rand(seed,27)-.5)*.12,.04+u*.29,(rand(seed,38)-.5)*.12,.038*(1-u*.45),[1,.48,.12],-4,(1-u)*.75);
    if(a.front){
      // Pixel flame silhouette is formed in the fragment shader, not a texture flipbook.
      const p=add(a,a.dx*.507,-.78,a.dz*.507,.205,[1,1,1],-7,1);if(p)p.uv[3]=phase%64;
    }
    continue;
   }
   const sway=Math.sin(phase*10.4)*.027;
   // Hot attached core stays visible even if every rising spark is in its fade.
   add(a,sway*.4,.027,0,.108,[1,.53,.11],-4,.99);
   add(a,-sway*.3,.058,0,.066,[1,.94,.50],-4,1);
   for(let i=0;i<(low?2:3);i++){
    const u=fract(phase*(1.55+i*.19)+i*.317),j=rand(seed,i+1)-.5;
    add(a,j*.065+sway*u,.07+u*.25,(rand(seed,i+9)-.5)*.07,.083*(1-u*.58),
      u<.37?[1,.86,.26]:u<.72?[1,.53,.10]:[.96,.23,.065],-4,Math.min(1,(1-u)*2.9));
   }
   const s=fract(phase*.77+.21);
   add(a,sway+s*.12,.25+s*.54,(rand(seed,29)-.5)*s*.22,.075+s*.095,[.34,.33,.32],-5,(1-s)*.42);
   if(!low){
    const u=fract(phase*1.21+.61);
    add(a,(rand(seed,17)-.5)*u*.24,.1+u*.42,(rand(seed,23)-.5)*u*.16,.036,[1,.46,.11],-4,(1-u)*.85);
   }
  }
  return points;
 }
 return {build,points};
}
