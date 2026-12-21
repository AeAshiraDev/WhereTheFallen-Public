// Perspective 3D arrow using the center reticle as its aim origin.
const shape=[[-.59,.17],[0,1.16],[.59,.17],[.23,.17],[.23,-1],[-.23,-1],[-.23,.17]];
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const norm=v=>{const n=Math.hypot(...v)||1;return v.map(x=>x/n);};
const dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0);
const memory=new WeakMap();
const eye=[0,0,-5],light=norm([-.5,.82,-.36]);
const depth=p=>p[2];
export function compassDirection(view,point){
  const [x,y,z]=point;
  const cx=view[0]*x+view[4]*y+view[8]*z+view[12];
  const cy=view[1]*x+view[5]*y+view[9]*z+view[13];
  const forward=-(view[2]*x+view[6]*y+view[10]*z+view[14]);
  // Screen center is the camera axis. The HUD position of the icon does
  // not enter the calculation; an on-reticle mark points straight into depth.
  const axis=norm([cx,cy,forward]);
  return {axis,direction:forward<0?'behind':'ahead',
    elevation:axis[1]>.025?'up':axis[1]<-.025?'down':'level'};
}
// Build the model with no added bank around its pointing axis. Its top
// stays upright while the tip follows true camera-space yaw and pitch.
export function compassFrame(axis){
  const side=Math.hypot(axis[0],axis[2])>.00001?norm([axis[2],0,-axis[0]]):[1,0,0];
  return {side,up:cross(axis,side)};
}
export function compassProjection(p,width,height){
  const [x,y,z]=p,k=38*5/(5+z);
  return [width*.5+x*k,height*.5-y*k];
}
export function paintRouteCompass(canvas,view,point){
  const now=performance.now(),prior=memory.get(canvas);
  if(prior&&now-prior.time<24)return;
  const d=compassDirection(view,point);
  if(prior&&d.direction===prior.direction&&d.elevation===prior.elevation&&dot(prior.axis,d.axis)>.99995){
    memory.set(canvas,{...prior,time:now});return;
  }
  memory.set(canvas,{...d,time:now});
  canvas.dataset.direction=d.direction;
  canvas.dataset.elevation=d.elevation;
  const ctx=canvas.getContext('2d'),w=canvas.width,h=canvas.height;
  if(!ctx)return;
  const f=d.axis.some(Boolean)?d.axis:[0,0,1];
  const {side:s,up:n}=compassFrame(f);
  const layers=[-.20,.20].map(thick=>shape.map(([a,b])=>s.map((v,i)=>v*a+b*f[i]+thick*n[i])));
  const faces=[];
  function face(vertices,normal){
    const center=vertices.reduce((p,v)=>p.map((x,i)=>x+v[i]/vertices.length),[0,0,0]);
    if(dot(normal,eye.map((x,i)=>x-center[i]))<=0)return;
    const value=.22+.78*Math.max(0,dot(normal,light));
    const rgb=[132+123*value,66+165*value,13+99*value].map(Math.round);
    faces.push({vertices,color:'rgb('+rgb.join(',')+')',depth:depth(center)});
  }
  face(layers[1],n);face(layers[0],n.map(x=>-x));
  for(let i=0;i<shape.length;i++){
    const j=(i+1)%shape.length,a=layers[1][i],b=layers[1][j];
    face([layers[0][i],layers[0][j],b,a],norm(cross(b.map((v,k)=>v-a[k]),n)));
  }
  faces.sort((a,b)=>b.depth-a.depth);
  ctx.clearRect(0,0,w,h);ctx.lineJoin='round';
  for(const {vertices,color} of faces){
    ctx.beginPath();
    vertices.forEach((v,i)=>{
      const [x,y]=compassProjection(v,w,h);
      if(i)ctx.lineTo(x,y);else ctx.moveTo(x,y);
    });
    ctx.closePath();ctx.lineWidth=2.1;ctx.strokeStyle='#572b11';ctx.stroke();ctx.fillStyle=color;ctx.fill();
  }
}
