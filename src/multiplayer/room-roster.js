
import {routeName} from './room-routes.js?v=2';
const label={connected:'Connected',syncing:'Syncing world',connecting:'Connecting',reconnecting:'Reconnecting',disconnected:'Disconnected',failed:'Connection failed',new:'Joining',closed:'Disconnected'};
export function rosterRows({me,host,members,avatars,links,routes=new Map(),now}){
 const rows=new Map(),byLink=new Map(links.map(v=>[v.id,v]));
 for(const m of members)if(m&&typeof m.id==='string'&&typeof m.name==='string')rows.set(m.id,m.name);
 for(const [id,p] of avatars)if(now-p.at<4000&&!rows.has(id))rows.set(id,p.name);
 rows.set(me.id,me.name);
 const list=[...rows].map(([id,name])=>{
   const link=byLink.get(id),seen=avatars.has(id)&&now-avatars.get(id).at<4000;
   const ping=typeof link?.ping==='number'&&Number.isFinite(link.ping)&&link.ping>=0?Math.round(link.ping):null;
   return {id,name:name?.trim()||'Player',you:id===me.id,host:id===host,
     route:id===host?'Host':routeName(routes.get(id)),routeCode:id===host?'host':routes.get(id)??'unknown',
     status:id===me.id?'You':link?label[link.status]??'Connecting':seen?'In world':'Joining',ping};
 });
 return list.sort((a,b)=>Number(b.host)-Number(a.host)||Number(b.you)-Number(a.you)||a.name.localeCompare(b.name)||a.id.localeCompare(b.id));
}
export function bindRoomRoster(getRoom,{open,close}){
 const launch=document.querySelector('#room-players-launch'),dialog=document.querySelector('#room-players-dialog');
 const list=dialog.querySelector('ul'),subtitle=dialog.querySelector('small'),notice=dialog.querySelector('output');
 subtitle.title='Game links relative to the room host. Voice can use separate links.';
 const party=dialog.querySelector('[data-party]'),partyActions=party.querySelector('[data-party-actions]'),partyLog=party.querySelector('[data-party-log]'),partyForm=party.querySelector('form');
 const voiceToggle=dialog.querySelector('[data-voice-enable]'),talk=dialog.querySelector('[data-voice-hold]'),voiceStatus=dialog.querySelector('[data-voice-status]');
 const getVoice=()=>getRoom()?.voice;
 function paintVoice(){
   const v=getVoice()?.status();if(!v)return;
   voiceToggle.disabled=!v.available;voiceToggle.textContent=v.enabled?'Disable voice':'Enable voice';voiceToggle.setAttribute('aria-pressed',String(v.enabled));
   talk.disabled=!v.enabled||!v.listeners;talk.setAttribute('aria-pressed',String(v.sending));
   talk.textContent=v.sending?'Talking':v.pending?'Starting mic…':'Hold to talk';
   voiceStatus.textContent=v.error||(!v.available?'Voice needs HTTPS or localhost.':!v.enabled?'Voice off. No microphone in use.':
     v.sending?'Mic live · release to stop':v.listeners?v.listeners+' listening · mic off':'No opted-in player within 32 blocks.');
 }
 function release(){getVoice()?.release();paintVoice();}
 voiceToggle.addEventListener('click',()=>{const v=getVoice();if(v){v.set(!v.status().enabled);paintVoice();}});
 talk.addEventListener('pointerdown',e=>{if(e.button!==0||talk.disabled)return;e.preventDefault();talk.setPointerCapture(e.pointerId);void getVoice()?.hold().then(paintVoice);paintVoice();});
 for(const e of ['pointerup','pointercancel','lostpointercapture','blur'])talk.addEventListener(e,release);
 talk.addEventListener('contextmenu',e=>e.preventDefault());
 talk.addEventListener('keydown',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();if(!e.repeat){void getVoice()?.hold().then(paintVoice);paintVoice();}}});
 talk.addEventListener('keyup',e=>{if(e.code==='Space'||e.code==='Enter'){e.preventDefault();release();}});
 window.addEventListener('blur',release);window.addEventListener('pagehide',release);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)release();});
 let stamp='',timer=0;
 const element=(tag,cls,value)=>{const e=document.createElement(tag);e.className=cls;e.textContent=value;return e;};
 function render(){
   const room=getRoom();if(!dialog.open)return;
   paintVoice();
   if(!room){dialog.close();return;}
   const rows=room.roster(),team=room.partyStatus(),summary=room.roomRouteSummary(),next=JSON.stringify([room.room,room.capacity,rows,team,summary]);
   if(stamp===next)return;
   stamp=next;subtitle.textContent=rows.length+' / '+room.capacity+' players · '+summary;
   const button=(label,action,target)=>{const b=element('button','wg-party-button',label);b.type='button';b.dataset.partyAction=action;if(target)b.dataset.target=target;return b;};
   const names=new Map(rows.map(r=>[r.id,r.name]));
   list.replaceChildren(...rows.map(row=>{
     const item=element('li','wg-player-row',''),name=element('div','wg-player-name',row.name);
     if(row.host)name.append(element('span','wg-player-tag','HOST'));
     if(row.you)name.append(element('span','wg-player-tag self','YOU'));
     if(!row.host){const tag=element('span','wg-player-tag wg-player-route',row.route);tag.dataset.route=row.routeCode;tag.title=row.routeCode==='unknown'?'Game link to Host: unknown':'Game link to Host: '+row.route;name.append(tag);}
     item.append(element('span','wg-player-glyph',row.name.slice(0,1).toUpperCase()),name,
       element('span','wg-player-status',row.status),element('span','wg-player-ping',row.ping===null?'—':row.ping+' ms'));
     if(team.members.includes(row.id))name.append(element('span','wg-player-tag party','PARTY'));
     if(team.leader===room.member&&!row.you&&!team.members.includes(row.id)&&team.members.length<team.max&&row.status!=='Joining')item.append(button('Invite','invite',row.id));
     return item;
   }));
   party.hidden=!team.enabled;
   const title=party.querySelector('strong');
   title.textContent=team.invite?'Invite from '+(names.get(team.invite)??'Player'):
     team.members.length?'Expedition party · '+team.members.length+'/'+team.max:'Expedition party';
   partyActions.replaceChildren(...(team.invite?[button('Accept','accept'),button('Decline','decline')]:
     team.members.length?[button('Leave party','leave')]:[button('Create party','create')]));
   partyForm.hidden=!team.members.length;partyLog.hidden=!team.members.length;
   partyLog.replaceChildren(...team.chat.map(m=>element('li','',m.name+': '+m.text)));
   partyLog.scrollTop=partyLog.scrollHeight;
 }
 dialog.addEventListener('click',e=>{
   const b=e.target.closest('[data-party-action]');if(!b)return;
   const room=getRoom(),cmd=b.dataset.target?[b.dataset.partyAction,b.dataset.target]:[b.dataset.partyAction];
   const sent=room?.partyAction(cmd);
   notice.textContent=sent&&cmd[0]==='invite'?'Party invite requested.':sent?'':'Action unavailable. Try again shortly.';
   render();
 });
 partyForm.addEventListener('submit',e=>{
   e.preventDefault();const input=partyForm.querySelector('input');
   if(input.value.trim()&&getRoom()?.partyAction(['chat',input.value]))input.value='';
   render();
 });
 launch.addEventListener('click',()=>{
   if(dialog.open||!getRoom())return;
   stamp='';notice.textContent='';dialog.returnValue='';dialog.showModal();open();render();
   timer=setInterval(render,500);
 });
 dialog.querySelector('[data-players-close]').addEventListener('click',()=>dialog.close('done'));
 dialog.querySelector('[data-players-invite]').addEventListener('click',async()=>{
   const room=getRoom();if(!room||!/^[a-f0-9]{12}$/.test(room.room))return;
   const url=new URL(location.href);url.search='';url.hash='room='+room.room;
   try{await navigator.clipboard.writeText(url.href);notice.textContent='Invite link copied.';}
   catch{notice.textContent='Room code: '+room.room;}
 });
 dialog.addEventListener('close',()=>{release();clearInterval(timer);timer=0;close(dialog.returnValue);});
 return {launch,dialog,show(visible){launch.hidden=!visible;if(!visible&&dialog.open)dialog.close('disconnect');}};
}

