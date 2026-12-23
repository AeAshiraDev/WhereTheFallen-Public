import {ANOMALY_FIELDS} from './anomaly-field.js?v=field3';
import {readPlayerClips,samplePlayerClip} from '../player/vanilla-animations.js?v=mobrig1';

export const MOB_ART=Object.freeze({
 sproutling:{name:'Sproutling',kind:0,width:1.03,height:.96,floor:0,light:.51,clips:['idle','walk','run','hurt','death']},
 'dune-skitter':{name:'Dune Skitter',kind:1,width:1.19,height:.59,floor:0,light:.51,clips:['idle','walk','run','hurt','death']},
 'prism-mote':{name:'Prism Mote',kind:2,width:.74,height:.86,floor:.31,light:.76,clips:['idle','walk','run','hurt','death']},
 stillwatch:{name:'Stillwatch',width:.88,height:2.5625,floor:0,light:1.38,clips:['idle','walk','run','attack','hurt','death','stare','repelled']},
 brambleback:{name:'Brambleback',width:1.78,height:1.38,floor:0,light:.65,clips:['idle','walk','run','attack','hurt','death']},
 'skull-skitter':{name:'Skull Skitter',width:1.25,height:.94,floor:0,light:.54,clips:['idle','walk','attack','hurt','death']},
 'missing-frame':{name:'Missing Frame',width:1.25,height:3,floor:0,light:1.15,clips:['idle','walk','attack','hurt','death']},
 'drowned-bell':{name:'Drowned Bell',width:1.5,height:1.75,floor:-.875,light:.35,clips:['idle','walk','attack','hurt','death']},
 'false-door':{name:'False Door',width:1.5,height:2.85,floor:0,light:1.3,clips:['idle','walk','attack','hurt','death']},
 'cairn-hound':{name:'Cairn Hound',width:1.7,height:1.24,floor:0,light:.62,clips:['idle','walk','attack','hurt','death']},
 ticktap:{name:'Ticktap',width:.78,height:1.28,floor:0,light:.6,clips:['idle','walk','attack','hurt','death']},
 'lantern-hart':{name:'Lantern Hart',width:1.7,height:2,floor:0,light:.95,clips:['idle','walk','attack','hurt','death']},
 peekstone:{name:'Peekstone',width:.875,height:.83,floor:0,light:.36,clips:['idle','walk','attack','hurt','death']},
 'stray-kite':{name:'Stray Kite',width:2.5,height:.50,floor:-.25,light:0,clips:['idle','walk','attack','hurt','death']},
 stairback:{name:'Stairback',width:3,height:2.5,floor:0,light:.82,clips:['idle','walk','attack','hurt','death']},
 'sky-whale':{name:'Sky Whale',width:126,height:33,floor:0,light:1,clips:['swim_loop','glide_loop','bank_left','bank_right','dive_pullout']},
});
export const MOB_KEYS=['sproutling','dune-skitter','prism-mote','stillwatch','brambleback'];
export const MOB_CLIPS=Object.fromEntries([...new Set(Object.values(MOB_ART).flatMap(s=>s.clips))].map(n=>[n,true]));
export const mobFile=key=>new URL(Object.hasOwn(ANOMALY_FIELDS,key)
 ?'../../assets/anomalies/'+key+'.bbmodel?v=wave3-release'
 :'../../assets/mob-models/'+key+'.bbmodel?v=2',import.meta.url);
export async function defaultMobSource(key){
 const response=await fetch(mobFile(key),{signal:AbortSignal.timeout(5500)});
 if(!response.ok)throw Error('Stock model unavailable: '+key);
 return response.text();
}

export function cleanMobArtManifest(report){
 const out={};
 if(report?.schema!==1||!report.models||typeof report.models!=='object')return out;
 for(const id of Object.keys(MOB_ART)){
   const entry=report.models[id],file=entry?.file;
   if(typeof file==='string'&&file.startsWith(id+'.')&&/^[a-f0-9]{64}\.bbmodel$/.test(file.slice(id.length+1)))
     out[id]={file,savedAt:typeof entry.savedAt==='string'?entry.savedAt:''};
 }
 return out;
}
export async function readMobArtManifest(){
 const url=new URL('../../assets/mob-art/manifest.json',import.meta.url);
 try{
   const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(2500)});
   if(r.ok)return cleanMobArtManifest(await r.json());
 }catch{}
 return {};
}
export async function publishedMobSource(entry){
 const r=await fetch(new URL('../../assets/mob-art/'+entry.file,import.meta.url),{signal:AbortSignal.timeout(5000)});
 if(!r.ok)throw Error('Published mob art is missing. Check the mob-art folder.');
 return r.text();
}

