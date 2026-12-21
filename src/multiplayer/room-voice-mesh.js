// Only negotiation goes through the host's authenticated game link; audio is
// carried by separate, direct, audio-only peer connections.
export const MAX_VOICE_NEIGHBORS=3;
const SEP=':', idOk=id=>typeof id==='string'&&/^[a-f0-9]{12,32}$/.test(id);
export const pairKey=(a,b)=>[a,b].sort().join(SEP);
export function voiceDescription(value,type){
 if(value?.type!==type||typeof value.sdp!=='string'||value.sdp.length>9000)return null;
 const media=value.sdp.match(/^m=.*$/gm)??[];
 if(media.length!==1||!/^m=audio \d+ (?:UDP\/TLS\/RTP\/SAVPF|RTP\/SAVPF) \d/.test(media[0])||/^a=candidate:.* typ relay(?: |\r?$)/mi.test(value.sdp))return null;
 return {type,sdp:value.sdp};
}
export function pickVoiceEdges(people,previous,now){
 const ranks=[],n=new Map();
 for(let i=0;i<people.length;i++)for(let j=i+1;j<people.length;j++){
  const a=people[i],b=people[j],pa=a.pose,pb=b.pose;
  if(!pa||!pb||now-a.poseAt>1750||now-b.poseAt>1750)continue;
  const key=pairKey(a.id,b.id),prior=previous.has(key),d=Math.hypot(pa.x-pb.x,pa.y-pb.y,pa.z-pb.z);
  if(d<=(prior?39:34))ranks.push({key,d,prior});
 }
 ranks.sort((a,b)=>(a.d-(a.prior?3:0))-(b.d-(b.prior?3:0))||a.key.localeCompare(b.key));
 const next=new Set();
 for(const {key} of ranks){
  const [a,b]=key.split(SEP);
  if((n.get(a)??0)>=MAX_VOICE_NEIGHBORS||(n.get(b)??0)>=MAX_VOICE_NEIGHBORS)continue;
  n.set(a,(n.get(a)??0)+1);n.set(b,(n.get(b)??0)+1);next.add(key);
 }
 return next;
}
export function createVoiceMesh({me,gather,makePeer,send,audio,sync,remove}){
 const peers=new Map();let enabled=false;
 function closePeer(p){
  if(peers.get(p.id)!==p)return;
  peers.delete(p.id);clearTimeout(p.timeout);p.pc.close();remove(p);
 }
 function close(){for(const p of peers.values())closePeer(p);}
 const tokenOk=t=>Number.isSafeInteger(t)&&t>0;
 function fail(p){
  if(peers.get(p.id)!==p)return;
  const {id,token}=p;closePeer(p);send({t:'voice-mesh-failed',id,token});
 }
 function set(on){enabled=Boolean(on);if(!enabled)close();}
 function add(id,token){
  const pc=makePeer(),p={id,token,pc,mesh:true,voiceCap:true,voiceWants:true,ready:false};
  peers.set(id,p);p.timeout=setTimeout(()=>fail(p),18500);
  pc.addEventListener('track',e=>{if(peers.get(id)===p)audio(p,e);});
  pc.addEventListener('connectionstatechange',()=>{
   if(peers.get(id)!==p)return;
   const state=pc.connectionState;
   if(state==='connected'){p.ready=true;clearTimeout(p.timeout);p.timeout=null;sync(p);}
   else if(state==='failed'||state==='closed')fail(p);
   else if(state==='disconnected'){p.ready=false;sync(p);if(!p.timeout)p.timeout=setTimeout(()=>fail(p),6500);}
  });
  if(me<id)void (async()=>{
   try{
    p.voiceTransceiver=pc.addTransceiver('audio',{direction:'sendrecv'});
    const d=await gather(pc,await pc.createOffer());
    if(peers.get(id)===p&&!send({t:'voice-mesh-signal',id,token,d}))fail(p);
   }catch{fail(p);}
  })();
  return p;
 }
 function roster(rows){
  if(!enabled||!Array.isArray(rows)||rows.length>MAX_VOICE_NEIGHBORS)return;
  const next=new Map();
  for(const row of rows){
   if(!Array.isArray(row)||row.length!==2||!idOk(row[0])||row[0]===me||!tokenOk(row[1])||next.has(row[0]))return;
   next.set(...row);
  }
  for(const p of peers.values())if(next.get(p.id)!==p.token)closePeer(p);
  for(const [id,token] of next)if(!peers.has(id)){try{add(id,token);}catch{send({t:'voice-mesh-failed',id,token});}}
 }
 async function signal(m){
  const p=peers.get(m.id);if(!enabled||!p||p.token!==m.token||p.remoteStarted)return;
  const type=me<m.id?'answer':'offer',d=voiceDescription(m.d,type);
  if(!d)return;
  p.remoteStarted=true;
  try{
   await p.pc.setRemoteDescription(d);
   if(peers.get(p.id)!==p||type==='answer')return;
   const transceiver=p.pc.getTransceivers().find(t=>t.receiver.track.kind==='audio');
   if(!transceiver){fail(p);return;}
   p.voiceTransceiver=transceiver;transceiver.direction='sendrecv';
   const answer=await gather(p.pc,await p.pc.createAnswer());
   if(peers.get(p.id)===p&&!send({t:'voice-mesh-signal',id:p.id,token:p.token,d:answer}))fail(p);
  }catch{fail(p);}
 }
 return {peers,set,roster,signal,close};
}

