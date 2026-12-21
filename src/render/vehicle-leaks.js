import {vehicleOrigin} from '../world/assembled-vehicle.js?v=leaks1';

// Local cabin water and spray move with the hull. No world water blocks are edited.
export function makeVehicleLeakRenderer(gl,link){
  const program=link(`
    attribute vec3 aPos; attribute vec4 aColor; attribute float aSize;
    uniform mat4 uProjection,uView; uniform float uPixels;
    varying vec4 vColor;
    void main(){
      vec4 p=uView*vec4(aPos,1.0);
      gl_Position=uProjection*p;vColor=aColor;
      gl_PointSize=clamp(aSize*uPixels/max(.35,-p.z),1.5,24.0);
    }`,`
    precision mediump float;
    uniform float uSpray;
    varying vec4 vColor;
    void main(){
      float a=1.0;
      if(uSpray>.5){
        vec2 p=gl_PointCoord-.5;
        a=1.0-smoothstep(.23,.50,length(p));
        if(a<.04)discard;
      }
      gl_FragColor=vec4(vColor.rgb,vColor.a*a);
    }`);
  const attrs=['aPos','aColor','aSize'].map(n=>gl.getAttribLocation(program,n));
  const u=Object.fromEntries(['uProjection','uView','uSpray','uPixels'].map(n=>[n,gl.getUniformLocation(program,n)]));
  const buffer=gl.createBuffer();
  return (v,projection,view,ox,oz,seconds)=>{
    if(!v?.leaks?.length)return;
    const pool=[],drops=[];
    const put=(out,x,y,z,r,g,b,a,size=0)=>{
      const p=vehicleOrigin(v,x,y,z);out.push(p[0]-ox,p[1],p[2]-oz,r,g,b,a,size);
    };
    for(const r of v.leaks){
      if(r.fill>.002){
        const y=Math.min(r.high-.002,r.low+(r.high-r.low)*r.fill),row=r.rows.get(Math.floor(y))??[];
        for(const [x,z] of row){
          if(v.blocks.get(x+','+Math.floor(y)+','+z)?.airtight)continue;
          for(const [a,b] of [[0,0],[0,1],[1,1],[0,0],[1,1],[1,0]]){
            const ripple=.5+.5*Math.sin(seconds*4+(x+a)*2.2+(z+b)*1.7);
            put(pool,x+a,y,z+b,.11+ripple*.055,.43+ripple*.06,.63+ripple*.11,.63);
          }
        }
      }
      for(const h of r.holes.values()){
        if(!h.wet||drops.length>=8*216)continue;
        const [dx,dy,dz]=h.inward, [x,y,z]=h.at;
        for(let i=0;i<30;i++){
          const t=(seconds*(1.5+i%3*.2)+i*.6180339)%1, a=i*2.399963;
          const w=.11+.18*t, length=t*(.74+(i%5)*.15);
          put(drops,x+dx*length+Math.cos(a)*w*(1-Math.abs(dx)),y+dy*length-.65*t*t+Math.sin(a)*w*(1-Math.abs(dy)),
            z+dz*length+Math.cos(a+1)*w*(1-Math.abs(dz)),.44,.83,.98,.9*(1-t*.75),.055+(i%5)*.014);
        }
      }
    }
    if(!pool.length&&!drops.length)return;
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    for(let i=0;i<attrs.length;i++){gl.enableVertexAttribArray(attrs[i]);gl.vertexAttribPointer(attrs[i],[3,4,1][i],gl.FLOAT,false,32,[0,12,28][i]);}
    gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
    gl.uniform1f(u.uPixels,gl.drawingBufferHeight*projection[5]*.5);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    const draw=(data,spray)=>{if(data.length){gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STREAM_DRAW);gl.uniform1f(u.uSpray,spray);gl.drawArrays(spray?gl.POINTS:gl.TRIANGLES,0,data.length/8);}};
    draw(pool,0);draw(drops,1);
    gl.depthMask(true);gl.disable(gl.BLEND);
  };
}
