// Local-space rebasing matches the world mesh. Particles live in world space:
// walking moves through the shower, and only offscreen edges recycle.
const RADIUS=10, BELOW=6, ABOVE=9, HEIGHT=BELOW+ABOVE;
const RAIN=1120, SNOW=650, IMPACTS=144, COUNT=RAIN+SNOW, STRIDE=5;
const clamp01=n=>Math.max(0,Math.min(n,1));
const wrap=(x,span)=>x>=0&&x<span?x:x-span*Math.floor(x/span);
const slot=(x,z)=>(x&31)+((z&31)<<5);

// roofAt(integer X,integer Z) returns the first exposed Y, or Infinity if unloaded.
// No world queries in clear weather; never force a missing chunk to generate.
export function makeWeatherPrecipitation(gl,link){
  const program=link(`
    attribute vec3 aPos;
    attribute vec2 aStyle;
    uniform mat4 uProjection,uView;
    uniform float uPixels;
    varying float vAlpha;
    void main(){
      vec4 v=uView*vec4(aPos,1.);
      gl_Position=uProjection*v;
      gl_PointSize=clamp(floor(aStyle.y*uPixels/max(.4,-v.z)+.5),1.,5.);
      vAlpha=aStyle.x;
    }
  `,`
    precision mediump float;
    uniform vec3 uColor;
    varying float vAlpha;
    void main(){gl_FragColor=vec4(uColor,vAlpha);}
  `);
  const u=Object.fromEntries(['uProjection','uView','uColor','uPixels'].map(k=>[k,gl.getUniformLocation(program,k)]));
  const pos=gl.getAttribLocation(program,'aPos'),style=gl.getAttribLocation(program,'aStyle');
  const buffer=gl.createBuffer(),vertices=new Float32Array((RAIN*2+SNOW+IMPACTS)*STRIDE);
  const xs=new Float64Array(COUNT),ys=new Float64Array(COUNT),zs=new Float64Array(COUNT);
  const speed=new Float32Array(COUNT),phase=new Float32Array(COUNT),rank=new Float32Array(COUNT);
  const ages=new Float32Array(COUNT),lastTop=new Float64Array(COUNT);
  const impacts=Array.from({length:IMPACTS},()=>({life:0}));
  let impactHead=0, rainBudget=0,snowBudget=0;
  const stats={rainHits:0,snowHits:0,flecks:0,roofQueries:0,staleRoofs:0};
  const roofX=new Float64Array(1024),roofZ=new Float64Array(1024);
  const expires=new Float64Array(1024),roofY=new Float64Array(1024);
  let seed=0xc01df00d;
  function random(){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;
    return seed/4294967296;
  }
  for(let i=0;i<COUNT;i++){
    speed[i]=.8+random()*.4;
    phase[i]=random()*Math.PI*2;
    rank[i]=random();
  }
  let time=0,budget=0,query=null,prevX=Infinity,prevY=Infinity,prevZ=Infinity;
  function reset(){
    expires.fill(-1);prevX=prevY=prevZ=Infinity;time=0;
    ages.fill(0);lastTop.fill(Infinity);
    for(const p of impacts)p.life=0;
    impactHead=0;
  }
  function surface(x,z,force=false){
    const i=slot(x,z);
    if(!force&&roofX[i]===x&&roofZ[i]===z&&expires[i]>time)return roofY[i];
    if(budget<=0){
      // Retain a recent measurement for this exact column, not a collision
      // from another column in the ring. Stops brief holes under heavy rain.
      if(roofX[i]===x&&roofZ[i]===z&&expires[i]>=time-.4){stats.staleRoofs++;return roofY[i];}
      return Infinity;
    }
    budget--;stats.roofQueries++;
    const top=query(x,z);
    roofX[i]=x;roofZ[i]=z;roofY[i]=Number.isFinite(top)?top:Infinity;
    // Spread invalidations over time, including after fast travel.
    expires[i]=time+.30+((Math.imul(i,73)&127)/512);
    return roofY[i];
  }
  let cursor=0;
  function emit(x,y,z,a,size){
    vertices[cursor++]=x;vertices[cursor++]=y;vertices[cursor++]=z;
    vertices[cursor++]=a;vertices[cursor++]=size;
  }
  function splash(x,top,z,flake,a,limit){
    if(flake?snowBudget<=0:rainBudget<=0)return;
    if(flake)snowBudget--;else rainBudget--;
    if(flake)stats.snowHits++;else stats.rainHits++;
    const n=flake?2:3;
    for(let k=0;k<n;k++){
      const p=impacts[impactHead];
      impactHead=(impactHead+1)%limit;
      const angle=random()*Math.PI*2, speed=(flake?.19:.44)+random()*(flake?.31:.65);
      p.x=x;p.y=top+.035;p.z=z;p.bx=Math.floor(x);p.bz=Math.floor(z);p.top=top;
      p.vx=Math.cos(angle)*speed;p.vz=Math.sin(angle)*speed;
      p.vy=(flake?.24:.68)+random()*(flake?.22:.75);
      p.life=p.span=(flake?.28:.16)+random()*.10;
      p.size=flake?.035:.023;p.alpha=(flake?.52:.67)*a;p.flake=flake;
    }
  }
  function draw({projection,view,eye,ox=0,oz=0,dt=0,rain=0,snow=0,daylight=1,underwater=false,roofAt,mobile=false,windX=0,windZ=0}){
    stats.rainHits=stats.snowHits=stats.flecks=stats.roofQueries=stats.staleRoofs=0;
    if(underwater||!(rain>.002||snow>.002)||typeof roofAt!=='function'){
      if(prevX!==Infinity)reset();
      return 0;
    }
    rain=clamp01(rain);snow=clamp01(snow);daylight=clamp01(daylight);
    const [ex,ey,ez]=eye,step=Math.max(0,Math.min(.10,dt));
    windX=Number.isFinite(windX)?Math.max(-1,Math.min(1,windX)):0;windZ=Number.isFinite(windZ)?Math.max(-1,Math.min(1,windZ)):0;
    if(Math.abs(ex-prevX)>RADIUS||Math.abs(ey-prevY)>HEIGHT||Math.abs(ez-prevZ)>RADIUS){
      reset();
      for(let i=0;i<COUNT;i++){
        xs[i]=ex+(random()*2-1)*RADIUS;zs[i]=ez+(random()*2-1)*RADIUS;ys[i]=ey-BELOW+random()*HEIGHT;
      }
    }
    prevX=ex;prevY=ey;prevZ=ez;time+=step;
    budget=mobile?36:64;query=roofAt;
    surface(Math.floor(ex),Math.floor(ez),true);
    cursor=0;
    const impactLimit=mobile?72:IMPACTS;
    rainBudget=mobile?5:9;snowBudget=mobile?2:4;
    impactHead%=impactLimit;
    let rainVertices=0;
    for(let pass=0;pass<2;pass++){
      const flake=pass===1,intensity=flake?snow:rain;
      if(intensity<.002)continue;
      const start=flake?RAIN:0,rootIntensity=Math.sqrt(intensity),windGain=flake?2.5:9.0;
      const wx=windX*windGain,wz=windZ*windGain;
      const end=start+Math.ceil((flake?SNOW:RAIN)*(mobile?.55:1));
      for(let i=start;i<end;i++){
        const strength=clamp01(1+5*(intensity-rank[i]))*rootIntensity;
        if(strength<=0){ages[i]=0;lastTop[i]=Infinity;continue;}
        const t=flake?phase[i]+time*speed[i]:0;
        const dx=wx+(flake?.38*Math.sin(t*1.55):0),dz=wz+(flake?.34*Math.cos(t*1.39):0);
        const fall=(flake?1.45:19)*speed[i];
        const oldX=xs[i],oldY=ys[i],oldZ=zs[i],nextY=oldY-fall*step;
        const x=xs[i]=ex-RADIUS+wrap(oldX+dx*step-ex+RADIUS,2*RADIUS);
        const z=zs[i]=ez-RADIUS+wrap(oldZ+dz*step-ez+RADIUS,2*RADIUS);
        const y=ys[i]=ey-BELOW+wrap(nextY-ey+BELOW,HEIGHT);
        if(Math.abs(y-nextY)>.01||Math.abs(x-oldX)>1||Math.abs(z-oldZ)>1){ages[i]=0;lastTop[i]=Infinity;}
        const r2=(x-ex)**2+(z-ez)**2;
        if(r2>=RADIUS*RADIUS){lastTop[i]=Infinity;continue;}
        const bx=Math.floor(x),bz=Math.floor(z),top=surface(bx,bz);
        const above=oldY-top,edgeFade=clamp01((RADIUS*RADIUS-r2)/45);
        if(ages[i]>=.12&&lastTop[i]===top&&Number.isFinite(top)
          &&step>0&&above>0&&y<=top&&Math.abs(y-nextY)<.01
          &&bx===Math.floor(oldX)&&bz===Math.floor(oldZ)&&edgeFade>.15){
          const f=above/(oldY-y);
          splash(oldX+(x-oldX)*f,top,oldZ+(z-oldZ)*f,flake,strength*edgeFade,impactLimit);
        }
        ages[i]+=step;lastTop[i]=top;
        if(y<=top+.015)continue;
        const fade=edgeFade*clamp01((r2+(y-ey)**2-.16)/1.3)
          *clamp01((ey+ABOVE-y)*.7)*clamp01((y-ey+BELOW)*.7);
        if(fade<=.015)continue;
        const a=strength*fade*speed[i];
        if(flake){
          emit(x-ox,y,z-oz,.85*a,.039*speed[i]);
        }else{
          emit(x-ox,y,z-oz,.58*a,0);emit(x-ox-dx*.023,y+fall*.023,z-oz-dz*.023,.11*a,0);
        }
      }
      if(!flake)rainVertices=cursor/STRIDE;
    }
    const snowVertices=cursor/STRIDE-rainVertices;
    for(let i=0;i<impactLimit;i++){
      const p=impacts[i];
      if(p.life<=0)continue;
      p.life-=step;
      if(p.life<=0||surface(p.bx,p.bz)!==p.top){p.life=0;continue;}
      const t=p.span-p.life,r2=(p.x-ex)**2+(p.z-ez)**2;
      if(r2>=RADIUS*RADIUS)continue;
      const x=p.x+p.vx*t,z=p.z+p.vz*t,y=p.y+p.vy*t-(p.flake?1.2:4.5)*t*t;
      if(y<p.top||((Math.floor(x)!==p.bx||Math.floor(z)!==p.bz)&&surface(Math.floor(x),Math.floor(z))>=y))continue;
      emit(x-ox,y,z-oz,p.alpha*(p.life/p.span)*clamp01((RADIUS*RADIUS-r2)/40),p.size);
      stats.flecks++;
    }
    query=null;
    if(!cursor)return 0;
    gl.useProgram(program);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,vertices.subarray(0,cursor),gl.STREAM_DRAW);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,3,gl.FLOAT,false,20,0);
    gl.enableVertexAttribArray(style);gl.vertexAttribPointer(style,2,gl.FLOAT,false,20,12);
    gl.uniformMatrix4fv(u.uProjection,false,projection);gl.uniformMatrix4fv(u.uView,false,view);
    gl.uniform1f(u.uPixels,gl.drawingBufferHeight*projection[5]*.5);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    if(rainVertices){
      gl.uniform3f(u.uColor,.29+.33*daylight,.41+.38*daylight,.58+.40*daylight);
      gl.drawArrays(gl.LINES,0,rainVertices);
    }
    if(snowVertices){
      gl.uniform3f(u.uColor,.45+.49*daylight,.55+.42*daylight,.72+.28*daylight);
      gl.drawArrays(gl.POINTS,rainVertices,snowVertices);
    }
    if(stats.flecks){
      gl.uniform3f(u.uColor,.45+.44*daylight,.56+.39*daylight,.75+.24*daylight);
      gl.drawArrays(gl.POINTS,rainVertices+snowVertices,stats.flecks);
    }
    gl.depthMask(true);gl.disable(gl.BLEND);
    return rainVertices/2+snowVertices+stats.flecks;
  }
  draw.stats=stats;
  draw.reset=reset;
  draw.dispose=()=>{gl.deleteBuffer(buffer);gl.deleteProgram(program);};
  return draw;
}

