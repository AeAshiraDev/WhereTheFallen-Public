import {chestMembers} from '../survival/placed-stations.js?v=chest-row2';

// Aggregate only the visual endpoints; the crafting inventory still reads every chest cell.
export function craftingLinkGroups(links,read){
  const seen=new Set(),groups=[];
  for(const {x,y,z} of links){
    const key=[x,y,z].join(',');
    if(seen.has(key))continue;
    const members=chestMembers(x,y,z,read);
    if(!members.length)continue;
    const center=[0,0,0];
    for(const p of members){
      seen.add(p.join(','));
      for(let j=0;j<3;j++)center[j]+=p[j]/members.length;
    }
    groups.push({x:center[0],y:center[1],z:center[2]});
  }
  return groups;
}
const corners=[0,-1,0,1,1,1,0,-1,1,1,1,-1];
export function craftingLinkGeometry(table,links,ground=null,radius=0){
  const vertices=[];
  function segment(a,b,from,to,marker){
    for(let i=0;i<corners.length;i+=2)vertices.push(...a,...b,corners[i],corners[i+1],from,to,marker);
  }
  for(const chest of links){
    const dx=chest.x-table.x,dy=chest.y-table.y,dz=chest.z-table.z;
    const dist=Math.hypot(dx,dy,dz),n=Math.max(3,Math.ceil(dist/.38));
    const point=t=>[dx*t,1.075+dy*t+Math.sin(t*Math.PI)*Math.min(.48,.12+dist*.040)-.105*t,dz*t];
    let a=point(0),length=0;
    for(let i=1;i<=n;i++){
      const b=point(i/n),next=length+Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
      segment(a,b,length,next,0);a=b;length=next;
    }
    const r=.095,y=dy+.97;
    const tips=[[dx-r,y,dz],[dx,y,dz-r],[dx+r,y,dz],[dx,y,dz+r]];
    for(let i=0;i<4;i++)segment(tips[i],tips[(i+1)%4],0,0,1);
  }
  if(ground&&radius>0){
    // Use the same radius as the chest lookup. Missing or steep terrain
    // breaks the ring rather than stretching it across walls or cliffs.
    const n=Math.ceil(2*Math.PI*radius/.70);
    const points=Array.from({length:n},(_,i)=>{
      const a=i/n*2*Math.PI,x=radius*Math.cos(a),z=radius*Math.sin(a);
      const y=ground(table.x+.5+x,table.z+.5+z,table.y);
      return Number.isFinite(y)?[x,y-table.y+.035,z]:null;
    });
    for(let i=0;i<n;i++){
      const a=points[i],b=points[(i+1)%n];
      if(a&&b&&Math.abs(a[1]-b[1])<1.15)segment(a,b,i*.70,(i+1)*.70,2);
    }
  }
  return new Float32Array(vertices);
}
export function makeCraftLinksDraw(gl,link){
  const p=link(`
    attribute vec3 aStart,aEnd,aAlong;
    attribute vec2 aCorner;
    uniform mat4 uP,uV;
    uniform vec3 uOrigin;
    uniform vec2 uPixels;
    uniform float uWidth;
    varying float vSide,vLength,vMarker;
    void main(){
      vec4 a=uP*uV*vec4(aStart+uOrigin,1.),b=uP*uV*vec4(aEnd+uOrigin,1.);
      float da=a.z+a.w,db=b.z+b.w;
      vSide=aCorner.y;vLength=0.;vMarker=aAlong.z;
      if(da<0.&&db<0.){gl_Position=vec4(0,0,-2,1);return;}
      float t0=0.,t1=1.;
      if(da<0.)t0=da/(da-db);
      if(db<0.)t1=da/(da-db);
      vec4 ap=mix(a,b,t0),bp=mix(a,b,t1);
      vec2 tangent=(bp.xy/bp.w-ap.xy/ap.w)*uPixels;
      vec2 normal=vec2(-tangent.y,tangent.x)/max(length(tangent),1e-4);
      vec4 pos=mix(ap,bp,aCorner.x);
      pos.xy+=normal*vSide*uWidth*(aAlong.z>1.5?.72:1.)/uPixels*pos.w;
      vLength=mix(aAlong.x,aAlong.y,mix(t0,t1,aCorner.x));
      gl_Position=pos;
    }
  `,`
    precision mediump float;
    uniform float uPhase,uRingMode;
    varying float vSide,vLength,vMarker;
    void main(){
      float k=abs(vSide);
      if(vMarker>1.5){
        float knot=.60+.40*cos(vLength*4.1);
        vec3 ringColor=uRingMode>1.5?vec3(.45,1.,.53):vec3(.37,.70,.63);
        float strength=uRingMode>1.5?.68:uRingMode>.5?.49:.38;
        gl_FragColor=vec4(ringColor,(1.-smoothstep(.28,1.,k))*strength*(.5+.5*knot));
        return;
      }
      // Path distance increases away from the table; adding phase moves the glint inward.
      float dash=1.-smoothstep(.11,.36,abs(fract(vLength*.65+uPhase)-.5));
      float lit=mix(dash,1.,vMarker);
      float core=1.-smoothstep(.34,.58,k);
      vec3 teal=mix(vec3(.22,.50,.45),vec3(.64,.87,.75),lit);
      vec3 color=mix(vec3(.035,.12,.13),teal,core);
      gl_FragColor=vec4(color,(1.-smoothstep(.68,1.,k))*(.17+.52*lit));
    }
  `);
  const attrs=['aStart','aEnd','aCorner','aAlong'].map(name=>gl.getAttribLocation(p,name));
  const names=['uP','uV','uOrigin','uPixels','uWidth','uPhase','uRingMode'];
  const [pr,vw,origin,pixels,width,phase,ringStyle]=names.map(name=>gl.getUniformLocation(p,name));
  const cache=new Map();let sweep=0;
  return (table,links,read,projection,view,ox,oz,scale,time,ground=null,radius=0,groundRevision=0,ringMode=0)=>{
    if(!table||(!links.length&&!ground))return;
    const now=performance.now();
    if(now-sweep>1500){
      sweep=now;
      for(const [k,entry] of cache)if(now-entry.used>3500){gl.deleteBuffer(entry.buffer);cache.delete(k);}
    }
    const {x:tx,y:ty,z:tz}=table,k=[tx,ty,tz,Number(!!ground),Number(!!links.length)].join(',');
    let entry=cache.get(k);
    if(!entry){entry={buffer:gl.createBuffer(),count:0};cache.set(k,entry);}
    entry.used=now;
    gl.useProgram(p);gl.bindBuffer(gl.ARRAY_BUFFER,entry.buffer);
    if(entry.links!==links||entry.revision!==groundRevision||entry.radius!==radius){
      const mesh=craftingLinkGeometry(table,craftingLinkGroups(links,read),ground,radius);
      entry.count=mesh.length/11;entry.links=links;entry.revision=groundRevision;entry.radius=radius;
      gl.bufferData(gl.ARRAY_BUFFER,mesh,gl.STATIC_DRAW);
    }
    if(!entry.count)return;
    const size=[3,3,2,3],offset=[0,12,24,32];
    for(let i=0;i<attrs.length;i++){
      gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],size[i],gl.FLOAT,false,44,offset[i]);
    }
    gl.uniformMatrix4fv(pr,false,projection);gl.uniformMatrix4fv(vw,false,view);
    gl.uniform3f(origin,tx+.5-ox,ty,tz+.5-oz);
    gl.uniform2f(pixels,gl.drawingBufferWidth,gl.drawingBufferHeight);
    gl.uniform1f(width,Math.max(1.35,2.65*scale));gl.uniform1f(phase,((time??0)*1.1)%1);
    gl.uniform1f(ringStyle,ringMode);
    const blend=gl.isEnabled(gl.BLEND),write=gl.getParameter(gl.DEPTH_WRITEMASK);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.drawArrays(gl.TRIANGLES,0,entry.count);
    gl.depthMask(write);if(!blend)gl.disable(gl.BLEND);
    for(const a of attrs)gl.disableVertexAttribArray(a);
  };
}
