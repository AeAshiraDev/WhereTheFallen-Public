import {actorPointShader,bindRenderCaveBlackout,NO_ACTOR_LIGHTS,FULL_ACTOR_AMBIENT} from '../render/actor-point-light.js?v=shade4';
import {mobWaterFogShader,makeMobWaterFogBinding} from '../render/underwater-fog.js?v=depth3';
import {readPreviewModel,decodePreviewTexture} from '../art/bbmodel-preview.js?v=mobglow1';
import {MOB_ART,compileMobRig,mobPose} from './mob-rig.js?v=studiocatalog1';
import {mobEmission,packMobShade} from './mob-emissive.js?v=mobglow1';
export const MOB_TRIANGLE_LIMIT=2400;
// Fit arbitrary uploads to the species. Native templates use the 16 px/block world grid.
export function bakeMobGeometry(model,tileSize=130,key='prism-mote'){
 const columns=3,texSize=columns*tileSize;
 const xw=model.max[0]-model.min[0],h=model.max[1]-model.min[1],zw=model.max[2]-model.min[2];
 const species=MOB_ART[key],whale=key==='sky-whale',fit=whale?16:model.native?1:Math.min(species.width/Math.max(xw,zw,.001),species.height/Math.max(.001,h));
 const offset=whale||model.native?[0,0,0]:[-model.center[0],species.floor/fit-model.min[1],-model.center[2]];
 // Packed 1:1 art has extruded islands. Sample true texel edges, rather than compressing the entire slot by one pixel.
 const exactUV=model.native&&model.pixelGrid&&key!=='sky-whale'&&model.textures.length===1&&
   model.textures[0].width===tileSize-2&&model.textures[0].height===tileSize-2;
 const uvInset=exactUV?0:.5,uvSpan=tileSize-2-2*uvInset;
 function bake(batches){
   const list=[];
   for(const [id,data] of batches){
     const slot=id+1,ox=slot%columns*tileSize+1,oy=Math.floor(slot/columns)*tileSize+1;
     for(let n=0;n<data.length;n+=6){
       list.push((data[n]+offset[0])*fit,(data[n+1]+offset[1])*fit,(data[n+2]+offset[2])*fit,
         (ox+uvInset+Math.max(0,Math.min(1,data[n+3]))*uvSpan)/texSize,
         (oy+uvInset+Math.max(0,Math.min(1,data[n+4]))*uvSpan)/texSize,data[n+5]);
     }
   }
   return list;
 }
 const full=bake(model.batches),small=bake(model.lodBatches);
 return {fit,offset,texSize,fullCount:full.length/6,lodCount:small.length/6,data:new Float32Array(full.concat(small))};
}
export function inspectMobSource(text,key){
 const model=readPreviewModel(text,true,key==='sky-whale',(shade,element,face,texture)=>packMobShade(shade,mobEmission(key,element,face,texture)));
 if(model.triangles>MOB_TRIANGLE_LIMIT)throw Error('Mob limit: '+MOB_TRIANGLE_LIMIT+' triangles. Simplify the Blockbench project and try again.');
 model.rig=compileMobRig(model.bones,model.animations);
 return model;
}
export function makeMobModelRenderer(gl,link,onFree){
 const lighting=actorPointShader(gl);
 const p=link(
 'attribute vec3 aMobPosition;attribute vec2 aMobUv;attribute float aMobShade,aMobBone;uniform mat4 uMobBones[24];uniform vec4 uMobFit;uniform mat4 uMobP,uMobV;uniform vec3 uImportedMob;uniform float uMobYaw;uniform mediump vec3 uMobEffects;uniform bool uSky;uniform mat3 uSkyBasis;varying vec3 vArt;varying float vSkyDepth;'+lighting.varying+
 'void main(){vec3 v=(uMobBones[int(aMobBone)]*vec4(aMobPosition,1.0)).xyz;v=(v+uMobFit.xyz)*uMobFit.w;if(uMobEffects.x>0.)v=vec3(-v.x,uMobEffects.x-v.y,v.z);float c=cos(uMobYaw),s=sin(uMobYaw);vArt=vec3(aMobUv,aMobShade);vActorPos=(uSky?uSkyBasis*v:vec3(c*v.x-s*v.z,v.y,s*v.x+c*v.z))+uImportedMob;vec4 view=uMobV*vec4(vActorPos,1.0);vSkyDepth=uSky?length(view.xyz*.001)*1000.:0.;gl_Position=uMobP*view;}',
 lighting.prefix+'precision mediump float;'+lighting.fragment+mobWaterFogShader+'uniform sampler2D uMobArt;uniform float uMobHurt,uSkyVisibility,uSkyRange,uMobGlow;uniform mediump vec3 uMobEffects;uniform bool uSky,uWhaleArt;uniform vec3 uSkyTint,uSkyFog;varying vec3 vArt;varying float vSkyDepth;void main(){vec4 c=texture2D(uMobArt,vArt.xy);if(c.a<.42)discard;if(uMobEffects.y>0.&&mod(floor(gl_FragCoord.x)+floor(gl_FragCoord.y)*2.,5.)>1.)discard;float faceShade=mod(vArt.z,2.);float glow=floor(vArt.z*.5)*.125*uMobGlow;vec3 emitted=min(c.rgb*1.18+vec3(.028),vec3(1.));if(uWhaleArt)glow*=smoothstep(.035,.17,c.g-c.r)*smoothstep(.26,.60,c.g);if(uSky){float fog=1.-uSkyVisibility*(1.-smoothstep(130.,uSkyRange,vSkyDepth)*.84);gl_FragColor=vec4(mix(mix(c.rgb*faceShade*uSkyTint,emitted,glow),uSkyFog,fog),1.);return;}float point=actorPointLight();vec3 rgb=mix(applyActorPoint(c.rgb*faceShade,point),vec3(0.78,0.13,0.13),uMobHurt);if(uMobEffects.y>0.)rgb=mix(rgb,vec3(.22,.75,.81),.67);else if(uMobEffects.z>=2.)glow*=.10+.90*(uMobEffects.z-2.);else if(uMobEffects.z>0.)rgb+=vec3(.10,.17,.16)*uMobEffects.z;gl_FragColor=vec4(mix(actorCaveColor(mobWaterFog(rgb)),mobWaterFog(emitted),glow),1.0);}'
 );
 const bindWaterFog=makeMobWaterFogBinding(gl,p);
 const a=['aMobPosition','aMobUv','aMobShade','aMobBone'].map(n=>gl.getAttribLocation(p,n));
 const u=Object.fromEntries(['uMobP','uMobV','uImportedMob','uMobYaw','uMobArt','uMobHurt','uMobGlow','uMobEffects','uMobFit','uMobBones[0]','uActorAmbient','uActorLights[0]','uSky','uWhaleArt','uSkyBasis','uSkyVisibility','uSkyRange','uSkyTint','uSkyFog'].map(n=>[n,gl.getUniformLocation(p,n)]));
 async function prepare(text,key='prism-mote',native=false){
   const model=inspectMobSource(text,key);
   // Native scale belongs to the supplied templates, not the old Prism upload.
   model.native=native||JSON.parse(text).wildgrid_native===key;
   if(model.native&&[...model.min,...model.max].some(n=>Math.abs(n)>8))
     throw Error('Keep native model bounds within 8 blocks of the origin.');
   const span=key==='sky-whale'?514:130,built=bakeMobGeometry(model,span,key),pixels=span-2;
   const boneIds=[...Array.from(model.boneBatches.values()).flat(),...Array.from(model.lodBatches.keys()).flatMap(id=>model.lodBoneBatches.get(id))];
   const stream=new Float32Array(boneIds.length*7);
   for(let i=0;i<boneIds.length;i++){
     const n=i*6,k=i*7;
     stream[k]=built.data[n]/built.fit-built.offset[0];stream[k+1]=built.data[n+1]/built.fit-built.offset[1];stream[k+2]=built.data[n+2]/built.fit-built.offset[2];
     stream[k+3]=built.data[n+3];stream[k+4]=built.data[n+4];stream[k+5]=built.data[n+5];stream[k+6]=boneIds[i];
   }
   const atlas=document.createElement('canvas');atlas.width=atlas.height=built.texSize;
   const g=atlas.getContext('2d');g.imageSmoothingEnabled=false;
   g.fillStyle='#b5c2e4';g.fillRect(1,1,pixels,pixels);
   for(const id of model.batches.keys()){
     if(id<0)continue;
     const bit=await decodePreviewTexture(model.textures[id].src);
     try{
       if(model.native&&model.pixelGrid&&key!=='sky-whale'&&(bit.width!==pixels||bit.height!==pixels))
         throw Error('Pixel-grid model must include its original '+pixels+'×'+pixels+' PNG atlas.');
       const slot=id+1;g.drawImage(bit,slot%3*span+1,Math.floor(slot/3)*span+1,pixels,pixels);
     }
     finally{bit.close();}
   }
   const buf=gl.createBuffer(),tex=gl.createTexture();
   if(!buf||!tex){if(buf)gl.deleteBuffer(buf);if(tex)gl.deleteTexture(tex);throw Error('Could not allocate the mob model.');}
   gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
   for(const k of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,k,gl.NEAREST);
   for(const k of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE);
   gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlas);
   gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,stream,gl.STATIC_DRAW);
   let disposed=false,emissiveVertices=0;
   for(let n=5;n<built.fullCount*6;n+=6)if(built.data[n]>2)emissiveVertices++;
   return {name:model.name,emissiveTriangles:emissiveVertices/3,triangles:built.fullCount/3,lodTriangles:built.lodCount/3,buf,tex,built,rig:model.rig,key,center:model.center.map((n,i)=>(n+built.offset[i])*built.fit),radius:model.radius*built.fit,
     dispose(){if(disposed)return;disposed=true;for(const index of a)gl.disableVertexAttribArray(index);gl.deleteTexture(tex);gl.deleteBuffer(buf);onFree?.();}};
 }
 function draw(asset,projection,view,mobs,ox,oz,mood,eye,range=96,world,probe,fog,sky){
   if(!asset||!mobs.length)return;
   let bound=false;
   for(const m of mobs){
     const dx=m.x-eye[0],dy=m.y-eye[1],dz=m.z-eye[2],d2=dx*dx+dy*dy+dz*dz;
     if(d2>range*range||world&&!world.chunks.get(Math.floor(m.x/16)+','+Math.floor(m.z/16))?.meshReady)continue;
     if(!bound){
       bound=true;gl.useProgram(p);bindRenderCaveBlackout(gl,p);bindWaterFog(fog);gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.disable(gl.CULL_FACE);gl.depthMask(true);
       gl.bindBuffer(gl.ARRAY_BUFFER,asset.buf);
       for(let i=0;i<4;i++){gl.enableVertexAttribArray(a[i]);gl.vertexAttribPointer(a[i],[3,2,1,1][i],gl.FLOAT,false,28,[0,12,20,24][i]);}
       gl.uniform4f(u.uMobFit,...asset.built.offset,asset.built.fit);
       gl.uniform1i(u.uSky,sky?1:0);gl.uniform1i(u.uWhaleArt,asset.key==='sky-whale'?1:0);
       if(sky){gl.uniformMatrix3fv(u.uSkyBasis,false,sky.basis);gl.uniform1f(u.uSkyVisibility,sky.visibility);gl.uniform1f(u.uSkyRange,sky.range);gl.uniform3fv(u.uSkyTint,mood);gl.uniform3fv(u.uSkyFog,sky.horizon);}
       gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,asset.tex);gl.uniform1i(u.uMobArt,0);
       gl.uniformMatrix4fv(u.uMobP,false,projection);gl.uniformMatrix4fv(u.uMobV,false,view);
     }
     const lamps=probe?.(m,MOB_ART[asset.key].light);
     gl.uniform4fv(u['uActorLights[0]'],lamps?.pointLights??NO_ACTOR_LIGHTS);
     gl.uniform3fv(u.uActorAmbient,lamps?.ambientLight??mood??FULL_ACTOR_AMBIENT);
     gl.uniform3f(u.uImportedMob,m.x-ox,m.y+(m.navVisualY??0),m.z-oz);gl.uniform1f(u.uMobYaw,m.yaw??0);
     gl.uniform3f(u.uMobEffects,m.clinging ? .9375 : 0,m.anomalyEcho ? 1 : 0,asset.key==="lantern-hart" ? 3-Math.max(0,Math.min(1,m.dim??0)) : m.state==="warn"||m.state==="warning" ? .85 : m.key==="drowned-bell" ? .38 : 0);
     gl.uniform1f(u.uMobGlow,m.previewEmissive===false?0:1);
     gl.uniform1f(u.uMobHurt,Math.min(.29,Math.max(0,(m.flash??0)*1.5)));
     gl.uniformMatrix4fv(u['uMobBones[0]'],false,mobPose(asset.rig,m));
     const lod=(m.forceLOD??(asset.key!=='sky-whale'&&d2>26*26))&&asset.built.lodCount<asset.built.fullCount;
     gl.drawArrays(gl.TRIANGLES,lod?asset.built.fullCount:0,lod?asset.built.lodCount:asset.built.fullCount);
   }
 }
 return {prepare,draw};
}
