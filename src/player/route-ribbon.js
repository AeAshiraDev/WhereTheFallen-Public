// Geometry is kept in world coordinates; caller rebases it for the renderer.
const EPS=.028, HALF=.057;
const add=(a,b,k=1)=>a.map((v,i)=>v+k*b[i]);
const sub=(a,b)=>add(a,b,-1);
const dot=(a,b)=>a.reduce((v,x,i)=>v+x*b[i],0);
const len=a=>Math.hypot(...a);
const unit=a=>{const n=len(a);return n>1e-6?a.map(x=>x/n):null;};
const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x];
const triangle=(out,a,b,c)=>out.push(...a,...b,...c);
function quad(out,a,b,c,d){triangle(out,a,b,c);triangle(out,a,c,d);}
function strip(out,a,b,side){
  quad(out,add(a,side,-HALF),add(a,side,HALF),add(b,side,HALF),add(b,side,-HALF));
}
function arrow(out,p,forward,side,size=1){
  const root=add(p,forward,-.16*size);
  triangle(out,add(p,forward,.24*size),add(root,side,.15*size),add(root,side,-.15*size));
}
const point=p=>[p.x+.5,p.y+EPS,p.z+.5];
export function routeRibbon(path,index=0,destination=null){
  const out=[];
  for(let i=index+1;i<Math.min(index+33,path.length);i++){
    const a=point(path[i-1]),b=point(path[i]),d=[b[0]-a[0],0,b[2]-a[2]],side=[-d[2],0,d[0]];
    if(Math.abs(d[0])+Math.abs(d[2])!==1)continue;
    const rise=b[1]-a[1];
    if(rise>3.01||rise< -1.01)continue;
    if(Math.abs(rise)<.001){
      strip(out,a,b,side);
      if(i%2===0)arrow(out,add(a,d,.55),d,side);
    }else{
      // The riser lies just outside the higher block, never inside it.
      const low=add(a,d,.5-Math.sign(rise)*EPS);
      const high=[low[0],b[1],low[2]];
      strip(out,a,low,side);strip(out,low,high,side);strip(out,high,b,side);
      arrow(out,add(low,[0,1,0],rise*.55),[0,Math.sign(rise),0],side,.82);
    }
    // Close the corner between perpendicular strips at the block center.
    const [x,y,z]=b;
    quad(out,[x-HALF,y,z-HALF],[x+HALF,y,z-HALF],[x+HALF,y,z+HALF],[x-HALF,y,z+HALF]);
  }
  // For a reachable side approach, extend only to the real bounding-box
  // face. Do not connect diagonal/vertical gaps or unloaded partial paths.
  if(destination&&path.length&&path.length<=index+33){
    const last=path.at(-1),{x,y,z,bounds}=destination;
    const dx=x-last.x,dz=z-last.z,dy=last.y-y;
    if(Math.abs(dx)+Math.abs(dz)===1&&dy>=bounds[1]-EPS&&dy<=bounds[4]+EPS){
      const from=point(last),to=from.slice(),side=[-dz,0,dx];
      if(dx)to[0]=x+(dx>0?bounds[0]:bounds[3]);
      else to[2]=z+(dz>0?bounds[2]:bounds[5]);
      // If the target is inset (e.g. a chest), only bridge a narrow gap.
      if(len(sub(from,to))<=.65)strip(out,from,to,side);
    }
  }
  return out;
}

// Bounded first-hit rays inside the camera view, so the fallback never picks
// the back side of a wall or looks through a nearer surface.
export function nearestGuideSurface(eye,forward,spanX,spanY,cast,goal){
  const right=unit(cross(forward,[0,1,0]))??[1,0,0],up=unit(cross(right,forward));
  if(!up)return null;
  const toward=unit(sub(goal,eye));
  const candidates=[];
  if(toward&&dot(toward,forward)>.01){
    const z=dot(toward,forward);
    if(Math.abs(dot(toward,right)/z)<spanX*.92&&Math.abs(dot(toward,up)/z)<spanY*.92)candidates.push(toward);
  }
  for(const v of [0,-.48,-.88,.55,.88])for(const u of [0,-.48,.48,-.88,.88]){
    candidates.push(unit(add(add(forward,right,u*spanX),up,v*spanY)));
  }
  let best=null,score=Infinity;
  for(const ray of candidates){
    const hit=cast(ray);
    if(!hit||hit.distance<.13||hit.normal[1]<0)continue;
    const candidate=hit.distance+(1-dot(ray,forward))*.14;
    if(candidate<score){best=hit;score=candidate;}
  }
  return best;
}
export function surfaceGuide(hit,goal,forward){
  const {normal,point,bounds}=hit;
  const axis=normal.findIndex(n=>n!==0);
  if(axis<0)return [];
  const spans=[0,1,2].filter(i=>i!==axis);
  const size=Math.min(1.25,...spans.map(i=>(bounds[i+3]-bounds[i])/.8));
  if(size<.17)return [];
  const flatten=v=>add(v,normal,-dot(v,normal));
  const center=point.slice();
  for(const i of spans){
    const pad=.37*size;
    center[i]=Math.min(bounds[i+3]-pad,Math.max(bounds[i]+pad,center[i]));
  }
  center[axis]=bounds[axis+(normal[axis]>0?3:0)]+normal[axis]*EPS;
  const heading=unit(flatten(sub(goal,center)))??(axis===1?unit(flatten(forward))??[0,0,-1]:[0,1,0]);
  const side=unit(cross(normal,heading)),out=[];
  strip(out,add(center,heading,-.34*size),add(center,heading,.05*size),side);
  arrow(out,center,heading,side,1.22*size);
  return out;
}

export function surfaceSpot(hit){
  const {normal,point,bounds}=hit,axis=normal.findIndex(n=>n!==0);
  if(axis<0)return [];
  const [u,v]=[0,1,2].filter(i=>i!==axis),center=point.slice();
  const size=Math.min(.12,hit.distance*.028,(bounds[u+3]-bounds[u])*.40,(bounds[v+3]-bounds[v])*.40);
  if(size<.003)return [];
  for(const i of [u,v])center[i]=Math.min(bounds[i+3]-size,Math.max(bounds[i]+size,center[i]));
  center[axis]=bounds[axis+(normal[axis]>0?3:0)]+normal[axis]*EPS;
  const shift=(i,k)=>center.map((x,j)=>x+(i===j?k:0));
  const out=[];
  quad(out,shift(u,-size),shift(v,-size),shift(u,size),shift(v,size));
  return out;
}
