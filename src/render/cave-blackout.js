// A harmless cave apparition. Its round light sink follows a walkable patrol.
export const CAVE_BLACKOUT_RADIUS=5;
export const CAVE_SHADE_SPEED=1.50;
export const CAVE_TRAIL_HOLD=4.5;
export const CAVE_TRAIL_FADE=.8;
const CORE=.82,VERTICAL=5.25;
const smooth=(a,b,n)=>{n=Math.max(0,Math.min(1,(n-a)/(b-a)));return n*n*(3-2*n);};
const key=([x,y,z])=>x+','+y+','+z;
const mod=(x,n)=>((x%n)+n)%n;

export function buildCaveShadeRoute(site,solid){
  const {x,y,z,rx,rz,dx,dz,exits}=site;
  const at=(u,v,h=y)=>[x+u*dx-v*dz,h,z+u*dz+v*dx];
  const reads=new Map();
  const blocked=(x,y,z)=>{
    const id=x+','+y+','+z;
    if(!reads.has(id))reads.set(id,solid(x,y,z));
    return reads.get(id);
  };
  const open=([a,b,c])=>blocked(a,b-1,c)&&!blocked(a,b,c)&&!blocked(a,b+1,c);
  const room=Math.max(rx,rz)+34;
  const bounds=([a,b,c])=>Math.abs(a-x)<=room&&Math.abs(c-z)<=room&&Math.abs(b-y)<=8;
  function nearest(p){
    const [x,y,z]=p;
    for(let r=0;r<=3;r++)for(let a=-r;a<=r;a++)for(let b=-r;b<=r;b++){
      if(Math.max(Math.abs(a),Math.abs(b))!==r)continue;
      for(const h of [0,1,-1,2,-2]){
        const q=[x+a,y+h,z+b];if(open(q))return q;
      }
    }
    return null;
  }
  function expand(n,queue,seen){
    const [a,b,c]=n.p;
    for(const [u,v] of [[1,0],[0,1],[-1,0],[0,-1]])for(const h of [0,1,-1]){
      const p=[a+u,b+h,c+v],k=key(p);
      if(!bounds(p)||seen.has(k)||!open(p))continue;
      if(h>0&&blocked(a,b+2,c)||h<0&&blocked(a+u,b+1,c+v))continue;
      seen.add(k);queue.push({p,from:n,depth:n.depth+1});
    }
  }
  function path(start,end){
    const goal=key(end),queue=[{p:start,from:null,depth:0}],seen=new Set([key(start)]);
    for(let i=0;i<queue.length&&i<5200;i++){
      const n=queue[i];
      if(key(n.p)===goal){
        const out=[];for(let q=n;q.from;q=q.from)out.push(q.p);
        return out.reverse();
      }
      expand(n,queue,seen);
    }
    return null;
  }
  function beyond(exit){
    const p=exit.steps?.at(-1);
    if(!p)return null;
    const start=nearest([p.x,p.y,p.z]);
    if(!start)return null;
    const queue=[{p:start,from:null,depth:0}],seen=new Set([key(start)]);
    const [u,v]=exit.side;
    let best=start,score=-Infinity;
    for(let i=0;i<queue.length&&i<3400;i++){
      const n=queue[i],[a,b,c]=n.p;
      const wx=a-x,wz=c-z,forward=(wx*dx+wz*dz)*u+(wz*dx-wx*dz)*v;
      // Don't let the patrol turn back toward the hall or climb onto the surface.
      if(forward<(u?rx:rz)+1)continue;
      if(n.depth<36)expand(n,queue,seen);
      if(!blocked(a,b+4,c)&&!blocked(a,b+5,c)&&!blocked(a,b+7,c))continue;
      const value=forward*.62+Math.hypot(wx,wz)*.64+n.depth*.08;
      if(value>score){score=value;best=n.p;}
    }
    return best;
  }
  const a=Math.round(rx*.60),b=Math.round(rz*.59);
  const anchors=[at(a,2),at(a-2,b),at(-a+2,b),at(-a,-1),at(-a+2,-b),at(a-2,-b)];
  // Use up to two walkable branches. Connect their distant cells to the circuit,
  // keeping the apparition away from the hall between visits instead of circling it.
  if(exits?.length&&site.kind!=='vault'){
    const turn=mod(site.gx+2*site.gz,exits.length);
    const excursions=[];
    for(let i=0;i<Math.min(exits.length,2);i++){
      const e=exits[(turn+i)%exits.length],p=e.steps?.at(-3);
      if(p){
        const [u,v]=e.side,gate=[p.x,p.y,p.z],target=beyond(e);
        excursions.push([u===1?1:v===1?2:u===-1?4:5,target?[gate,target]:[gate]]);
      }
    }
    for(const [index,target] of excursions.sort((a,b)=>b[0]-a[0]))anchors.splice(index,0,...target);
  }
  // Vault wards need a predictable visit. Keep the patrol on a circuit around
  // the room, within sight of the ward before it turns back into the dark.
  if(site.kind==='vault')anchors.unshift(at(5,2));
  const targets=[...new Map(anchors.map(nearest).filter(Boolean).map(p=>[key(p),p])).values()];
  if(targets.length<3)return null;
  const points=[targets[0]];
  for(let i=1;i<targets.length;i++){
    const segment=path(points.at(-1),targets[i]);
    if(segment)points.push(...segment);
  }
  const closing=path(points.at(-1),points[0]);
  if(!closing||points.length+closing.length<16)return null;
  points.push(...closing);
  const cells=points.slice(0,-1),distances=[0];
  let length=0;
  for(let i=0;i<cells.length;i++){
    const p=cells[i],q=cells[(i+1)%cells.length];
    length+=Math.hypot(p[0]-q[0],(p[1]-q[1])*.65,p[2]-q[2]);
    distances.push(length);
  }
  return {cells,distances,length,speed:CAVE_SHADE_SPEED,offset:site.gx*9.17+site.gz*7.73+site.turn*6.13};
}