const ID=[1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1];
const RAD=Math.PI/180,TAU=2*Math.PI,ZERO=[0,0,0],ONE=[1,1,1];
function multiplyInto(out,offset,a,b){
 for(let i=0;i<16;i+=4){
   const x=b[i],y=b[i+1],z=b[i+2],w=b[i+3],j=offset+i;
   out[j]=a[0]*x+a[4]*y+a[8]*z+a[12]*w;
   out[j+1]=a[1]*x+a[5]*y+a[9]*z+a[13]*w;
   out[j+2]=a[2]*x+a[6]*y+a[10]*z+a[14]*w;
   out[j+3]=a[3]*x+a[7]*y+a[11]*z+a[15]*w;
 }
 return out;
}
function multiply(a,b){return multiplyInto(new Float32Array(16),0,a,b);}

function inverseRigid(a){
 const o=[a[0],a[4],a[8],0,a[1],a[5],a[9],0,a[2],a[6],a[10],0,0,0,0,1];
 for(let i=0;i<3;i++)o[12+i]=-(o[i]*a[12]+o[4+i]*a[13]+o[8+i]*a[14]);
 return o;
}
function local({rot,pivot:p},track){
 const r=track?.rotation,x=(rot[0]+(r?.[0]??0))*RAD,y=(rot[1]+(r?.[1]??0))*RAD,z=(rot[2]+(r?.[2]??0))*RAD;
 const a=Math.cos(x),b=Math.sin(x),c=Math.cos(y),d=Math.sin(y),e=Math.cos(z),f=Math.sin(z);
 const [sx,sy,sz]=track?.scale??ONE,t=track?.position??ZERO;
 const o=[e*c*sx,f*c*sx,-d*sx,0,
   (e*d*b-f*a)*sy,(f*d*b+e*a)*sy,c*b*sy,0,
   (e*d*a+f*b)*sz,(f*d*a-e*b)*sz,c*a*sz,0,0,0,0,1];
 for(let i=0;i<3;i++)o[12+i]=p[i]+t[i]/16-(o[i]*p[0]+o[4+i]*p[1]+o[8+i]*p[2]);
 return o;
}
export function compileMobRig(bones,animations){
 const ids=new Set(bones.map(b=>b.id).filter(Boolean));
 if(bones.filter(b=>b.id).length!==ids.size)throw Error('Each bone group must have a unique ID.');
 const clips=readPlayerClips(animations,ids,MOB_CLIPS),rest=[],inv=[],locals=[],restSkin=[];
 for(const [i,b] of bones.entries()){
   const bind=locals[i]=local(b);
   rest[i]=b.parent<0?bind:multiply(rest[b.parent],bind);
   inv[i]=inverseRigid(rest[i]);restSkin[i]=multiply(rest[i],inv[i]);
 }
 const bind=new Float32Array((bones.length+1)*16);
 for(let i=0;i<=bones.length;i++)bind.set(ID,i*16);
 return {bones,inv,clips,bind,rest,locals,restSkin};
}
const wrap=n=>((n%1)+1)%1;
const clamp=n=>Math.max(0,Math.min(1,n));
export function mobPose(rig,m){
 const clips=rig.clips, age=m.previewTime??m.age??0;
 const pace=m.gaitPace??m.pace??0;
 const state=m.previewState??(m.death!=null?'death':m.stroke?'attack':m.flash>0?'hurt':m.retreat?'repelled':m.watched?'stare':m.dash>0||m.fear>0&&pace>.45?'run':pace>.14?'walk':'idle');
 const clip=clips.get(state)??(state==='run'||state==='repelled'?clips.get('walk'):null)??clips.get('idle');
 if(!clip)return rig.bind;
 let progress=age/clip.length;
 if(!m.previewState&&clips.get(state)===clip){
   if(state==='death')progress=clamp(m.death);
   if(state==='attack')progress=clamp(1-(m.wind??0)/(m.day?.85:.38));
   if(state==='hurt')progress=clamp(1-m.flash/.21);
 }else if(m.previewState&&!clip.loop)progress=wrap(progress);
 if(!m.previewState&&(state==='walk'||state==='run'||state==='repelled')&&clip!==clips.get('idle')&&clip.loop)
   progress=(m.gaitPhase??m.walk??0)/TAU;
 progress=clip.loop?wrap(progress):clamp(progress);
 const track=samplePlayerClip(clip,progress),world=[],changed=[];
 const palette=new Float32Array(rig.bind.length);palette.set(ID);
 for(const [i,b] of rig.bones.entries()){
   const motion=track.get(b.id),parentChanged=b.parent>=0&&changed[b.parent];
   changed[i]=!!motion||!!parentChanged;
   if(!changed[i]){
     world[i]=rig.rest[i];
     palette.set(rig.restSkin[i],(i+1)*16);
     continue;
   }
   const pose=motion?local(b,motion):rig.locals[i];
   world[i]=b.parent<0?pose:multiply(world[b.parent],pose);
   multiplyInto(palette,(i+1)*16,world[i],rig.inv[i]);
 }
 return palette;
}
