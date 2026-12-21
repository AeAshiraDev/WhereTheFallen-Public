import {isStationDisplay,STATION_VIEW_LIMIT} from '../render/station-display.js?v=1';
import {FRONTIER_TERRAIN,DEFAULT_TERRAIN,LEGACY_LOW_TERRAIN,LEGACY_TALL_TERRAIN,FLAT_TERRAIN,LEGACY_FLAT_TERRAIN,WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
import {createRoomVoice,createVoiceOutput,proximityGain} from './room-voice.js?v=3';
import {createVoiceMesh,pickVoiceEdges,pairKey,voiceDescription} from './room-voice-mesh.js?v=1';
import {createPartyBook,readPartyState} from './room-party.js?v=overworld1024';
import {rosterRows} from './room-roster.js?v=3';
import {routeCode,readRoomRoutes,summarizeRoomRoutes} from './room-routes.js?v=2';
import {MAX_VEHICLE_BLOCKS} from '../world/vehicle-layout.js?v=overworld1024';
import {createRoomAssets} from './room-assets.js?v=1';
import {selectedIce,motionLoss,motionBudget} from './connection-stats.js?v=3';
import {skinReference} from '../player/player-skins.js?v=collection2';
const endpoint=new URL('../../lobby.php',import.meta.url);
const pause=ms=>new Promise(r=>setTimeout(r,ms));
export const ROOM_UPLOAD_LIMIT=8*1024*1024, ROOM_UPLOAD_COOLDOWN=5000;
export const sharedUpload=model=>typeof model==='string'?/^@upload:([a-f0-9]{24}):(cpmproject|cpmmodel)$/.exec(model):null;
export function sanitizeAppearance(value){
 if(!value||typeof value!=='object')return null;
 const {model,index,revision}=value;
 if(model!==null&&!sharedUpload(model)&&(typeof model!=='string'||model.length<5||model.length>180||model.startsWith('.')||/[\\/\x00-\x1f\x7f]/.test(model)||!/\.(cpmproject|cpmmodel)$/i.test(model)))return null;
 if(!Number.isSafeInteger(index)||index< -1||index>4095||!Number.isSafeInteger(revision)||revision<0||revision>0x7fffffff)return null;
 const skin=model===null?skinReference(value.skin):null;
 return {model,index:model===null?-1:index,revision,...(skin?{skin}:null)};
}
export function sanitizeEquipment(value,isKnownItem){
 if(!Array.isArray(value)||value.length!==2||!value.every(id=>id===null||
   typeof id==='string'&&/^[a-z0-9_]{1,80}$/.test(id)&&isKnownItem?.(id)))return null;
 return value;
}
const sameEquipment=(a,b)=>a?.[0]===b[0]&&a?.[1]===b[1];
const coreCurve={name:'ECDSA',namedCurve:'P-256'},coreHash={name:'ECDSA',hash:'SHA-256'};
const corePublic=s=>typeof s==='string'&&/^04[a-f0-9]{128}$/.test(s);
const hex=bytes=>Array.from(new Uint8Array(bytes),n=>n.toString(16).padStart(2,'0')).join('');
const unhex=s=>Uint8Array.from(s.match(/../g),n=>parseInt(n,16));
const coreProof=(info,id,worldKey)=>new TextEncoder().encode(['wildgrid-core-v1',info.room,info.host,id,worldKey].join(':'));
async function coreCredential(worldKey,info){
 if(!/^[a-f0-9]{32}$/.test(worldKey??'')||!globalThis.crypto?.subtle)return null;
 const storageKey='wildgrid-core-sign-v1:'+worldKey;
 const raw=localStorage.getItem(storageKey);
 let key,pub;
 if(raw){
   const saved=JSON.parse(raw);pub=saved.pub;
   if(!corePublic(pub))return null;
   key=await crypto.subtle.importKey('jwk',saved.key,coreCurve,false,['sign']);
 }else{
   const pair=await crypto.subtle.generateKey(coreCurve,true,['sign','verify']);key=pair.privateKey;
   pub=hex(await crypto.subtle.exportKey('raw',pair.publicKey));
   localStorage.setItem(storageKey,JSON.stringify({pub,key:await crypto.subtle.exportKey('jwk',key)}));
 }
 const signature=hex(await crypto.subtle.sign(coreHash,key,coreProof(info,info.member,worldKey)));
 return [pub,signature];
}
const expandedTerrain=generation=>generation===FRONTIER_TERRAIN||generation===DEFAULT_TERRAIN||generation===LEGACY_LOW_TERRAIN||generation===LEGACY_TALL_TERRAIN||generation===FLAT_TERRAIN||generation===LEGACY_FLAT_TERRAIN;
const roomId=s=>typeof s==='string'&&/^[a-f0-9]{12}$/.test(s);
export async function rooms(){
 const res=await fetch(endpoint,{cache:'no-store',signal:AbortSignal.timeout(6000)});
 if(!res.ok)throw Error('Lobby unavailable. Open the game through Apache/PHP.');
 return (await res.json()).rooms;
}
async function api(action,data={},keepalive=false){
 const res=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action,...data}),cache:'no-store',keepalive,signal:AbortSignal.timeout(8500)});
 const answer=await res.json().catch(()=>({}));
 if(!res.ok){const e=Error(answer.error||'PHP lobby unavailable.');e.status=res.status;e.code=answer.code;throw e;}
 return answer;
}
const number=(v,lo,hi)=>typeof v==='number'&&Number.isFinite(v)&&v>=lo&&v<=hi;
const round=v=>Math.round(v*100)/100;
const motions=['idle','jump','fall','swim','retroswim','flight','glide','crouch','crawl','creativeflight'];
function pack(p,deck=false){const row= [p.x,p.y,p.z,p.facingYaw??p.yaw,p.headPitch??p.pitch,p.gaitPhase??0].map(round).concat(p.moving?1:0,round(p.headYaw??0),p.sneaking?1:0,p.sprinting?1:0,Math.max(0,motions.indexOf(p.airPose)),round(p.armSwing??0));if(deck)row.push(p.grounded===true?1:0);return row;}
function pose(v){
 if(!Array.isArray(v)||![7,12,13].includes(v.length)||!number(v[0],-1e6,1e6)||!number(v[1],-20,720)||!number(v[2],-1e6,1e6)||!number(v[3],-1e5,1e5)||!number(v[4],-2,2)||!number(v[5],-1e9,1e9)||![0,1].includes(v[6]))return null;
 return {x:v[0],y:v[1],z:v[2],grounded:v[12]===1,yaw:v[3],pitch:v[4],gaitPhase:v[5],moving:!!v[6],headYaw:number(v[7],-2,2)?v[7]:0,sneaking:v[8]===1,sprinting:v[9]===1,airPose:Number.isInteger(v[10])?(motions[v[10]]??'idle'):'idle',armSwing:number(v[11],0,2)?v[11]:0};
}
const clean=s=>typeof s==='string'?s.replace(/[\x00-\x1f\x7f]/g,' ').trim().slice(0,240):'';
async function gather(pc,description){
 await pc.setLocalDescription(description);
 if(pc.iceGatheringState!=='complete')await new Promise(resolve=>{
   let timer;
   const done=()=>{clearTimeout(timer);pc.removeEventListener('icegatheringstatechange',check);resolve();};
   const check=()=>{if(pc.iceGatheringState==='complete')done();};
   timer=setTimeout(done,6500);pc.addEventListener('icegatheringstatechange',check);check();
 });
 return pc.localDescription.toJSON();
}
function send(channel,value,limit=96000){
 if(channel?.readyState!=='open'||channel.bufferedAmount>limit)return false;
 try{channel.send(JSON.stringify(value));return true;}catch{return false;}
}
export function stunOnly(servers){
 const urls=(Array.isArray(servers)?servers:[]).flatMap(s=>s&&s.urls?[s.urls].flat():[])
   .filter(url=>typeof url==='string'&&url.length<256&&/^stuns?:[^\s]+$/i.test(url)).slice(0,8);
 return [{urls:urls.length?[...new Set(urls)]:['stun:stun.l.google.com:19302']}];
}
export function turnServers(response,now=Date.now()){
 const expiry=response?.expires,rows=response?.servers;
 if(!Number.isSafeInteger(expiry)||expiry*1000<=now+10000||!Array.isArray(rows))return [];
 return rows.slice(0,8).flatMap(row=>{
   const {urls,username,credential}=row??{};
   if(typeof username!=='string'||!username||username.length>256||typeof credential!=='string'||!credential||credential.length>256||!Array.isArray(urls))return [];
   const safe=urls.slice(0,8).filter(u=>typeof u==='string'&&u.length<256&&/^turns?:[^\s]+$/i.test(u));
   return safe.length?[{urls:safe,username,credential}]:[];
 });
}
const JOIN_TIMEOUT=18000,ATTEMPTS=2,RECOVERY_GRACE=3200,RECOVERY_LIMIT=42000;
const healthyPeer=p=>p?.ready&&p.control?.readyState==='open'&&(p.pc.connectionState==='connected'||p.pc.iceConnectionState==='connected'||p.pc.iceConnectionState==='completed');
const help='Try a shared LAN or a Virtual LAN (Radmin VPN, ZeroTier, Tailscale or Hamachi), then retry. The browser must allow that network interface.';
export const ROOM_EDIT_LIMIT=12288;
export const ROOM_DEFAULT_CAPACITY=4, ROOM_NORMAL_CAPACITY=10, ROOM_MAX_CAPACITY=12;
export const roomCapacity=n=>Number.isInteger(n)&&n>=2&&n<=ROOM_MAX_CAPACITY?n:ROOM_DEFAULT_CAPACITY;
export function sanitizeRoomWaypoints(value){
  if(!Array.isArray(value)||value.length>16)return null;
  const cleanRows=[],seen=new Set();
  for(const row of value){
    if(!row||typeof row!=='object'||typeof row.id!=='string'||row.id.length>36||
      !/^(?:last-death|-?[0-9]{1,7},-?[0-9]{1,7}(?:,-?[0-9]{1,4})?)$/.test(row.id)||seen.has(row.id)||
      ![row.x,row.y,row.z].every(Number.isSafeInteger)||Math.abs(row.x)>999980||Math.abs(row.z)>999980||row.y<0||row.y>WORLD_CEILING||
      typeof row.color!=='string'||!/^#[0-9a-f]{6}$/i.test(row.color)||!['diamond','flag','star','camp','danger'].includes(row.icon))return null;
    const name=clean(row.name).slice(0,40);if(!name)return null;
    seen.add(row.id);cleanRows.push({id:row.id,x:row.x,y:row.y,z:row.z,color:row.color.toLowerCase(),icon:row.icon,name});
  }
  return cleanRows;
}

export async function openRoom(action,form,hooks){
 if(!globalThis.RTCPeerConnection)throw Error('This browser does not support WebRTC.');
 const info=await api(action,form);info.capacity=roomCapacity(info.capacity);
 const auth={member:info.member,token:info.token},host=info.member===info.host;
 const rpc=(a,p={},keep=false)=>api(a,{...auth,...p},keep);
 let turnCache=null,turnRequest=null;
 async function getTurn(){
   if(info.turnAvailable!==true)return [];
   if(turnCache?.expires*1000>Date.now()+120000)return turnServers(turnCache);
   if(!turnRequest)turnRequest=rpc('turn').then(v=>(turnCache=v,turnServers(v))).catch(()=>[]).finally(()=>{turnRequest=null;});
   return turnRequest;
 }
 const iceOptions=extra=>({iceServers:[...stunOnly(info.ice),...extra],iceTransportPolicy:'all'});
 const peers=new Map(),avatars=new Map(),appearances=new Map(),swings=new Map(),histories=new Map(),equipment=new Map();
 let ownEquipment=[null,null],ownMarks=[],vehicleDraft=null,vehicleRevision=0;
 const roomMarks=new Map();
 const partyBook=host?createPartyBook({available:id=>id===info.member||!!(peers.get(id)?.ready&&peers.get(id)?.partyLab)}):null;
 let ownParty={leader:null,members:[],invite:null,max:4,beacon:null},partyChat=[],lastPartyAt=-Infinity,partyOrigin=null;
 let tickSeq=0,lastHostSeq=-1,lastClock=-Infinity,lastWild=-Infinity,uploadAt=-Infinity,uploading=false;
 let appearance={model:null,index:-1,revision:0};
 let closed=false,ready=host,snapshot=null,lastTick=0,connectedOnce=false,members=[],errors=0,attempt=0,joinTimer=0,sequence=0,lobbyRetired=false;
 const assets=createRoomAssets({host,info,peers,onCatalog:list=>{
   const worn=appearance.model;if(sharedUpload(worn)&&!list.some(m=>m.model===worn))hooks.modelRemoved?.(room,worn);
   hooks.modelsChanged?.();
 }});
 const links=()=>[...peers.values()].map(p=>({id:p.id,name:host?p.name:'Host',status:p.recoveryAt!=null?'reconnecting':p.netStatus??p.pc.connectionState,route:p.stats?.route??'Route not reported',ping:p.pc.connectionState==='connected'?p.stats?.ping??null:null,loss:p.pc.connectionState==='connected'?p.loss.read():null}));
 let hostRoutes=new Map(),hostRoutesAt=-Infinity;
 const ownRoute=()=>{const p=peers.get(info.host);return healthyPeer(p)&&p.recoveryAt==null?routeCode(p.stats?.route):null;};
 const measuredRoutes=()=>new Map([...peers].filter(([,p])=>p.ready).map(([id,p])=>[id,healthyPeer(p)&&p.recoveryAt==null?routeCode(p.stats?.route):null]));
 const sharedRoutes=()=>performance.now()-hostRoutesAt<=7200&&healthyPeer(peers.get(info.host));
 function roomRoutes(){
   if(host)return measuredRoutes();
   const out=new Map(sharedRoutes()?[...hostRoutes].filter(([id])=>members.some(m=>m.id===id)||avatars.has(id)):[]);
   const mine=ownRoute();if(mine||!out.has(info.member))out.set(info.member,mine);
   return out;
 }
 function roomRouteSummary(){return summarizeRoomRoutes(roomRoutes(),{host,complete:host||sharedRoutes()});}
 function syncRoomRoutes(){
   if(!host||closed)return;
   const rows=[...measuredRoutes()],stamp=JSON.stringify(rows),now=performance.now();
   for(const p of peers.values())if(p.routeRoster&&healthyPeer(p)&&(p.routeStamp!==stamp||now-(p.routeSentAt??-Infinity)>3500)){
      if(send(p.control,{t:'room-routes',rows},36000)){p.routeStamp=stamp;p.routeSentAt=now;}
   }
 }
 const report=()=>hooks.status({info,roomRouteSummary:roomRouteSummary(),host,ready,attempt,attempts:ATTEMPTS,lobbyWarning:lobbyRetired?'Lobby expired. Existing direct links can continue; reopen the room for new joins.':errors>=2?'Lobby temporarily unavailable. Direct gameplay can continue.':'',links:links(),count:host?1+[...peers.values()].filter(x=>x.ready).length:members.length});
 let checking=false;
 async function readLinks(){
   if(checking||closed)return;checking=true;
   try{await Promise.all([...peers.values()].map(async p=>{
     checkRecovery(p);
     if(p.pc.connectionState!=='connected')return;
     try{p.stats=selectedIce(await p.pc.getStats(),p.turn===true);if(p.stats.route==='Unsupported relay path'){drop(p);return;}}catch{}
     Object.assign(p,motionBudget(p.interval,p.healthy,performance.now()-p.feedbackAt<6500?p.remoteLoss:null,p.stats?.ping??null,p.motion?.bufferedAmount??0));
     send(p.motion,{t:'net-quality',loss:p.loss.read()},2500);
   }));if(!closed){syncParty();syncRoomRoutes();report();}}finally{checking=false;}
 }
 let ownVoicePose=null,lastVoiceTick=-Infinity;
 const guestEdges=new Map(),edgeRetry=new Map();
 let nextEdgeId=0;
 const meshSend=value=>send(peers.get(info.host)?.control,value,48000);
 const mesh=host?null:createVoiceMesh({
   me:info.member,gather,send:meshSend,
   makePeer:()=>new RTCPeerConnection({iceServers:stunOnly(info.ice),iceTransportPolicy:'all'}),
   audio:(p,e)=>voice.audio(p,e),sync:p=>voice.sync(p),remove:p=>voice.remove(p)
 });
 function updateMesh(now){
   if(!host||closed)return;
   const players=[...peers.values()].filter(p=>healthyPeer(p)&&p.voiceMesh&&p.voiceWants);
   const want=pickVoiceEdges(players,guestEdges,now);
   for(const k of guestEdges.keys())if(!want.has(k))guestEdges.delete(k);
   for(const [k,until] of edgeRetry)if(now>=until)edgeRetry.delete(k);
   for(const k of want)if(!guestEdges.has(k)&&!edgeRetry.has(k))guestEdges.set(k,{token:++nextEdgeId,offer:false,answer:false});
   for(const p of peers.values())if(p.voiceMesh&&p.ready){
     const rows=[];
     for(const [k,e] of guestEdges){const [a,b]=k.split(':');if(a===p.id||b===p.id)rows.push([a===p.id?b:a,e.token]);}
     const key=JSON.stringify(rows);
     if(key!==p.voiceMeshKey&&send(p.control,{t:'voice-mesh-nearby',rows},48000))p.voiceMeshKey=key;
   }
 }
 function meshMessage(p,m){
   if(!p.ready||!p.voiceMesh)return;
   if(!host){
     if(m.t==='voice-mesh-nearby')mesh?.roster(m.rows);
     else if(m.t==='voice-mesh-signal')void mesh?.signal(m);
     return;
   }
   if(m.t!=='voice-mesh-signal'&&m.t!=='voice-mesh-failed')return;
   const other=peers.get(m.id);
   if(!p.voiceWants||!other?.voiceWants||!other.voiceMesh||!healthyPeer(p)||!healthyPeer(other)||other===p)return;
   const key=pairKey(p.id,other.id),edge=guestEdges.get(key);
   if(!edge||edge.token!==m.token)return;
   if(m.t==='voice-mesh-failed'){guestEdges.delete(key);edgeRetry.set(key,performance.now()+8000);updateMesh(performance.now());return;}
   const type=p.id<other.id?'offer':'answer',d=voiceDescription(m.d,type);
   if(!d||edge[type]||type==='answer'&&!edge.offer)return;
   if(send(other.control,{t:m.t,id:p.id,token:edge.token,d},48000))edge[type]=true;
 }
 const voice=createRoomVoice({
   peers:function*(){yield* peers.values();if(mesh)yield* mesh.peers.values();},
   send:(p,v)=>p.mesh||send(p.control,{t:'voice-listen',v},16000),
   onEnabled:on=>mesh?.set(on),
   capture:globalThis.isSecureContext&&globalThis.navigator?.mediaDevices?.getUserMedia?
     ()=>navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true},video:false}):null,
   makeAudio:createVoiceOutput,
   levelFor:p=>proximityGain(ownVoicePose,avatars.get(p.id),performance.now()),
   active:()=>!document.hidden&&document.hasFocus()
 });
 const statsTimer=setInterval(()=>{void readLinks();voice.syncAll();updateMesh(performance.now());},1200);
 function close(reason='',notify=true,retryable=false){
   if(closed)return;closed=true;clearInterval(statsTimer);clearTimeout(joinTimer);assets.close();voice.close();mesh?.close();guestEdges.clear();edgeRetry.clear();
   for(const p of peers.values())p.pc.close();peers.clear();avatars.clear();appearances.clear();swings.clear();histories.clear();equipment.clear();roomMarks.clear();
   if(notify)void rpc('leave',{},true).catch(()=>{});
   hooks.close(reason,{retryable});
 }
 const reliable=(p,m)=>{
   if(!p)return false;
   if(send(p.control,m,512000))return true;
   if(p.control?.readyState!=='open'||p.control.bufferedAmount>512000)p.pc.close();return false;
 };
 function updateParty(v){
   const next=readPartyState(v,info.member);if(!next)return;
   if(!next.members.length||!ownParty.members.some(id=>next.members.includes(id)&&id!==info.member))partyChat=[];
   const beaconChanged=JSON.stringify(next.beacon)!==JSON.stringify(ownParty.beacon);
   ownParty=next;if(beaconChanged)hooks.waypoints?.();
 }
 function syncParty(){
   if(!host||closed)return;
   const me=partyBook.state(info.member);
   if(JSON.stringify(me)!==JSON.stringify(ownParty))updateParty(me);
   for(const p of peers.values())if(p.ready&&p.partyLab){
     const v=partyBook.state(p.id),k=JSON.stringify(v);
     if(p.partySnapshot!==k&&reliable(p,{t:'party-state',v}))p.partySnapshot=k;
   }
 }
 function addPartyChat(m){
   if(!ownParty.members.includes(m.id)||typeof m.name!=='string'||typeof m.text!=='string'||m.text.length>180)return;
   partyChat.push({id:m.id,name:clean(m.name).slice(0,32),text:m.text});
   if(partyChat.length>12)partyChat.shift();
 }
 function partyAct(id,v){
   const p=peers.get(id),origin=id===info.member?partyOrigin:performance.now()-(p?.poseAt??-Infinity)<1500?p?.pose:null;
   const r=partyBook.act(id,v,origin);
   if(r.changed)syncParty();
   if(r.chat){
     const msg={t:'party-chat',id,name:id===info.member?info.name:peers.get(id)?.name,text:r.chat.text};
     for(const member of r.chat.members){
       if(member===info.member)addPartyChat(msg);
       else if(peers.get(member)?.ready&&peers.get(member)?.partyLab)reliable(peers.get(member),msg);
     }
   }
   return r.changed||!!r.chat;
 }
 const broadcast=m=>{for(const p of peers.values())if(p.ready)reliable(p,m);};
 function sendVehicle(p){
   if(p.warpSendAfter&&performance.now()<p.warpSendAfter)return false;
   p.warpSendAfter=0;
   const v=hooks.vehicleLayout?.();
   if(!p.vehicleV1||(p.vehicleRevision??0)===(v?.rev??0))return true;
   if(!v){if(!reliable(p,{t:'vehicle-off',v:p.vehicleV4?hooks.vehicleLanding?.(p.id,p.vehicleRevision):undefined}))return false;p.vehicleRevision=0;return true;}
   const delta=p.vehicleV5?hooks.vehicleDelta?.():null;
   if(delta&&delta.from===p.vehicleRevision&&delta.to===v.rev){
     if(!reliable(p,{t:'vehicle-delta',v:delta}))return false;
     p.vehicleRevision=v.rev;return true;
   }
   const {cells,...head}=v;
   const arrival=p.vehicleV5?hooks.vehicleArrival?.(p.id,v.rev):null;
   if(arrival)head.arrival=arrival;
   if(!reliable(p,{t:'vehicle-head',v:head,n:cells.length}))return false;
   for(let i=0;i<cells.length;i+=60)if(!reliable(p,{t:'vehicle-cells',v:cells.slice(i,i+60)}))return false;
   p.vehicleRevision=v.rev;return true;
 }
 function deliverChat(author,text){hooks.chat({author,text});}
 function recordMarks(id,owner,rows){
   if(rows.length)roomMarks.set(id,{owner,rows});else roomMarks.delete(id);
   hooks.waypoints?.();
 }
 function recordPose(id,next,name,now,seq){
   const history=histories.get(id)??[],last=history.at(-1);
   if(Number.isSafeInteger(seq)&&last?.seq===seq)return;
   if(last&&(now-last.at>650||Math.hypot(next.x-last.x,next.y-last.y,next.z-last.z)>8))history.length=0;
   history.push({...next,name,at:now,seq});if(history.length>8)history.shift();
   histories.set(id,history);avatars.set(id,history.at(-1));
 }
 function receive(p,channel,event){
   if(typeof event.data!=='string'||event.data.length>(channel==='motion'?(host?800:(info.capacity>4?12288:4096)):(host?17000:12000)))return;
   let m;try{m=JSON.parse(event.data);}catch{return;}
   if(!m||typeof m.t!=='string'||channel!=='motion'&&event.data.length>12000&&m.t!=='vehicle-action')return;
   const now=performance.now();
   if(channel==='motion'){
     if(!p.ready)return;
     if(m.t==='net-quality'){if(m.loss===null||number(m.loss,0,100)){p.remoteLoss=m.loss;p.feedbackAt=now;}return;}
     if(m.t!=='pose')return;
     p.loss.receive(m.n);
     if(host){
       if(now-p.poseAt<34||Number.isSafeInteger(m.n)&&m.n<=p.poseSeq)return;
       const next=pose(m.v);if(!next)return;
       const relocation=p.vehicleRelocation;
       if(relocation){
         if(now<relocation.until&&Math.hypot(next.x-relocation.x,next.y-relocation.y,next.z-relocation.z)>6)return;
         p.vehicleRelocation=null;
       }
       // Reject large position jumps by guests; the host may still fly or teleport.
       const old=p.pose,spawn=old??{x:7.5,z:.5};
       const limit=old?Math.min(160,8+Math.max(0,now-p.poseAt)*.033):48;
       if(Math.hypot(next.x-spawn.x,next.z-spawn.z)>limit||old&&Math.abs(next.y-old.y)>limit)return;
       p.poseAt=now;p.pose=next;if(Number.isSafeInteger(m.n))p.poseSeq=m.n;
       recordPose(p.id,next,p.name,now,m.n);
       if(p.vehicleV1)hooks.vehicleInput?.(p.id,m.r,now);
     }else{
       if(!Array.isArray(m.v)||m.v.length>info.capacity)return;
       if(Number.isSafeInteger(m.n)){if(m.n<=lastHostSeq)return;lastHostSeq=m.n;}
       if(m.r!==undefined)hooks.vehicleMotion?.(m.r);
       if(typeof m.clock==='number'&&Number.isFinite(m.clock))hooks.clock?.(m.clock,m.clockGrowth);
       if(Array.isArray(m.night)&&m.night.length<=8)hooks.nightMobs?.(m.night);
     if(Array.isArray(m.combatShots)&&m.combatShots.length<=24)hooks.combatShots?.(m.combatShots);
       if(Array.isArray(m.wild)&&m.wild.length<=Math.max(21,info.capacity*5))hooks.roomWildlife?.(m.wild);
       const present=new Set();
       for(const row of m.v){
         if(!Array.isArray(row)||row[0]===info.member||!roomId(row[0]))continue;
         const next=pose(row[2]);if(next){present.add(row[0]);recordPose(row[0],next,clean(row[1]).slice(0,32),now,row[3]);}
       }
       for(const id of avatars.keys())if(!present.has(id)){avatars.delete(id);histories.delete(id);swings.delete(id);}
     }
     return;
   }
   if(m.t==='craft-display'){
     if(host&&p.ready&&(m.v===null||isStationDisplay(m.v,'craft'))&&now-(p.craftDisplayAt??-Infinity)>=95){p.craftDisplayAt=now;hooks.craftDisplay?.(p,m.v);}
     return;
   }
   if(m.t==='station-displays'){
     if(!host&&ready&&p.id===info.host&&Array.isArray(m.v)&&m.v.length<=STATION_VIEW_LIMIT&&m.v.every(row=>isStationDisplay(row)))hooks.stationDisplays?.(m.v);
     return;
   }
   if(m.t==='room-routes'){
     if(!host&&p.id===info.host&&p.ready&&p.routeRoster){
       const rows=readRoomRoutes(m.rows,info.host,info.capacity);
       if(rows){hostRoutes=rows;hostRoutesAt=now;report();}
     }
     return;
   }
   if(m.t.startsWith('voice-mesh-')){meshMessage(p,m);return;}
   if(m.t==='voice-listen'){
     if(p.voiceCap&&typeof m.v==='boolean'&&p.voiceWants!==m.v){
       p.voiceWants=m.v;voice.sync(p);updateMesh(now);if(!voice.status().listeners)voice.release();
     }
     return;
   }
   if(m.t==='net-cap'){
     if(m.voiceMesh===1)p.voiceMesh=true;
     if(m.routeRoster===1)p.routeRoster=true;
     if(m.voiceProximity===1){p.voiceCap=true;voice.sync(p);}
     if(m.recovery===1)p.canRestart=true;
     if(m.terrain==='wide-lava-1')p.wideTerrain=true;
     if(m.continents===1)p.continents=true;
     if(m.skyRuins===1||m.skyRuins===2)p.skyRuins=true;
     if(m.skyRuins===2)p.skyRuinsRare=true;
     if(m.cavernLab===1||m.cavernLab===2)p.cavernLab=true;
     if(m.cavernLab===2)p.cavernMouths=true;
      if(m.cavernVaried===1)p.cavernVaried=true;
      if(m.height1024===1)p.height1024=true;
      if(m.mountain512===1)p.mountain512=true;
      if(m.mountainRanges===1)p.mountainRanges=true;
   if(m.frontierTerrain===1)p.frontierTerrain=true;
     if(m.partyLab===1)p.partyLab=true;
     if(m.vehicle>=1)p.vehicleV1=true;
     if(m.vehicle>=2)p.vehicleV2=true;
     if(m.vehicle>=3)p.vehicleV3=true;
     if(m.vehicle>=4)p.vehicleV4=true;
     if(m.vehicle>=5)p.vehicleV5=true;
     if(m.vehicle>=8)p.vehicleV8=true;
     if(m.vehicle>=9)p.vehicleV9=true;
     if(host)p.sendWorld?.();
     return;
   }
   if(m.t==='party-action'){
     if(host&&p.ready&&p.partyLab&&now-(p.partyAt??-Infinity)>=260){p.partyAt=now;partyAct(p.id,m.v);}
     return;
   }
   if(!host&&ready&&p.id===info.host&&p.partyLab){
     if(m.t==='party-state'){updateParty(m.v);return;}
     if(m.t==='party-chat'){addPartyChat(m);return;}
   }
   if(host){
     if(!p.ready)return;
     if(m.t==='vehicle-refresh'&&p.vehicleV5){
       if(now-(p.vehicleRefreshAt??-Infinity)>1200){p.vehicleRefreshAt=now;p.vehicleRevision=0;sendVehicle(p);}return;
     }
     if(m.t==='vehicle-action'){
       const home=Array.isArray(m.v)&&['home','cancelHome'].includes(m.v[0]);
       const at=home?(m.v[0]==='cancelHome'?'vehicleCancelAt':'vehicleHomeAt'):'vehicleActionAt';
       if(p.vehicleV1&&p.pose&&now-p.poseAt<1200&&now-(p[at]??-Infinity)>(home?600:160)){
         p[at]=now;hooks.vehicleAction?.({...p.pose,id:p.id},m.v,text=>reliable(p,{t:'notice',text:clean(text)}));
       }return;
     }
     if(m.t==='core-key'){
       if(!p.coreKeyReceived&&Array.isArray(m.v)&&m.v.length===2&&corePublic(m.v[0])&&typeof m.v[1]==='string'&&/^[a-f0-9]{128}$/.test(m.v[1])&&globalThis.crypto?.subtle){
         p.coreKeyReceived=true;
         const [pub,sig]=m.v,key=hooks.worldConfig?.().worldKey;
         if(key)void crypto.subtle.importKey('raw',unhex(pub),coreCurve,false,['verify'])
           .then(publicKey=>crypto.subtle.verify(coreHash,publicKey,unhex(sig),coreProof(info,p.id,key)))
           .then(valid=>{if(valid&&!closed&&peers.get(p.id)===p){p.warpIdentity=pub;hooks.coreIdentity?.(p.id,pub);}}).catch(()=>{});
       }
       return;
     }
     if(m.t==='swing'){
       if((m.v==='break'||m.v==='place')&&now-p.swingAt>=90){p.swingAt=now;swings.set(p.id,{kind:m.v,at:now});broadcast({t:'swing',id:p.id,v:m.v});}
       return;
     }
     if(m.t==='waypoints'){
       if(now-p.markWindow>=1000){p.markWindow=now;p.markCount=0;}
       if(++p.markCount>32)return;
       const rows=sanitizeRoomWaypoints(m.v);if(!rows)return;
       recordMarks(p.id,p.name,rows);
       broadcast({t:'waypoints',id:p.id,owner:p.name,v:rows});
       return;
     }
     if(m.t==='equipment'){

       if(now-p.equipWindow>=1000){p.equipWindow=now;p.equipCount=0;}
       if(++p.equipCount>24)return;
       const v=sanitizeEquipment(m.v,hooks.isKnownItem);
       if(v&&!sameEquipment(equipment.get(p.id),v)){
         equipment.set(p.id,v);
         broadcast({t:'equipment',id:p.id,v});
       }
       return;
     }
     if(m.t==='appearance'){
       if(now-p.appearanceWindow>1000){p.appearanceWindow=now;p.appearanceCount=0;}
       if(++p.appearanceCount>16)return;
       const next=sanitizeAppearance(m.v);
       const previous=appearances.get(p.id);
       if(next&&(!previous||next.revision>previous.revision)){
         appearances.set(p.id,next);broadcast({t:'appearance',id:p.id,v:next});
       }
       return;
     }
     if(m.t==='survival-edit'){
       if(!Number.isSafeInteger(m.n)||m.n<=0||m.n<=p.survivalSeq)return;
       p.survivalSeq=m.n;
       p.editTokens=Math.min(4,p.editTokens+(now-p.editAt)*.012);p.editAt=now;
       let result=null;
       const stationClose=Array.isArray(m.v)&&m.v.length===8&&m.v[0]==='station'&&m.v[4]==='close';
       if(stationClose)result=hooks.requestEdit({id:p.id,name:p.name,identity:p.warpIdentity},m.v)||null;
       else if(p.pose&&now-p.poseAt<2000&&p.editTokens>=1&&(hooks.worldConfig?.().mode==='survival'||['station','beaconWarp'].includes(m.v?.[0]))){
         p.editTokens--;
         result=hooks.requestEdit({...p.pose,id:p.id,name:p.name,identity:p.warpIdentity},m.v,text=>reliable(p,{t:'notice',text:clean(text)}))||null;
       }
       reliable(p,{t:'edit-result',n:m.n,result});return;
     }
     if(m.t==='edit'&&p.pose&&now-p.poseAt<2000&&hooks.worldConfig?.().mode!=='survival'){
       p.editTokens=Math.min(4,p.editTokens+(now-p.editAt)*.012);p.editAt=now;
       if(p.editTokens>=1){p.editTokens--;hooks.requestEdit({...p.pose,id:p.id,name:p.name},m.v,text=>reliable(p,{t:'notice',text:clean(text)}));}
     }else if(m.t==='chat'&&now-p.chatAt>=650){
       const text=clean(m.text);if(!text)return;
       p.chatAt=now;deliverChat(p.name,text);broadcast({t:'chat',author:p.name,text});
     }
     return;
   }
   if(ready&&m.t==='vehicle-warp-cue'&&p.id===info.host){hooks.vehicleWarpCue?.(m.v);return;}
   if(ready&&m.t==='vehicle-delta'){
     if(m.v?.from===vehicleRevision&&hooks.applyVehicleDelta?.(m.v))vehicleRevision=m.v.to;
     else reliable(p,{t:'vehicle-refresh'});
     return;
   }
   if(ready&&m.t==='vehicle-head'){
     if(Number.isInteger(m.n)&&m.n>=1&&m.n<=MAX_VEHICLE_BLOCKS&&m.v&&Number.isSafeInteger(m.v.rev)&&m.v.rev>vehicleRevision)
       vehicleDraft={...m.v,n:m.n,cells:[]};
     return;
   }
   if(ready&&m.t==='vehicle-cells'){
     if(vehicleDraft&&Array.isArray(m.v)&&m.v.length&&m.v.length<=60&&vehicleDraft.cells.length+m.v.length<=vehicleDraft.n){
       vehicleDraft.cells.push(...m.v);
       if(vehicleDraft.cells.length===vehicleDraft.n){
         if(hooks.applyVehicle?.(vehicleDraft)!==false)vehicleRevision=vehicleDraft.rev;
         vehicleDraft=null;
       }
     }return;
   }
   if(ready&&m.t==='vehicle-off'){vehicleDraft=null;hooks.applyVehicle?.(null,m.v);return;}
   if(m.t==='swing'&&ready&&roomId(m.id)&&m.id!==info.member&&avatars.has(m.id)&&(m.v==='break'||m.v==='place')){
     swings.set(m.id,{kind:m.v,at:now});
   }else if(m.t==='appearance'&&ready&&roomId(m.id)&&m.id!==info.member){
     const next=sanitizeAppearance(m.v),previous=appearances.get(m.id);
     if(next&&(appearances.size<4||previous)&&(!previous||next.revision>previous.revision))appearances.set(m.id,next);
   }else if(m.t==='equipment'&&ready&&roomId(m.id)&&m.id!==info.member){
     const v=sanitizeEquipment(m.v,hooks.isKnownItem);
     if(v&&(equipment.has(m.id)||equipment.size<4))equipment.set(m.id,v);
   }else if(m.t==='waypoints'&&ready&&roomId(m.id)&&m.id!==info.member&&(roomMarks.has(m.id)||roomMarks.size<3)){
     const rows=sanitizeRoomWaypoints(m.v);if(rows)recordMarks(m.id,clean(m.owner).slice(0,32)||'Player',rows);
   }else if(m.t==='departure'&&ready&&roomId(m.id)&&m.id!==info.host){
     appearances.delete(m.id);avatars.delete(m.id);histories.delete(m.id);swings.delete(m.id);equipment.delete(m.id);if(roomMarks.delete(m.id))hooks.waypoints?.();
   }else if(m.t==='begin'&&!ready&&snapshot===null&&Number.isInteger(m.n)&&m.n>=0&&m.n<=ROOM_EDIT_LIMIT){
     if(expandedTerrain(m.world?.generation)&&m.world.terrainSchema!==(m.world.generation===FRONTIER_TERRAIN?12:m.world.generation===DEFAULT_TERRAIN?11:m.world.generation===LEGACY_LOW_TERRAIN?10:9)){close('This terrain needs an updated client.',true);return;}
     if(m.world?.generation==='cavern-lab-v3'&&m.world.terrainSchema!==8){close('Varied Caves needs the same Wildgrid version.',true);return;}
      if(m.world?.generation==='cavern-lab-v2'&&m.world.terrainSchema!==7){close('Cavern Lab: Open Caves needs the same Lab build.',true);return;}
     if(m.world?.generation==='cavern-lab-v1'&&m.world.terrainSchema!==6){close('Cavern Lab needs the same Lab build.',true);return;}
     if((m.world?.generation==='sky-ruins-v2'&&m.world.terrainSchema!==5||m.world?.generation==='sky-ruins-v1'&&m.world.terrainSchema!==4)){close('Sky Ruins requires both games to be up to date.',true);return;}
     if(m.world?.generation==='continents-v1'&&m.world.terrainSchema!==3){close('This Continents world requires both games to be up to date.',true);return;}
     if(m.world?.generation==='wide-regions-v1'&&m.world.terrainSchema!==2){close('The host is using an older Wide Regions build. Refresh both games.',true);return;}
     if(m.world&&!(m.world.seed===null||typeof m.world.seed==='string'&&m.world.seed.length<=96))return;
     const ac=m.world?.anchors??0;
     if(!Number.isInteger(ac)||ac<0||ac>ROOM_EDIT_LIMIT)return;
     snapshot={rows:[],n:m.n,seed:m.world?m.world.seed:info.seed,generation:[FRONTIER_TERRAIN,DEFAULT_TERRAIN,LEGACY_LOW_TERRAIN,LEGACY_TALL_TERRAIN,FLAT_TERRAIN,LEGACY_FLAT_TERRAIN,'wide-regions-v1','continents-v1','sky-ruins-v1','sky-ruins-v2','cavern-lab-v1','cavern-lab-v2','cavern-lab-v3'].includes(m.world?.generation)?m.world.generation:null,anchors:[],ac,mode:m.world?.mode==='survival'?'survival':'creative', worldKey:/^[a-f0-9]{32}$/.test(m.world?.worldKey??'')?m.world.worldKey:null};
   }else if(m.t==='anchors'&&snapshot&&Array.isArray(m.v)&&m.v.length<=100&&snapshot.anchors.length+m.v.length<=snapshot.ac&&m.v.every(a=>typeof a==='string'&&/^-?\d{1,6},-?\d{1,6}$/.test(a)))snapshot.anchors.push(...m.v);
   else if(m.t==='rows'&&snapshot&&Array.isArray(m.v)&&m.v.length<=100&&snapshot.rows.length+m.v.length<=snapshot.n)snapshot.rows.push(...m.v);
   else if(m.t==='end'&&snapshot&&snapshot.rows.length===snapshot.n&&snapshot.anchors.length===snapshot.ac){
     const {rows,seed,generation,anchors,mode,worldKey}=snapshot;snapshot=null;p.ready=ready=true;connectedOnce=true;p.netStatus='connected';clearTimeout(joinTimer);
     void coreCredential(worldKey,info).then(v=>{if(v&&!closed)reliable(p,{t:'core-key',v});}).catch(()=>{});
     hooks.start(room,{seed,generation,anchors,rows,mode,worldKey});report();
   }else if(m.t==='edit'&&ready&&Array.isArray(m.v)&&m.v.length<=4)hooks.apply(m.v);
   else if(m.t==='vehicle-edits'&&ready&&Array.isArray(m.v)&&m.v.length<=60)hooks.apply(m.v);
   else if(m.t==='break-fx'&&ready)hooks.debris?.(m.v);
   else if(m.t==='night-hit'&&ready&&p.id===info.host)hooks.nightHit?.(m.v);
   else if(m.t==='projectile-hit'&&ready&&!host&&p.id===info.host)hooks.projectileHit?.(m.v);
   else if(m.t==='edit-result'&&ready&&p.id===info.host&&Number.isSafeInteger(m.n))hooks.editResult?.(m.n,m.result);
   else if(m.t==='core-marks'&&ready&&p.id===info.host&&Array.isArray(m.v)&&m.v.length<=256&&
     m.v.every(row=>Array.isArray(row)&&row.length===3&&row.every(Number.isSafeInteger)&&Math.abs(row[0])<=999980&&row[1]>0&&row[1]<=WORLD_CEILING&&Math.abs(row[2])<=999980)){
     hooks.coreMarks?.(m.v);
   }
   else if(m.t==='notice'&&ready&&p.id===info.host){const text=clean(m.text);if(text)hooks.notice?.(text);}
   else if(m.t==='chat'&&ready){const text=clean(m.text);if(text)deliverChat(clean(m.author).slice(0,32),text);}
 }
 function wires(p,ch){
   const kind=ch.label;
   if(kind==='assets'){if(p.assets)ch.close();else assets.install(p,ch);return;}
   if(!['world','motion'].includes(kind)||p[kind==='world'?'control':'motion']){ch.close();return;}
   p[kind==='world'?'control':'motion']=ch;
   ch.onmessage=e=>receive(p,kind,e);

   if(kind==='world'){
     ch.onerror=()=>p.pc.close();
     p.sendWorld=()=>{
       if(!host||p.ready||closed||ch.readyState!=='open')return;
       const config=hooks.worldConfig?.(),anchors=config?.anchors??[];
       if((config?.generation===FRONTIER_TERRAIN&&!p.frontierTerrain||config?.generation===DEFAULT_TERRAIN&&!p.mountainRanges||config?.generation===LEGACY_LOW_TERRAIN&&!p.mountain512||expandedTerrain(config?.generation)&&!p.height1024)||config?.generation==='wide-regions-v1'&&!p.wideTerrain||config?.generation==='continents-v1'&&!p.continents||config?.generation==='sky-ruins-v1'&&!p.skyRuins||config?.generation==='sky-ruins-v2'&&!p.skyRuinsRare||config?.generation==='cavern-lab-v1'&&!p.cavernLab||config?.generation==='cavern-lab-v2'&&!p.cavernMouths||config?.generation==='cavern-lab-v3'&&!p.cavernVaried)return;
       if(hooks.vehicleLayout?.()&&!(hooks.vehicleLayout().cells.length>2048?p.vehicleV4:hooks.vehicleLayout().hull?.length?p.vehicleV2:p.vehicleV3))return;
       const rows=hooks.snapshot();
       if(rows.length>ROOM_EDIT_LIMIT||rows.length>8192&&!p.vehicleV4||rows.length>4096&&!p.vehicleV2){p.pc.close();return;}
       if(anchors.length>ROOM_EDIT_LIMIT){p.pc.close();return;}
       if(!reliable(p,{t:'begin',n:rows.length,...(config?{world:{seed:config.seed,generation:config.generation,terrainSchema:config.generation===FRONTIER_TERRAIN?12:config.generation===DEFAULT_TERRAIN?11:config.generation===LEGACY_LOW_TERRAIN?10:expandedTerrain(config.generation)?9:config.generation==='cavern-lab-v3'?8:config.generation==='cavern-lab-v2'?7:config.generation==='cavern-lab-v1'?6:config.generation==='sky-ruins-v2'?5:config.generation==='sky-ruins-v1'?4:config.generation==='continents-v1'?3:2,anchors:anchors.length,mode:config.mode,worldKey:config.worldKey}}:{})}))return;
       for(let i=0;i<anchors.length;i+=100)if(!reliable(p,{t:'anchors',v:anchors.slice(i,i+100)}))return;
       for(let i=0;i<rows.length;i+=100)if(!reliable(p,{t:'rows',v:rows.slice(i,i+100)}))return;
       if(!reliable(p,{t:'end'}))return;
       p.ready=true;p.netStatus='connected';sendVehicle(p);
       if(appearance.revision)reliable(p,{t:'appearance',id:info.member,v:appearance});
       for(const [id,v] of appearances)if(id!==p.id)reliable(p,{t:'appearance',id,v});
       if(ownMarks.length)reliable(p,{t:'waypoints',id:info.member,owner:info.name,v:ownMarks});
       for(const [id,marks] of roomMarks)if(id!==p.id)reliable(p,{t:'waypoints',id,owner:marks.owner,v:marks.rows});
       if(ownEquipment.some(Boolean))reliable(p,{t:'equipment',id:info.member,v:ownEquipment});
       for(const [id,v] of equipment)if(id!==p.id&&v.some(Boolean))reliable(p,{t:'equipment',id,v});
       report();
     };
     ch.onopen=()=>{
       p.netStatus='syncing';void readLinks();report();
       reliable(p,{t:'net-cap',recovery:info.recoveryProtocol===1?1:0,terrain:'wide-lava-1',continents:1,skyRuins:2,cavernLab:2,cavernVaried:1,height1024:1,mountain512:1,mountainRanges:1,frontierTerrain:1,partyLab:1,voiceProximity:1,voiceMesh:1,routeRoster:1,vehicle:9});
       if(!host)return;
       p.sendWorld();
       const gen=hooks.worldConfig?.()?.generation;
       if((gen===FRONTIER_TERRAIN&&!p.frontierTerrain||gen===DEFAULT_TERRAIN&&!p.mountainRanges||gen===LEGACY_LOW_TERRAIN&&!p.mountain512||expandedTerrain(gen)&&!p.height1024)||gen==='wide-regions-v1'&&!p.wideTerrain||gen==='continents-v1'&&!p.continents||gen==='sky-ruins-v1'&&!p.skyRuins||gen==='sky-ruins-v2'&&!p.skyRuinsRare||gen==='cavern-lab-v1'&&!p.cavernLab||gen==='cavern-lab-v2'&&!p.cavernMouths||gen==='cavern-lab-v3'&&!p.cavernVaried||hooks.vehicleLayout?.()&&!(hooks.vehicleLayout().cells.length>2048?p.vehicleV4:hooks.vehicleLayout().hull?.length?p.vehicleV2:p.vehicleV3)){
         // Do not let older guests edit against a different base terrain.
         setTimeout(()=>{if(peers.get(p.id)===p&&!p.ready)p.pc.close();},5000);
       }
     };
     ch.onclose=()=>drop(p);
   }
 }
 function drop(p){
   if(peers.get(p.id)!==p)return;
   peers.delete(p.id);voice.remove(p);updateMesh(performance.now());avatars.delete(p.id);appearances.delete(p.id);histories.delete(p.id);swings.delete(p.id);equipment.delete(p.id);if(roomMarks.delete(p.id))hooks.waypoints?.();p.pc.close();
   if(host&&!closed){hooks.releaseCoreIdentity?.(p.id);assets.drop(p.id);if(p.ready)broadcast({t:'departure',id:p.id});partyBook.leave(p.id);syncParty();syncRoomRoutes();report();}
   if(!host&&!closed){
     clearTimeout(joinTimer);snapshot=null;
     if(!connectedOnce&&attempt<ATTEMPTS){joinTimer=setTimeout(joinAttempt,400);report();}
     else close((connectedOnce?'Host connection lost. ':'Direct connection timed out. ')+help,true,true);
   }
 }
 function peer(id,name,negotiation,extra=[]){
   const pc=new RTCPeerConnection(iceOptions(extra));
   const p={id,name,pc,negotiation,turn:extra.length>0,loss:motionLoss(),stats:null,netStatus:'connecting',ready:false,interval:52,healthy:0,feedbackAt:-Infinity,motionAt:-Infinity,motionSeq:0,recoveryAt:null,disconnectSince:null,canRestart:false,pose:null,poseAt:-Infinity,poseSeq:-1,survivalSeq:0,swingAt:-Infinity,editAt:0,editTokens:4,chatAt:-Infinity,appearanceWindow:-Infinity,appearanceCount:0,equipWindow:-Infinity,equipCount:0,markWindow:-Infinity,markCount:0,created:Date.now()};
   peers.set(id,p);
   pc.addEventListener('track',e=>{if(peers.get(id)===p)voice.audio(p,e);});
   pc.ondatachannel=e=>wires(p,e.channel);
   pc.onconnectionstatechange=()=>{
     if(peers.get(id)!==p)return;
     const state=pc.connectionState;p.netStatus=state==='connected'?(p.ready?'connected':'syncing'):state;
     if(['disconnected','failed'].includes(state)){voice.release();p.disconnectSince??=Date.now();p.stats=null;}
     else if(state==='connected'&&!p.restartPending)clearRecovery(p);
     if(state==='closed'||state==='failed'&&(!p.ready||!p.canRestart||lobbyRetired))drop(p);
     else {checkRecovery(p);report();}
   };
   if(!host&&pc.addTransceiver)try{p.voiceTransceiver=pc.addTransceiver('audio',{direction:'sendrecv'});}catch{}
   return p;
 }
 function clearRecovery(p){
   p.recoveryAt=null;p.disconnectSince=null;p.restartCount=0;p.restartSentAt=0;
   p.netStatus=p.ready?'connected':'syncing';
 }
 function checkRecovery(p){
   if(closed||!p.ready)return;
   const now=Date.now(),state=p.pc.connectionState;
   if(state==='closed'){drop(p);return;}
   if(!['failed','disconnected'].includes(state)&&p.recoveryAt==null)return;
   p.disconnectSince??=now;
   if(now-p.disconnectSince>=(p.canRestart&&!lobbyRetired?RECOVERY_LIMIT:9000)){drop(p);return;}
   if(!p.canRestart||lobbyRetired||now-p.disconnectSince<RECOVERY_GRACE&&state!=='failed')return;
   p.recoveryAt??=now;
   if(host||p.gathering)return;
   if(p.restartPending){
     if(p.restartOffer&&now-p.restartSentAt>=5500)sendRestart(p);
     return;
   }
   if(p.restartCount>=2||now-(p.restartSentAt??0)<5500||p.pc.signalingState!=='stable')return;
   p.gathering=true;p.restartPending=true;p.restartCount=(p.restartCount??0)+1;p.restartSentAt=now;
   const seq=++sequence;p.negotiation=seq;
   void (async()=>{
     try{
       const extra=await getTurn();
       if(closed||peers.get(p.id)!==p||p.negotiation!==seq)return;
       if(extra.length){p.turn=true;p.pc.setConfiguration(iceOptions(extra));}
       const description=await gather(p.pc,await p.pc.createOffer({iceRestart:true}));
       if(closed||peers.get(p.id)!==p||p.negotiation!==seq)return;
       p.restartOffer={...description,attempt:seq,restart:true,turn:p.turn};sendRestart(p);
     }catch{p.restartPending=false;}finally{p.gathering=false;}
   })();
 }
 function sendRestart(p){
   p.restartSentAt=Date.now();
   void rpc('signal',{to:p.id,description:p.restartOffer}).catch(()=>{});
 }
 function sendPose(p,now,value,limit){
   if(!p||now-p.motionAt<p.interval-1)return;
   if(send(p.motion,{...value,n:p.motionSeq+1},limit)){p.motionSeq++;p.motionAt=now;return true;}
 }
 async function handle(s){
   let handled;
   try{
     const desc=JSON.parse(s.content);
     if(host&&desc.type==='offer'){
       const old=peers.get(s.sender);
       if(desc.restart===true){
         if(!old?.ready||!old.canRestart||old.negotiation>desc.attempt)return;
         if(old.negotiation===desc.attempt){if(old.restartAnswer)void rpc('signal',{to:old.id,description:old.restartAnswer}).catch(()=>{});return;}
         old.negotiation=desc.attempt;old.restartAnswer=null;old.recoveryAt??=Date.now();
         try{
           if(desc.turn===true){
             const extra=await getTurn();
             if(closed||peers.get(old.id)!==old||old.negotiation!==desc.attempt)return;
             if(extra.length){old.turn=true;old.pc.setConfiguration(iceOptions(extra));}
           }
           await old.pc.setRemoteDescription(desc);
           const answer=await gather(old.pc,await old.pc.createAnswer());
           if(closed||peers.get(old.id)!==old||old.negotiation!==desc.attempt)return;
           old.restartAnswer={...answer,attempt:desc.attempt,restart:true};
           await rpc('signal',{to:old.id,description:old.restartAnswer});
           if(healthyPeer(old))clearRecovery(old);
         }catch{}report();return;
       }
       if(old&&old.negotiation>=desc.attempt)return;
       if(old)drop(old);
       const extra=desc.turn===true?await getTurn():[];
       if(closed||peers.get(s.sender)?.negotiation>=desc.attempt)return;
       const p=handled=peer(s.sender,s.name,desc.attempt,extra);
       await p.pc.setRemoteDescription(desc);
       const audio=p.pc.getTransceivers().find(t=>t.receiver.track.kind==='audio');
       if(audio){p.voiceTransceiver=audio;audio.direction='sendrecv';}
       const description=await gather(p.pc,await p.pc.createAnswer());
       if(!closed&&peers.get(p.id)===p)await rpc('signal',{to:p.id,description:{...description,attempt:p.negotiation}});
     }else if(!host&&s.sender===info.host&&desc.type==='answer'){
       const p=peers.get(info.host);
       if(p?.negotiation===desc.attempt&&p.pc.signalingState==='have-local-offer'){
         if(p.restartPending){
           if(desc.restart!==true)return;
           await p.pc.setRemoteDescription(desc);p.restartPending=false;p.restartOffer=null;
           if(healthyPeer(p))clearRecovery(p);report();
         }else{handled=p;await p.pc.setRemoteDescription(desc);}
       }
     }
   }catch{if(handled)drop(handled);}
 }
 async function poll(){
   while(!closed){
     try{
       const next=await rpc('poll');if(closed)return;
       members=next.players;
       for(const p of peers.values())if(!members.some(m=>m.id===p.id)||host&&!p.ready&&Date.now()-p.created>26000)drop(p);
       for(const s of next.signals)void handle(s);
       errors=0;report();
     }catch(e){
       if([401,404,410].includes(e.status)){
         if([...peers.values()].some(healthyPeer)){lobbyRetired=true;report();return;}
         close('The room has closed.',false,!host&&connectedOnce);return;
       }
       errors=Math.min(12,errors+1);report();
     }
     await pause(errors?Math.min(6000,750*2**Math.min(3,errors)):(host||!ready||[...peers.values()].some(p=>p.recoveryAt!=null)?750:2200));
   }
 }
 const room={...info,isHost:host,avatars,appearances,histories,swings,equipment,close,links,
   voice,
   roomRouteSummary,
   roster(){return rosterRows({me:{id:info.member,name:info.name},host:info.host,members,avatars,links:links(),routes:roomRoutes(),now:performance.now()});},
   partyStatus(){return {enabled:host||!!peers.get(info.host)?.partyLab,...ownParty,chat:partyChat.slice()};},
   partyAction(v){
     if(closed||!ready||performance.now()-lastPartyAt<260)return false;
     lastPartyAt=performance.now();
     return host?partyAct(info.member,v):peers.get(info.host)?.partyLab===true&&reliable(peers.get(info.host),{t:'party-action',v});
   },
   members(){return [{id:info.member,name:info.name},...[...peers.values()].filter(p=>p.ready).map(p=>({id:p.id,name:p.name}))];},
   warpSupported(){return host&&[...peers.values()].every(p=>!p.ready||p.vehicleV9);},
   publishWarpCue(v){if(host&&!closed)broadcast({t:'vehicle-warp-cue',v});},
   repairSupported(){return host&&[...peers.values()].every(p=>!p.ready||p.vehicleV5);},
   relocateVehicleRiders(landings,stagger=0){
     if(!host||closed)return;
     let slot=0;
     for(const [id,at] of landings){
       const p=peers.get(id);if(!p?.ready||!p.pose)continue;
       const [x,y,z]=at,now=performance.now();p.pose={...p.pose,x,y,z,moving:false};p.poseAt=now;
       if(stagger>0)p.warpSendAfter=now+Math.min(900,slot++*stagger);
       p.vehicleRelocation={x,y,z,until:now+2000};histories.delete(id);recordPose(id,p.pose,p.name,now);
     }
   },
   vehicleSupported(n=2048){return host&&[...peers.values()].every(p=>!p.ready||(n>2048?p.vehicleV4:p.vehicleV3));},
   vehicleAction(v){return !host&&ready&&!closed&&reliable(peers.get(info.host),{t:'vehicle-action',v});},
   sendCraftDisplay(v){return !host&&ready&&!closed&&reliable(peers.get(info.host),{t:'craft-display',v});},
   sendStationDisplays(visible){
     if(!host||closed)return;
     for(const p of peers.values()){
       if(!p.ready)continue;
       const v=visible(p.pose).slice(0,STATION_VIEW_LIMIT),key=JSON.stringify(v);
       if((p.stationDisplaySnapshot??'[]')!==key&&reliable(p,{t:'station-displays',v}))p.stationDisplaySnapshot=key;
     }
   },
   sendCoreMarks(owned){
     if(!host||closed)return;
     for(const p of peers.values()){
       if(!p.ready)continue;
       const rows=owned(p.id).slice(0,256),key=JSON.stringify(rows);
       if(p.coreMarkSnapshot===key)continue;
       if(reliable(p,{t:'core-marks',v:rows}))p.coreMarkSnapshot=key;
     }
   },
   swing(kind){if(!ready||closed)return;
     if(host)broadcast({t:'swing',id:info.member,v:kind});
     else reliable(peers.get(info.host),{t:'swing',v:kind});
   },
   uploadWait(){return Math.max(0,ROOM_UPLOAD_COOLDOWN-(performance.now()-uploadAt));},
   async uploadModel(file,signal){
     const format=file?.name?.toLowerCase().split('.').at(-1);
     if(closed||!ready)throw Error('Join a room before sharing a file.');
     if(uploading||room.uploadWait()>0)throw Error('Wait 5 seconds between shared model uploads.');
     if(!['cpmproject','cpmmodel'].includes(format)||!file.size||file.size>ROOM_UPLOAD_LIMIT)throw Error('Choose a CPM file up to 8 MiB.');
     uploading=true;uploadAt=performance.now();
     try{
              return await assets.upload(file,format,signal);
     }finally{uploading=false;uploadAt=performance.now();}
   },
   async listSharedModels(){return assets.list();},
   async discardModel(model){assets.discard(model);},
   async fetchSharedModel(model,signal){return assets.fetch(model,signal);},
setAppearance(model,index,skin=null){
     if(closed)return;
     const next=sanitizeAppearance({model,index,skin,revision:appearance.revision+1});
     if(!next)return;
     appearance=next;
     if(host)broadcast({t:'appearance',id:info.member,v:appearance});
     else if(ready)reliable(peers.get(info.host),{t:'appearance',v:appearance});
   },
   waypoints(){
     const rows=[...roomMarks].flatMap(([ownerId,{owner,rows}])=>rows.map(({id,...point})=>({...point,owner,remoteKey:ownerId+':'+id})));
     const b=ownParty.beacon;
     if(b){const [x,y,z]=b.at,owner=b.id===info.member?info.name:members.find(m=>m.id===b.id)?.name??'Party member';
       rows.push({name:'Party beacon',x,y,z,color:'#52f5d5',icon:'flag',owner,remoteKey:'party:beacon:'+b.id+':'+b.until});}
     return rows;
   },
   setWaypoints(value){
     if(!ready||closed)return false;
     const rows=sanitizeRoomWaypoints(value);if(!rows)return false;
     if(JSON.stringify(rows)===JSON.stringify(ownMarks))return true;
     if(host)broadcast({t:'waypoints',id:info.member,owner:info.name,v:rows});
     else if(!reliable(peers.get(info.host),{t:'waypoints',v:rows}))return false;
     ownMarks=rows;return true;
   },
   setEquipment(main,off){

     if(!ready||closed)return;
     const v=sanitizeEquipment([main||null,off||null],hooks.isKnownItem);
     if(!v||sameEquipment(ownEquipment,v))return;
     ownEquipment=v;
     if(host)broadcast({t:'equipment',id:info.member,v});
     else reliable(peers.get(info.host),{t:'equipment',v});
   },
   tick(now,player){
     if(player&&now-lastVoiceTick>=100&&!closed){
       lastVoiceTick=now;
       ownVoicePose={x:player.x,y:player.y,z:player.z,at:now};
       voice.syncAll();
     }
     if(host&&player)partyOrigin=player;
     if(closed||!ready||now-lastTick<52)return;
     lastTick=now;const n=++tickSeq;
     if(host){
       const v=[[info.member,info.name,pack(player),n],...[...peers.values()].filter(p=>p.pose).map(p=>[p.id,p.name,pack(p.pose),p.poseSeq>=0?p.poseSeq:undefined])];
       const clock=now-lastClock>=850?hooks.roomClock?.():undefined;
       if(clock!==undefined)lastClock=now;
       const night=hooks.nightSnapshot?.();
       const wild=now-lastWild>=145?hooks.wildlifeSnapshot?.():undefined;
       if(wild!==undefined)lastWild=now;
       const r=hooks.getVehicleMotion?.();
       for(const p of peers.values())if(p.ready){
         if(!sendVehicle(p))continue;
         if(clock!==undefined)p.clock=clock;if(wild!==undefined)p.wild=wild;
         const combatShots=hooks.combatSnapshot?.(avatars.get(p.id)??player);
         if(sendPose(p,now,{t:'pose',v,clock:p.clock?.solar,clockGrowth:p.clock?.growth,night,combatShots,wild:p.wild,r:p.vehicleV1?r:undefined},4000)){p.clock=undefined;p.wild=undefined;}
       }
     }else sendPose(peers.get(info.host),now,{t:'pose',v:pack(player,peers.get(info.host)?.vehicleV8),r:hooks.getVehicleInput?.()},2400);
   },
   publishVehicleEdits(rows){if(host&&!closed)for(let i=0;i<rows.length;i+=60)broadcast({t:'vehicle-edits',v:rows.slice(i,i+60)});},
   publish(rows){if(host&&!closed)broadcast({t:'edit',v:rows});},
   hurtNight(id,v){if(host&&!closed)reliable(peers.get(id),{t:'night-hit',v});},
   hurtProjectile(id,v){if(host&&!closed)reliable(peers.get(id),{t:'projectile-hit',v});},
   publishBreak(v){if(host&&!closed)broadcast({t:'break-fx',v});},
   edit(v,n){return ready&&!host&&!closed&&healthyPeer(peers.get(info.host))&&reliable(peers.get(info.host),n===undefined?{t:'edit',v}:{t:'survival-edit',n,v});},
   sendChat(text){
     if(closed||!ready)throw Error('Room not connected.');
     if(host){deliverChat(info.name,text);broadcast({t:'chat',author:info.name,text});}
     else if(!reliable(peers.get(info.host),{t:'chat',text}))throw Error('Room not connected.');
   },
 };
 async function joinAttempt(){
   if(closed||ready)return;
   attempt++;
   const extra=attempt>1?await getTurn():[];
   if(closed||ready)return;
   const p=peer(info.host,'Host',++sequence,extra);report();
   wires(p,p.pc.createDataChannel('world'));
   wires(p,p.pc.createDataChannel('motion',{ordered:false,maxRetransmits:0}));
   wires(p,p.pc.createDataChannel('assets'));
   joinTimer=setTimeout(()=>drop(p),JOIN_TIMEOUT);
   void (async()=>{
     try{const description=await gather(p.pc,await p.pc.createOffer());if(!closed&&peers.get(p.id)===p)await rpc('signal',{to:info.host,description:{...description,attempt:p.negotiation,turn:p.turn}});}
     catch{if(!closed&&peers.get(p.id)===p)drop(p);}
   })();
 }
 if(!host)joinAttempt();
 void poll();report();return room;
}