export function sampleCaveBlackout(route,time,reduced=false){
  if(!route?.length)return null;
  const {cells,distances,length,offset}=route,s=mod(time*(route.speed??CAVE_SHADE_SPEED)+offset,length);
  let i=0,j=cells.length;
  while(j-i>1){const mid=(i+j)>>1;if(distances[mid]<=s)i=mid;else j=mid;}
  const t=(s-distances[i])/(distances[i+1]-distances[i]);
  const p=cells[i],q=cells[(i+1)%cells.length],prior=cells[mod(i-1,cells.length)],next=cells[(i+2)%cells.length];
  // Round only the immediate block corners; keep the route aligned to the tunnel.
  function point(k){
    const linear=p[k]+(q[k]-p[k])*t;
    if(t<.22)return linear+(prior[k]-2*p[k]+q[k])*(.22-t)**2/(4*.22);
    if(t>.78)return linear+(p[k]-2*q[k]+next[k])*(t-.78)**2/(4*.22);
    return linear;
  }
  const foot=point(1);
  return {x:point(0)+.5,y:foot+.95,z:point(2)+.5,strength:1,reduced};
}
export function sampleCaveTrail(route,time,reduced=false){
  const head=sampleCaveBlackout(route,time,reduced);
  if(!head)return null;
  head.trail=[CAVE_TRAIL_HOLD*.5,CAVE_TRAIL_HOLD,CAVE_TRAIL_HOLD+CAVE_TRAIL_FADE]
    .map(delay=>sampleCaveBlackout(route,time-delay,reduced));
  return head;
}
const strengthAt=(x,y,z)=>1-smooth(CORE,1,Math.max(Math.hypot(x,z),Math.abs(y)));
export function caveBlackoutAt(w,x,y,z){
  if(!w||!w.strength)return 0;
  let px=(x-w.x)/CAVE_BLACKOUT_RADIUS,py=(y-w.y)/VERTICAL,pz=(z-w.z)/CAVE_BLACKOUT_RADIUS;
  let dark=strengthAt(px,py,pz);
  if(dark<1&&w.trail)for(let i=0;i<3;i++){
    const q=w.trail[i],qx=(x-q.x)/CAVE_BLACKOUT_RADIUS,qy=(y-q.y)/VERTICAL,qz=(z-q.z)/CAVE_BLACKOUT_RADIUS;
    const vx=px-qx,vy=py-qy,vz=pz-qz;
    const u=Math.max(0,Math.min(1,(px*vx+py*vy+pz*vz)/Math.max(.000001,vx*vx+vy*vy+vz*vz)));
    const s=strengthAt(px-u*vx,py-u*vy,pz-u*vz);
    dark=Math.max(dark,s*(i===2?1-smooth(0,1,u):1));
    if(dark>=1)break;
    px=qx;py=qy;pz=qz;
  }
  return dark*w.strength;
}
export function nearCaveBlackout(siteAt,cell,profile,eye,time,reduced,routeAt){
  if(profile==='legacy'||eye[1]<10)return null;
  const [x,y,z]=eye;
  let nearest=null,distance=43;
  for(let a=Math.floor((x-70)/cell);a<=Math.floor((x+70)/cell);a++)
    for(let b=Math.floor((z-70)/cell);b<=Math.floor((z+70)/cell);b++){
      const s=siteAt(a,b,profile);
      if(!s||!(s.kind==='ritual'||s.kind==='vault'||s.layout>0)||Math.abs(y-s.y-2)>14||Math.hypot(x-s.x,z-s.z)>77)continue;
      const w=sampleCaveTrail(routeAt(s),time,reduced);
      if(!w)continue;
      const d=Math.min(...[w,...w.trail].map(p=>Math.hypot(x-p.x,y-p.y,z-p.z)));
      if(d<distance){distance=d;nearest=w;}
    }
  return nearest;
}
// Keep auxiliary passes in the same rebased space as terrain; set per scene.
const frameShade=new WeakMap(), shadeLocations=new WeakMap();
const noShade={head:new Float32Array(4),trail:new Float32Array(12)};
export function setRenderCaveBlackout(gl,w,originX=0,originZ=0){
  if(!w){frameShade.delete(gl);return;}
  const frame=frameShade.get(gl)??{head:new Float32Array(4),trail:new Float32Array(12)};
  frame.head.set([w.x-originX,w.y,w.z-originZ,w.strength]);
  frame.trail[3]=w.trail?1:0;
  if(w.trail)for(let i=0;i<3;i++){
    const q=w.trail[i];frame.trail.set([q.x-originX,q.y,q.z-originZ,1],i*4);
  }
  frameShade.set(gl,frame);
}
export function bindRenderCaveBlackout(gl,program){
  if(!shadeLocations.has(program))shadeLocations.set(program,[gl.getUniformLocation(program,'uCaveDark'),gl.getUniformLocation(program,'uCaveTrail[0]')]);
  const [head,trail]=shadeLocations.get(program),frame=frameShade.get(gl)??noShade;
  if(head)gl.uniform4fv(head,frame.head);
  if(trail)gl.uniform4fv(trail,frame.trail);
}
export const caveBlackoutShader=`
uniform vec4 uCaveDark;
uniform vec4 uCaveTrail[3];
float wgShadeStrength(vec3 p){
  float d2=max(dot(p.xz,p.xz),p.y*p.y);
  if(d2<=${CORE*CORE})return 1.0;
  if(d2>=1.0)return 0.0;
  return 1.0-smoothstep(${CORE},1.0,sqrt(d2));
}
float wgCaveBlackout(vec3 world){
  if(uCaveDark.w<=0.0)return 0.0;
  const vec3 scale=vec3(${(1/CAVE_BLACKOUT_RADIUS).toFixed(5)},1.0/${VERTICAL},${(1/CAVE_BLACKOUT_RADIUS).toFixed(5)});
  vec3 p=(world-uCaveDark.xyz)*scale;
  float dark=wgShadeStrength(p);
  if(dark<1.0&&uCaveTrail[0].w>0.0){
    for(int i=0;i<3;i++){
      vec3 q=(world-uCaveTrail[i].xyz)*scale,v=p-q;
      float u=clamp(dot(p,v)/max(.000001,dot(v,v)),0.0,1.0);
      float s=wgShadeStrength(p-v*u);
      dark=max(dark,s*(i==2?1.0-smoothstep(0.0,1.0,u):1.0));
      if(dark>=1.0)break;
      p=q;
    }
  }
  return dark*uCaveDark.w;
}
`;
