const TAU=2*Math.PI;
export const SKY_WHALE_FAR=2000;


// The route is deterministic for a terrain profile and is prepared once.
const SAMPLES=512, SPEED=19, CLEARANCE=49;
const wrap=(v,n)=>(v%n+n)%n;
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
const ease=t=>{t=Math.max(0,Math.min(1,t));return t*t*t*(10+t*(-15+6*t));};
const loopGap=(a,b,n)=>Math.min(Math.abs(a-b),n-Math.abs(a-b));
function route(t){
  return [500*Math.sin(t)+62*Math.sin(2*t),-430+388*Math.cos(t)+32*Math.cos(2*t)];
}
function arcRoute(points){
  const arc=[0],n=points.length;
  for(let i=1;i<=n;i++){
    const a=points[i-1],b=points[i%n];
    arc.push(arc[i-1]+Math.hypot(a[0]-b[0],a[1]-b[1]));
  }
  const length=arc[n];
  return {length,at(s){
    const d=wrap(s,length);
    let lo=0,hi=n;
    while(hi-lo>1){const mid=(lo+hi)>>1;if(arc[mid]<=d)lo=mid;else hi=mid;}
    const f=(d-arc[lo])/(arc[hi]-arc[lo]),a=points[lo],b=points[hi%n];
    return [a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f];
  }};
}
const base=arcRoute(Array.from({length:SAMPLES},(_,i)=>route(i*TAU/SAMPLES)));
function routeSide(path,s,offset){
  const [x,z]=path.at(s);
  if(!offset)return [x,z];
  const [ax,az]=path.at(s-8),[bx,bz]=path.at(s+8),n=Math.hypot(bx-ax,bz-az);
  return [x+(bz-az)*offset/n,z-(bx-ax)*offset/n];
}
function safeRoute(top){
  const n=Math.ceil(base.length/45),bin=base.length/n;
  const scores=Array.from({length:n},(_,i)=>top(base,i*bin,0,[-58,0,58]));
  const candidates=scores.map((y,i)=>({y,i})).sort((a,b)=>b.y-a.y||a.i-b.i);
  const bends=[];
  const width=390,lane=205;
  const weight=d=>1-ease((d-42)/(width-42));
  for(const {y,i} of candidates){
    const ahead=scores[wrap(i+5,n)],behind=scores[wrap(i-5,n)];
    if(y<230||y-Math.min(ahead,behind)<115)continue;
    const at=i*bin;
    if(bends.some(b=>loopGap(at,b.at,base.length)<2*width))continue;
    // If the route ahead would need a steep pull-up, compare both bypass lanes
    // across the whole bend. A tall ridge with no useful gap still gets a climb.
    let lowest=Infinity,side=0;
    for(const sign of [-1,1]){
      let worst=-Infinity;
      for(let j=-8;j<=8;j++){
        const d=j*bin;
        worst=Math.max(worst,top(base,at+d,sign*lane*weight(Math.abs(d)),[-58,0,58]));
      }
      if(worst<lowest){lowest=worst;side=sign;}
    }
    if(lowest<=y-85)bends.push({at,offset:side*lane});
    if(bends.length>=2)break;
  }
  if(!bends.length)return base;
  const points=Array.from({length:SAMPLES},(_,i)=>{
    const s=i*base.length/SAMPLES;
    const offset=bends.reduce((sum,b)=>sum+b.offset*weight(loopGap(s,b.at,base.length)),0);
    return routeSide(base,s,offset);
  });
  // Recalculate arc length after bending, so it keeps its cruise speed.
  return arcRoute(points);
}
export function skyWhaleVisibility(distance,range){
  const tail=Math.min(140,Math.max(34,range*.17));
  return 1-smooth((distance-range*.82)/(range*.18+tail));
}
export function makeSkyWhaleFlight(surface=()=>104,landmarks=()=>-Infinity){
  function top(path,s,offset,lateral){
    const [x,z]=routeSide(path,s,offset),[ax,az]=path.at(s-3),[bx,bz]=path.at(s+3);
    const norm=Math.hypot(bx-ax,bz-az),nx=(bz-az)/norm,nz=-(bx-ax)/norm;
    let y=landmarks(x,z);
    for(const d of lateral)y=Math.max(y,surface(Math.round(x+nx*d),Math.round(z+nz*d)));
    return y;
  }
  let path,count,step,floors,heights,smoothed;
  function init(){
    path=safeRoute(top);
    count=Math.ceil(path.length/14);step=path.length/count;
    floors=new Float64Array(count).fill(NaN);
    heights=new Float64Array(count).fill(NaN);
    smoothed=new Float64Array(count).fill(NaN);
  }
  function floorAt(index){
    const i=wrap(index,count);
    if(!Number.isNaN(floors[i]))return floors[i];
    return floors[i]=top(path,i*step,0,[-70,-53,-35,-18,0,18,35,53,70])+CLEARANCE;
  }
  function altitudeNode(index){
    const i=wrap(index,count);
    if(!Number.isNaN(heights[i]))return heights[i];
    const baseY=156+12*Math.sin(i*TAU/count);
    let y=baseY;
    // Preserve room below the nose and fins while climbing early.
    for(let j=-72;j<=72;j++){
      const rise=floorAt(i+j)-baseY;
      if(rise<=0)continue;
      const dist=Math.max(0,Math.abs(j)*step-108);
      y=Math.max(y,baseY+rise*(1-smooth(dist/(190+rise*.9))));
    }
    return heights[i]=y;
  }
  function glideNode(index){
    const i=wrap(index,count);
    if(!Number.isNaN(smoothed[i]))return smoothed[i];
    // A weighted look-ahead and look-behind rounds off valleys between
    // climbs. This smooths the actual flight path, not only the model.
    let y=0;
    for(let j=-5;j<=5;j++)y+=altitudeNode(i+j)*(6-Math.abs(j));
    return smoothed[i]=y/36;
  }
  function height(s){
    const u=s/step,i=Math.floor(u),t=u-i,v=1-t;
    return (glideNode(i-1)*v*v*v+glideNode(i)*(4-6*t*t+3*t*t*t)+
      glideNode(i+1)*(1+3*t+3*t*t-3*t*t*t)+glideNode(i+2)*t*t*t)/6;
  }
  return seconds=>{
    if(!path)init();
    const s=wrap(seconds*SPEED,path.length),[x,z]=path.at(s);
    const [ax,az]=path.at(s-12),[bx,bz]=path.at(s+12);
    const [cx,cz]=path.at(s-24),[ex,ez]=path.at(s+24);
    const yaw=Math.atan2(bx-ax,bz-az),a=Math.atan2(x-cx,z-cz),b=Math.atan2(ex-x,ez-z);
    const turn=Math.atan2(Math.sin(b-a),Math.cos(b-a));
    // Nose angle follows a longer segment of the glide, with a short lag.
    const pitch=Math.atan2(height(s+43)-height(s-55),98);
    return {pos:[x,height(s),z],yaw,pitch,bank:-.35*Math.tanh(turn*4),phase:wrap(seconds*1.55,TAU)};
  };
}
export const skyWhaleFlight=makeSkyWhaleFlight();

