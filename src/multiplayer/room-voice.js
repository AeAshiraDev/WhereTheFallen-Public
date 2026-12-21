
export const VOICE_RANGE=32;
export function proximityGain(origin,remote,now){
 if(!origin||!remote||![origin.x,origin.y,origin.z,origin.at,remote.x,remote.y,remote.z,remote.at,now].every(Number.isFinite))return 0;
 if(now-origin.at>1750||now-remote.at>1750)return 0;
 const distance=Math.hypot(origin.x-remote.x,origin.y-remote.y,origin.z-remote.z);
 const u=Math.max(0,Math.min(1,(distance-5)/(VOICE_RANGE-5)));
 return 1-u*u*(3-2*u);
}
// One playback element per peer. The same distance rule also gates the
// sender, so a distant peer cannot recover audio just by unmuting its client.
export function createVoiceOutput(track){
 const audio=new Audio();
 audio.muted=true;audio.playsInline=true;
 audio.srcObject=new MediaStream([track]);
 return {
  setLevel(level){
   audio.volume=level;audio.muted=level<=0;
   if(level>0&&audio.paused)void audio.play().catch(()=>{});
  },
  dispose(){audio.muted=true;audio.pause();audio.srcObject=null;}
 };
}
export function createRoomVoice({peers,send,capture,makeAudio,levelFor=()=>1,onEnabled=()=>{},active=()=>true}){
 let enabled=false,held=false,stream=null,ticket=0,closed=false,error='';
 const mic=()=>stream?.getAudioTracks().find(t=>t.readyState==='live')??null;
 const usable=p=>p.voiceCap&&p.voiceTransceiver?.currentDirection==='sendrecv'&&p.pc.connectionState==='connected'&&p.ready;
 const inRange=p=>usable(p)&&p.voiceWants&&levelFor(p)>0;
 function sync(p){
  if(!p.voiceCap||!p.voiceTransceiver)return;
  if(p.voiceAdvertised!==enabled&&send(p,enabled))p.voiceAdvertised=enabled;
  const sender=p.voiceTransceiver.sender,next=held&&enabled&&inRange(p)?mic():null;
  if(p.voiceTrack!==next){
   p.voiceTrack=next;
   void sender.replaceTrack(next).catch(()=>{if(p.voiceTrack===next){p.voiceTrack=undefined;if(next){error='The voice link could not start.';release();}}});
  }
  const level=enabled&&inRange(p)?levelFor(p):0;
  if(p.voiceLevel!==level){p.voiceLevel=level;p.voiceAudio?.setLevel(level);}
 }
 function syncAll(){for(const p of peers())sync(p);}
 function release(){
  if(!held&&!stream)return;
  held=false;ticket++;
  const old=stream;stream=null;
  for(const t of old?.getTracks()??[])t.stop();
  syncAll();
 }
 function set(on){
  const next=Boolean(on&&!closed&&capture);
  if(next!==enabled){enabled=next;onEnabled(enabled);}
  error='';
  if(!enabled)release();
  syncAll();
 }
 async function hold(){
  if(closed||!enabled||held||!active())return false;
  if(![...peers()].some(inRange)){error='No opted-in player within '+VOICE_RANGE+' blocks.';return false;}
  error='';held=true;const id=++ticket;
  try{
   const candidate=await capture();
   if(!held||closed||!enabled||id!==ticket||!active()){
    for(const t of candidate.getTracks())t.stop();
    if(ticket===id)release();
    return false;
   }
   stream=candidate;const track=mic();
   if(!track){error='The browser did not provide a microphone.';release();return false;}
   track.addEventListener('ended',()=>{if(mic()===null&&stream===candidate)release();},{once:true});
   syncAll();return true;
  }catch(e){if(ticket===id){error=e?.name==='NotAllowedError'?'Microphone permission was denied.':'Microphone unavailable.';release();}return false;}
 }
 function audio(p,event){
  if(event.track.kind!=='audio'||p.voiceAudio)return;
  p.voiceTransceiver=event.transceiver;p.voiceAudio=makeAudio(event.track);
  p.voiceLevel=undefined;sync(p);
 }
 function remove(p){
  p.voiceAudio?.dispose();p.voiceAudio=null;p.voiceLevel=0;
  if(held&&![...peers()].some(q=>q!==p&&q.voiceWants&&usable(q)))release();
 }
 function status(){const nearby=[...peers()].filter(inRange);return {enabled,available:!!capture,listeners:nearby.length,sending:!!(held&&mic()),pending:held&&!mic(),error};}
 return {set,hold,release,sync,syncAll,audio,remove,status,close(){closed=true;set(false);for(const p of peers())remove(p);}};
}

