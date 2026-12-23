// Original procedural, world-anchored cloud deck shared by sky and water.
export const cloudShader = /* glsl */ `
uniform sampler2D uCloudField;
uniform float uCloudBase;
vec3 wgPuffs(vec2 p){
  return texture2D(uCloudField,p*(1.0/32.0)+vec2(.5/256.0)).rgb;
}
float wgCloudDistanceScale(vec3 eye){return max(1.0,abs(uCloudBase-eye.y)/215.0);}
vec2 wgCloudSpan(vec3 ray,vec3 pos,float lo,float hi,float maxDist){
  // Enter and exit either side of the bounded cloud layer.
  if(abs(ray.y)<.001)return pos.y>=lo&&pos.y<=hi?vec2(0.,maxDist):vec2(1.,0.);
  vec2 t=(vec2(lo,hi)-pos.y)/ray.y;
  return vec2(max(0.0,min(t.x,t.y)),min(maxDist,max(t.x,t.y)));
}
vec3 wgCloudColor(float shade,float light,vec3 sun,vec3 ray){
  vec3 day=mix(vec3(.40,.49,.62),vec3(.99,.976,.91),shade);
  vec3 night=mix(vec3(.067,.092,.155),vec3(.25,.32,.43),shade);
  float golden=1.0-smoothstep(.04,.57,sun.y);
  float lightward=pow(max(0.0,dot(ray,sun)),7.0);
  day*=mix(vec3(1.),vec3(1.13,.93,.75),golden*.72);
  return mix(night,day,light)+vec3(.27,.18,.074)*light*lightward*(.30+golden*.70);
}
vec3 wgFarClouds(vec3 sky,vec3 ray,vec3 eye,vec3 sun,float light,vec2 span){
  float t=mix(span.x,span.y,.36);
  vec2 p=eye.xz+ray.xz*t*.0105+vec2(.052,.028);
  vec3 body=wgPuffs(p);float alpha=smoothstep(.535,.665,body.r);
  if(alpha<.002)return sky;
  float rim=clamp(.56-dot(body.gb-.5,sun.xz)*4.1,.23,.92);
  return mix(sky,wgCloudColor(rim,light,sun,ray),alpha*(1.0-smoothstep(770.0,1640.0,t/wgCloudDistanceScale(eye)))*.94);
}
vec3 wgSoftCloudLayer(vec3 sky,vec3 ray,vec3 eye,vec3 sun,float light,float quality){
  float distanceScale=wgCloudDistanceScale(eye);
  vec2 span=wgCloudSpan(ray,eye,uCloudBase,uCloudBase+34.0,1670.0*distanceScale);
  if(span.y<=span.x)return sky;
  float run=span.y-span.x;
  // Sparse volumetric samples cannot resolve long, grazing rays. Blend to
  // the same field evaluated as a smooth far deck rather than streaks.
  float approx=quality<-.5?1.0:max(smoothstep(100.0,225.0,run),smoothstep(490.0,835.0,span.x/distanceScale));
  vec3 farCol=sky;
  if(approx>.001)farCol=wgFarClouds(sky,ray,eye,sun,light,span);
  if(approx>.998)return farCol;
  float haze=1.0-smoothstep(720.0,1660.0,span.x/distanceScale);
  float samples=quality>.5?3.0:2.0;
  float ds=run/samples,alpha=0.0,weightedShade=0.0;
  for(int i=0;i<3;i++){
    if(float(i)>=samples||alpha>.985)break;
    float t=span.x+(float(i)+.5)*ds;
    float h=clamp((eye.y+t*ray.y-uCloudBase)/34.0,0.,1.);
    vec2 p=eye.xz+ray.xz*t*.0105;
    vec3 core=wgPuffs(p+vec2(h*.23,h*.11));
    // A flatter base and tapered tops make the shapes cumulus rather than a
    // flat blue-white mask. Domain erosion adds small billows at the edges.
    float edge=.50+.15*abs(h-.33)+.14*h*h
      +.065*(1.0-smoothstep(.0,.18,h));
    float fill=smoothstep(edge,edge+.12,core.r);
    if(fill<.002)continue;
    float rim=clamp(-dot(core.gb-.5,sun.xz)*4.8,-.20,.34);
    float shade=clamp(.27+h*.65+(1.0-fill)*.17+rim,0.,1.);
    float a=(1.0-exp(-fill*min(ds,58.0)*.085))*(1.0-alpha);
    weightedShade+=shade*a;alpha+=a;
  }
  return mix(mix(sky,wgCloudColor(weightedShade/max(alpha,.001),light,sun,ray),alpha*haze),farCol,approx);
}
// A second, thinner cloud deck has a different seed and height. Use one
// field sample for the upper soft deck rather than a second volume march.
vec3 wgHighSoftClouds(vec3 sky,vec3 ray,vec3 eye,vec3 sun,float light){
  vec2 span=wgCloudSpan(ray,eye,uCloudBase+72.0,uCloudBase+89.0,2800.0);
  if(span.y<=span.x)return sky;
  float t=mix(span.x,span.y,.45);
  vec3 p=wgPuffs(eye.xz+ray.xz*t*.0105+vec2(11.7,17.3));
  float a=smoothstep(.56,.71,p.r)*(1.0-smoothstep(1050.0,2600.0,t));
  return mix(sky,wgCloudColor(clamp(.67-dot(p.gb-.5,sun.xz)*3.,.38,.96),light,sun,ray),a*.65);
}
vec3 wgSoftClouds(vec3 sky,vec3 ray,vec3 eye,vec3 sun,float light,float quality){
  // Composite back to front, including when flying above/between decks.
  if(ray.y>=0.0)return wgSoftCloudLayer(wgHighSoftClouds(sky,ray,eye,sun,light),ray,eye,sun,light,quality);
  return wgHighSoftClouds(wgSoftCloudLayer(sky,ray,eye,sun,light,quality),ray,eye,sun,light);
}
const float WG_BLOCK_CLOUD_FAR=3200.0;
float wgBlockOccupied(vec2 cell,float high){
  vec4 field=texture2D(uCloudField,(cell+.5)*(1.0/256.0));
  return high>.5?step(.615,field.r):field.a;
}
vec3 wgBlockHit(vec3 sky,vec3 ray,vec3 sun,float light,float shade,float dist){
  float fog=1.0-smoothstep(620.0,WG_BLOCK_CLOUD_FAR,dist);
  return mix(sky,wgCloudColor(shade,light,sun,ray),fog*.98);
}
vec2 wgBlockLayer(vec3 ray,vec3 eye,vec3 sun,float quality,float high){
  float distanceScale=wgCloudDistanceScale(eye);
  float base=uCloudBase+high*72.0;
  vec2 span=wgCloudSpan(ray,eye,base,base+mix(13.0,8.0,high),WG_BLOCK_CLOUD_FAR);
  if(span.y<=span.x)return vec2(-1.0);
  vec2 dir=ray.xz*(.0105*8.0);
  float entry=min(span.x+.002,span.y);
  vec2 p=mod(eye.xz+high*vec2(11.75,17.25),32.0)*8.0+dir*entry;
  vec2 cell=floor(p);
  float t=span.x,shade=ray.y>0.0?mix(.53,.67,high):1.0;
  if(wgBlockOccupied(cell,high)>.5)return vec2(t,shade);
  // Reflections retain the silhouette without making each reflected ray expensive.
  if(quality<-.5)return vec2(-1.0);
  // Distant clouds share the same deck, but only probe a few near-entry
  // cells instead of walking an exact sequence of side faces at the horizon.
  if(high>.5||span.x/distanceScale>1450.0){
    float run=min(42.0,span.y-entry);
    for(int j=1;j<=3;j++){
      if(quality<.5&&j==3)break;
      float delta=run*float(j)/3.0;
      if(wgBlockOccupied(floor(p+dir*delta),high)>.5)return vec2(entry+delta,mix(.73,shade,.48));
    }
    return vec2(-1.0);
  }
  vec2 safe=sign(dir+vec2(.0000001))*max(abs(dir),vec2(.00001));
  vec2 inv=1.0/safe,stepCell=sign(safe);
  vec2 next=(cell+max(stepCell,0.)-p)*inv,inc=abs(inv);
  for(int j=0;j<8;j++){
    if((quality<.5&&j>=5)||entry+min(next.x,next.y)>=span.y)break;
    if(next.x<next.y){
      t=entry+next.x;next.x+=inc.x;cell.x+=stepCell.x;
      shade=.65+.12*max(0.0,-stepCell.x*sun.x);
    }else{
      t=entry+next.y;next.y+=inc.y;cell.y+=stepCell.y;
      shade=.77+.11*max(0.0,-stepCell.y*sun.z);
    }
    if(wgBlockOccupied(cell,high)>.5)return vec2(t,shade);
  }
  return vec2(-1.0);
}
vec2 wgBlockSurface(vec3 ray,vec3 eye,vec3 sun,float quality){
  // The nearer layer is always tested first; opaque clouds occlude the next.
  // Upper layer uses at most three cheap probes, including in grazing rays.
  float first=ray.y<0.0?1.0:0.0;
  vec2 hit=wgBlockLayer(ray,eye,sun,quality,first);
  if(hit.x>=0.0)return hit;
  return wgBlockLayer(ray,eye,sun,quality,1.0-first);
}
vec3 wgBlockClouds(vec3 sky,vec3 ray,vec3 eye,vec3 sun,float light,float quality){
  vec2 hit=wgBlockSurface(ray,eye,sun,quality);
  return hit.x<0.0?sky:wgBlockHit(sky,ray,sun,light,hit.y,hit.x);
}
vec3 wgCloudDeck(vec3 sky,vec3 ray,vec3 eye,vec3 sun,float light,float style,float quality){
  if(style>1.5)return wgBlockClouds(sky,ray,eye,sun,light,quality);
  if(style>.5)return wgSoftClouds(sky,ray,eye,sun,light,quality);
  return sky;
}
`;
// Power-of-two noise octaves wrap with the base-cell grid; wrap drift without seams.
export function cloudOffset(x,y,z,seconds,drift=null){
  return [((x*.0105+(drift?.[0]??seconds*.032))%1024+1024)%1024,y,((z*.0105+(drift?.[1]??seconds*.013))%1024+1024)%1024];
}
export function advanceCloudDrift(drift,dt,windX,windZ){
  // Integrate displacement; changing wind never teleports the procedural field.
  // Sampling shifts opposite to travel. Calm skies still drift gently.
  dt=Math.max(0,Math.min(0.15,dt||0));
  drift[0]=(drift[0]+(.008-.092*windX)*dt)%1024;
  drift[1]=(drift[1]+(.003-.092*windZ)*dt)%1024;
  return drift;
}