const back=[.19,.33,.43],side=[.31,.48,.56],belly=[.66,.72,.67];
const membrane=[[.25,.46,.54],[.40,.57,.61],[.31,.53,.61],[.19,.36,.47]];
const scaleColors=[[.31,.47,.52],[.34,.50,.55],[.42,.63,.64],[.24,.41,.49]];
const faces=[
  [[0,4,6,2],0,.83],[[1,3,7,5],0,.91],
  [[0,1,5,4],1,.69],[[2,6,7,3],2,1],
  [[0,2,3,1],3,.87],[[4,5,7,6],3,.94],
];
// Each wing section gives span, height, trailing edge, leading edge and thickness.
const mains=[
  [8,-4,-10,13,5],[19,-3,-19,11,4],[33,-1,-27,6,4],
  [46,1,-32,-2,3],[56,3,-34,-13,2],[63,5,-34,-25,2],
];
const stabilizers=[
  [6,-3,-30,-13,4],[14,-3,-35,-16,3],[23,-2,-42,-23,3],
  [31,0,-46,-32,2],[35,1,-46,-39,1],
];
const flukes=[
  [0,0,-47,-35,4],[6,0,-51,-38,4],[13,0,-56,-44,3],[19,0,-57,-51,2],[23,0,-57,-55,1],
];
function whaleMesh(detail){
  const out=[];
  function quad(points,ink,face,part,shade=1){
    const color=ink.map(value=>value*shade);
    for(const i of [0,1,2,0,2,3])out.push(...points[i],...color,face,part);
  }
  function box(x,y,z,w,h,d,palette=[side,belly,back,side],part=0){
    const points=Array.from({length:8},(_,i)=>[
      x+(i&1)*w,y+((i>>1)&1)*h,z+((i>>2)&1)*d,
    ]);
    for(const [indices,face,shade] of faces)quad(indices.map(i=>points[i]),palette[face],face,part,shade);
  }
  function blade(profile,transform,part){
    const sections=detail?profile:profile.filter((_,i)=>i%2===0||i===profile.length-1);
    const rings=sections.map(([x,y,back,front,h])=>[
      transform(x,y,back),transform(x,y,front),transform(x,y-h,front),transform(x,y-h,back),
    ]);
    // Cap the outline and keep the top and underside continuous across sections.
    for(const ring of [rings[0],rings.at(-1)])quad(ring,membrane[3],3,part);
    const surfaces=[2,3,1,3];
    for(let i=1;i<rings.length;i++){
      const a=rings[i-1],b=rings[i];
      for(let j=0;j<4;j++){
        const k=(j+1)%4,face=surfaces[j];
        quad([a[j],b[j],b[k],a[k]],membrane[face],face,part,face===1?.78:1);
      }
    }
  }

  box(-12,-8,-8,24,17,27);
  box(-11,-7,19,22,15,15);
  if(detail)box(-10,-7,34,20,6,1);
  box(-9,-6,-19,18,13,11);
  box(-6,-4,-29,12,9,10);
  box(-4,-2,-38,8,5,9);
  const ridge=[
    [-35,3,3,5],[-30,5,4,5],[-24,5,6,5],[-18,7,7,5],[-12,7,7,5],
    [-6,9,8,5],[0,9,8,5],[6,9,8,5],[12,9,8,5],[18,8,6,5],[24,8,6,5],[30,8,4,3],
  ];
  ridge.forEach(([z,y,width,length],i)=>{
    if(!detail&&i%2)return;
    box(-width/2,y,z,width,detail&&i>1&&i<10?2:1,length,scaleColors,4);
    if(detail&&i>2&&i<8){
      for(const sign of [-1,1])box(sign*(width/2+1)-1,y,z+1,2,1,3,scaleColors,4);
    }
  });

  for(const sign of [-1,1]){
    blade(mains,(x,y,z)=>[sign*x,y,z],1);
    blade(stabilizers,(x,y,z)=>[sign*x,y,z],2);
    for(const fork of [-1,1]){
      blade(flukes,(x,y,z)=>[sign*(x*.78-y*.63),fork*(x*.63+y*.78),z],3);
    }
  }
  return new Float32Array(out);
}
export function skyWhaleBasis({yaw,pitch,bank}){
  const sy=Math.sin(yaw),cy=Math.cos(yaw),sp=Math.sin(pitch),cp=Math.cos(pitch),cb=Math.cos(bank),sb=Math.sin(bank);
  return new Float32Array([cy*cb-sy*sp*sb,cp*sb,-sy*cb-cy*sp*sb,
    -cy*sb-sy*sp*cb,cp*cb,sy*sb-cy*sp*cb,sy*cp,sp,cy*cp]);
}
export function makeSkyWhaleDraw(gl,link){
  const program=link(`
    attribute vec3 aPos,aColor;
    attribute vec2 aSurface;
    uniform mat4 uP,uV;
    uniform vec3 uPos,uRight,uUp,uForward;
    uniform float uPhase,uBank;
    varying vec3 vColor,vView,vLocal;
    varying vec2 vSurface;
    void main(){
      vec3 p=aPos;
            if(aSurface.y==1.||aSurface.y==2.){
        bool mainWing=aSurface.y==1.;
        float side=sign(p.x);
        vec2 root=vec2(side*(mainWing?8.:6.),mainWing?-6.:-5.);
        float sweep=mainWing?.17*sin(uPhase):.13*sin(uPhase-1.25);
        float angle=side*sweep-uBank*.09;
        vec2 span=p.xy-root;
        p.xy=root+vec2(cos(angle)*span.x-sin(angle)*span.y,sin(angle)*span.x+cos(angle)*span.y);
      }else{
        float tail=smoothstep(5.,46.,-p.z);
        p.y+=tail*tail*7.*sin(uPhase+p.z*.045);
        p.x+=tail*2.5*sin(uPhase+p.z*.05+1.6);
      }
vec4 view=uV*vec4(uPos+uRight*p.x+uUp*p.y+uForward*p.z,1.);
      vView=view.xyz;vColor=aColor;vLocal=aPos;vSurface=aSurface;gl_Position=uP*view;
    }
  `,`
    precision mediump float;
    varying vec3 vColor,vView,vLocal;
    varying vec2 vSurface;
    uniform vec3 uFog,uTint;
    uniform float uRange,uVisibility;
    void main(){
      float d=length(vView*.001)*1000.;
      float fog=1.-uVisibility*(1.-smoothstep(130.,uRange,d)*.84);
      float vFace=vSurface.x;
      vec3 cell=floor(vLocal+.002);
      vec2 uv=vFace<.5?cell.zy:vFace>2.5?cell.xy:cell.xz;
      vec2 scalePatch=floor(uv/4.);
      float grain=fract(sin(dot(mod(uv,64.),vec2(12.9898,37.719)))*437.5);
      float mottling=fract(sin(dot(scalePatch,vec2(13.2,6.7)))*173.7);
      float detail=1.-smoothstep(95.,480.,d);
      vec3 ink=vColor*(1.+detail*((mottling-.5)*.21+(grain-.5)*.12));
      bool flank=vSurface.y==0.&&vFace<.5&&abs(vLocal.x)>=10.9;
      bool cheek=flank&&cell.z>=10.&&cell.z<30.;
      if(flank&&cell.y<=-4.+step(2.,mod(floor(cell.z/3.),4.)))
        ink=mix(ink,vec3(.52,.65,.64),.85);
      if(cheek&&cell.y>=-3.&&cell.y<-2.&&cell.z>=19.&&cell.z<30.)ink*=.54;
            // Three separate eyes on each side, angled up toward the rear.
      vec2 eye=vec2(-1.);
      if(cheek){
        if(cell.z>=25.&&cell.z<29.)eye=cell.zy-vec2(25.,0.);
        if(cell.z>=20.&&cell.z<23.)eye=cell.zy-vec2(20.,1.);
        if(cell.z>=15.&&cell.z<18.)eye=cell.zy-vec2(15.,2.);
      }
      if(eye.x>=0.&&eye.y>=0.&&eye.y<3.){
        ink=vec3(.07,.14,.18);
        if(eye.x>=1.&&eye.y==1.)ink=vec3(.39,.78,.77);
        if(eye.x==1.&&eye.y==2.)ink=vec3(.73,.91,.82);
      }
      if((vSurface.y==1.||vSurface.y==2.)&&vFace==2.){
        float ray=mod(floor(cell.z+abs(cell.x)*.44),7.);
        ink*=1.+(ray==0.?.16:ray==1.?-.12:0.)*detail;
      }
if(flank&&cell.z>=-1.&&cell.z<=13.&&cell.y>=3.&&cell.y<6.&&mottling>.67)
        ink+=vec3(.07,.10,.095)*detail;
      if(vFace>2.5&&vLocal.z>=34.&&cell.y==-3.)ink*=.53;
      gl_FragColor=vec4(mix(ink*uTint,uFog,fog),1.);
    }
  `);
  const uniforms=Object.fromEntries(['P','V','Pos','Right','Up','Forward','Phase','Bank','Fog','Tint','Range','Visibility']
    .map(name=>[name,gl.getUniformLocation(program,'u'+name)]));
  const pos=gl.getAttribLocation(program,'aPos'),color=gl.getAttribLocation(program,'aColor'),surface=gl.getAttribLocation(program,'aSurface');
  const models=[false,true].map(detail=>{
    const vertices=whaleMesh(detail),buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,vertices,gl.STATIC_DRAW);
    return {buffer,count:vertices.length/8};
  });
  return ({flight,eye,projection,view,ox,oz,horizon,tint,range,visibility:contrast})=>{
    const {pos:point,yaw,pitch,bank,phase}=flight;
    const d=Math.hypot(point[0]-eye[0],point[1]-eye[1],point[2]-eye[2]);
    const visibility=contrast??skyWhaleVisibility(d,range);
    if(visibility<=0)return 0;
    const basis=skyWhaleBasis({yaw,pitch,bank});
    const model=models[d<420?1:0];
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,model.buffer);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,32,0);
    gl.enableVertexAttribArray(color);gl.vertexAttribPointer(color,3,gl.FLOAT,false,32,12);
    gl.enableVertexAttribArray(surface);gl.vertexAttribPointer(surface,2,gl.FLOAT,false,32,24);
    gl.uniformMatrix4fv(uniforms.P,false,projection);gl.uniformMatrix4fv(uniforms.V,false,view);
    gl.uniform3f(uniforms.Pos,point[0]-ox,point[1],point[2]-oz);
    gl.uniform3fv(uniforms.Right,basis.subarray(0,3));
    gl.uniform3fv(uniforms.Up,basis.subarray(3,6));
    gl.uniform3fv(uniforms.Forward,basis.subarray(6,9));
    gl.uniform1f(uniforms.Phase,phase);gl.uniform1f(uniforms.Bank,bank);gl.uniform1f(uniforms.Range,range);gl.uniform1f(uniforms.Visibility,visibility);
    gl.uniform3fv(uniforms.Fog,horizon);gl.uniform3fv(uniforms.Tint,tint);
    gl.enable(gl.DEPTH_TEST);gl.depthMask(true);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);
    gl.drawArrays(gl.TRIANGLES,0,model.count);
    return model.count/3;
  };
}