export const CLOUD_HEIGHT_DEFAULT=320,CLOUD_HEIGHT_MIN=144,CLOUD_HEIGHT_MAX=640;
// Bake the cloud body and its horizontal derivatives once per WebGL context.
// A 32-cell repeating field fits the existing 1024-cell world-offset wrap.
export function makeCloudField(gl){
  const size=256, period=32, step=period/size;
  const smooth=t=>t*t*(3-2*t);
  const hash=(x,z,wrap)=>{
    x=(x%wrap+wrap)%wrap;z=(z%wrap+wrap)%wrap;
    let k=Math.imul(x+29,0x45d9f3b)^Math.imul(z+61,0x27d4eb2d);
    k=Math.imul(k^(k>>>16),0x45d9f3b);
    return ((k^(k>>>16))>>>0)/4294967295;
  };
  function noise(x,z,p){
    const a=Math.floor(x),b=Math.floor(z),u=smooth(x-a),v=smooth(z-b);
    const r=hash(a,b,p),s=hash(a,b+1,p);
    const h=r+(hash(a+1,b,p)-r)*u;
    return h+(s+(hash(a+1,b+1,p)-s)*u-h)*v;
  }
  const field=new Float32Array(size*size),data=new Uint8Array(size*size*4),mask=size-1;
  const get=(x,z)=>field[(z&mask)*size+(x&mask)];
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const a=x*step,b=z*step;
    field[z*size+x]=.61*noise(a+13,b+21,period)+.27*noise(a*2+47,b*2+81,period*2)+.12*noise(a*4+11,b*4+45,period*4);
  }
  for(let z=0;z<size;z++)for(let x=0;x<size;x++){
    const i=(z*size+x)*4;
    data[i]=Math.round(get(x,z)*255);
    data[i+1]=Math.round((.5+.5*(get(x+1,z)-get(x-1,z)))*255);
    data[i+2]=Math.round((.5+.5*(get(x,z+1)-get(x,z-1)))*255);
    // The unused alpha byte is a binary occupancy map for the Blocky style.
    const a=x*step,b=z*step;
    data[i+3]=.74*noise(a+31,b+61,period)+.26*noise(a*2+41,b*2+17,period*2)>.55?255:0;
  }
  const tex=gl.createTexture();
  gl.activeTexture(gl.TEXTURE5);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,size,size,0,gl.RGBA,gl.UNSIGNED_BYTE,data);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
  gl.activeTexture(gl.TEXTURE0);
  return tex;
}

