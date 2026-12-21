import {readPlayerName} from '../ui/player-name.js';
import {rooms,openRoom,roomCapacity,ROOM_NORMAL_CAPACITY} from './room.js?v=station-display1';
import {routeCode,routeName} from './room-routes.js?v=2';
const lastRoomKey='wildgrid-last-joined-room-v1';
const validCode=value=>typeof value==='string'&&/^[0-9a-f]{12}$/.test(value);
export function bindRoomLobby(hooks){
 const q=id=>document.getElementById(id);
 const joinForm=q('room-form'), hostForm=q('host-room-form'), hostPanel=q('host-room-panel');
 const direct=q('room-direct'),directOpen=q('room-direct-open'),directStatus=q('room-direct-status');
 const notice=q('room-net-notice'),keyDialog=q('invite-password-dialog'),keyForm=q('invite-password-form'),keyInput=q('invite-password'),keyError=q('invite-password-error');
 const hostLaunch=q('host-room-launch'),hostLaunchLabel=hostLaunch.querySelector('span');
 const feedback=q('room-status'), hostFeedback=q('host-room-status'), game=q('room-active'), live=q('room-live'),links=q('room-links'),retry=q('room-retry');
 const code=q('room-code'), joinPassword=q('room-password'), hostPassword=q('host-room-password'), list=q('room-list'), refresh=q('room-refresh'), busy=q('room-cancel');
 const hostAlert=q('host-room-experimental'),joinAlert=q('join-room-experimental'),capacity=hostForm.elements.capacity;
 const setWarning=(form,node,show)=>{
   const input=form.elements.experimental;
   if(node.hidden===show||!show)input.checked=false;
   node.hidden=!show;input.disabled=!show;input.required=show;
 };
 const hostWarning=()=>setWarning(hostForm,hostAlert,Number(capacity.value)>ROOM_NORMAL_CAPACITY);
 const joinWarning=show=>setWarning(joinForm,joinAlert,show);
 capacity.addEventListener('change',hostWarning);hostWarning();
 code.addEventListener('input',()=>joinWarning(false));
 let listedRooms=[],selectedRoomId=null;
 let current=null,pending=false,copiedUntil=0,listBusy=false,linkMemo='',inviteRoom=null,passwordRoom=null,lockedRoom=null;
 const clearInvite=()=>{
   if(/^#room=/i.test(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
   inviteRoom=null;
 };
 const message=(node,text)=>{if(node.textContent!==text)node.textContent=text;};
 function askPassword(room,incorrect=false){
   passwordRoom=room;
   lockedRoom=room;
   keyDialog.returnValue='';
   keyInput.value='';
   message(keyError,incorrect?'Incorrect password. Try again.':'');
   if(!keyDialog.open)keyDialog.showModal();
   keyInput.focus();
 }
 const showLive=s=>{
   current=s.info;
   busy.hidden=s.ready;
   const rendered=s.links.map(p=>p.name+' · '+p.status+' · '+routeName(routeCode(p.route))+' · Ping '+(p.ping===null?'—':p.ping+' ms')+' · Motion loss '+(p.loss===null?'—':p.loss+'%'));
   const signature=JSON.stringify(rendered);
   if(signature!==linkMemo){linkMemo=signature;links.replaceChildren(...rendered.map(text=>{const li=document.createElement('li');li.textContent=text;return li;}));}
   if(s.ready){game.hidden=false;hostPanel.hidden=true;if(Date.now()<copiedUntil)return;const reconnect=s.links.some(p=>p.status==='reconnecting'||p.status==='disconnected'||p.status==='failed');const warning=reconnect?' · Reconnecting…':s.lobbyWarning?' · '+s.lobbyWarning:'';if(notice){notice.hidden=!warning;message(notice,reconnect?'Reconnecting…':s.lobbyWarning);}message(live,s.info.title+' ['+s.info.room+'] · '+s.count+'/'+s.info.capacity+(s.info.capacity>ROOM_NORMAL_CAPACITY?' · Experimental':'')+' · '+(s.roomRouteSummary??(s.host?'Waiting for friends':'Connected'))+warning);}
   else {if(notice)notice.hidden=true;message(feedback,(s.links[0]?.status==='syncing'?'Receiving the world':'Connecting directly')+' ('+s.attempt+'/'+s.attempts+')…');}
 };
 const openDirect=()=>{if(!direct.open)direct.showModal();};
 function selectRoom(id){
   selectedRoomId=id;
   for(const row of list.querySelectorAll('[data-room-id]'))row.setAttribute('aria-pressed',String(row.dataset.roomId===id));
 }
 function joinListed(r){
   if(pending||hooks.current()||keyDialog.open||!validCode(r?.id))return;
   const experimental=roomCapacity(r.capacity)>ROOM_NORMAL_CAPACITY;
   code.value=r.id;joinPassword.value='';joinWarning(experimental);
   lockedRoom=Number(r.locked)?r.id:null;
   if(experimental){
     openDirect();joinForm.elements.experimental.focus();
     message(directStatus,'Confirm the experimental room warning, then join.');
   }else if(lockedRoom)askPassword(r.id);
   else void submit(joinForm,'join',feedback,joinPassword);
 }
 directOpen.addEventListener('click',()=>{
   const room=listedRooms.find(r=>r.id===selectedRoomId);
   if(room){joinListed(room);return;}
   lockedRoom=null;joinWarning(false);message(directStatus,'');openDirect();code.focus();
 });
 q('room-direct-cancel').addEventListener('click',()=>direct.close());
 const toggle=(active,hosting=false)=>{
   directOpen.disabled=active;
   pending=active;
   hostLaunch.setAttribute('aria-busy',String(active&&hosting));
   message(hostLaunchLabel,active&&hosting?'Opening room…':'Open this world online');
   for(const el of document.querySelectorAll('#room-form button,#host-room-form button,#new-world-form button,#enter-button,#survival-enter-button'))el.disabled=active;
 };
 async function loadList(){
   if(listBusy)return;
   listBusy=true;refresh.disabled=true;
   try{
     const rows=listedRooms=await rooms();list.replaceChildren();
     if(!rows.some(r=>r.id===selectedRoomId))selectedRoomId=null;
     for(const r of rows){
       const b=document.createElement('button');b.type='button';b.className='secondary-button';
       const cap=roomCapacity(r.capacity);
       function cell(text){const x=document.createElement('span');x.textContent=text;return x;}
       const when=Number(r.opened_at),instant=new Date(when*1000);
       const opened=Number.isFinite(when)&&when>0&&Number.isFinite(+instant)?new Intl.DateTimeFormat(document.documentElement.lang||'en',{dateStyle:'short',timeStyle:'short'}).format(instant):'—';
       const ping=cell('—');ping.title=window.wildgridLocale?.translate('Ping is available after connecting.')??'Ping is available after connecting.';
       b.classList.add('room-list-row');
       b.append(cell(r.title),ping,cell(r.players+'/'+cap),cell(opened));
       b.dataset.roomId=r.id;
       b.setAttribute('aria-pressed',String(r.id===selectedRoomId));
       b.addEventListener('click',()=>{if(!pending&&!keyDialog.open)selectRoom(selectedRoomId===r.id?null:r.id);});
       b.addEventListener('dblclick',()=>{selectRoom(r.id);joinListed(r);});
       list.append(b);
     }
     if(!rows.length)list.textContent='No listed rooms. You can still join by room code.';
   }catch(e){listedRooms=[];selectedRoomId=null;list.textContent=e.message;}
   finally{listBusy=false;refresh.disabled=false;}
 }
 refresh.addEventListener('click',loadList);
 hostPanel.addEventListener('focusin',()=>{
   try{const c=hooks.hostConfig();hostForm.elements.title.placeholder=c.name;message(hostFeedback,'');}
   catch(error){message(hostFeedback,error.message);}
 });
 busy.addEventListener('click',()=>hooks.current()?.close('Join cancelled.'));
 async function submit(form,action,node,password){
   if(pending||hooks.current()||action==='join'&&hooks.active())return;
   const data=Object.fromEntries(new FormData(form));
   data.name=readPlayerName();
   let config=null;
   if(action==='join'){
     data.room=code.value.trim().toLowerCase();
     if(!validCode(data.room)){message(node,'Enter the 12-character room code.');return;}
   }else{
     try{config=hooks.hostConfig();}catch(error){message(node,error.message);return;}
     data.title=(data.title?.trim()||config.name).slice(0,32);
     data.private=Boolean(data.private);data.mode=config.mode;
   }
   data.capacityProtocol=1;data.experimental=data.experimental==='on';
   if(action==='create'){
     data.capacity=Number(data.capacity);
     if(data.capacity!==roomCapacity(data.capacity)){message(node,'Choose a valid room size.');return;}
     if(data.capacity>ROOM_NORMAL_CAPACITY&&!data.experimental){hostWarning();message(node,'Confirm the experimental room warning.');return;}
   }
   data.protocol=2;data.password=password.value;const wasLocked=!!data.password;password.value='';retry.hidden=true;
   toggle(true,action==='create');busy.hidden=true;message(node,action==='create'?'':'Joining room…');
   let my;
   try{
     my=await openRoom(action,data,{...hooks,status:showLive,start:(room,snapshot)=>{
       if(action==='join'&&validCode(room.room)){try{localStorage.setItem(lastRoomKey,room.room);}catch{}clearInvite();}
       hooks.start(room,snapshot);
     },close:(reason,detail)=>{
       if(my&&hooks.current()!==my)return;
       current=null;copiedUntil=0;joinWarning(false);game.hidden=true;busy.hidden=true;hostPanel.hidden=false;links.replaceChildren();linkMemo='';toggle(false);
       retry.hidden=!(action==='join'&&detail?.retryable);joinPassword.dataset.lockedRetry=wasLocked?'1':'0';
       message(feedback,reason||'You left the online world.');
       clearInvite();
       hooks.close(reason);void loadList();
     }});
     hooks.set(my);
     if(my.isHost){
       if(!hooks.canHost(config)){my.close('The open world changed before hosting.');return;}
       hooks.start(my);
     }
   }catch(e){
     my?.close(e.message);toggle(false);busy.hidden=true;message(node,e.message);
     if(action==='join'&&e.code==='experimental_room'){
       joinWarning(true);openDirect();joinForm.elements.experimental.focus();
       message(directStatus,e.message);
     }else if(action==='join'&&e.status===403&&/password/i.test(e.message)){
       askPassword(data.room,Boolean(data.password));
     }
   }
   finally{data.password='';}
 }
 retry.addEventListener('click',()=>{
   const room=code.value.trim().toLowerCase();
   if(joinPassword.dataset.lockedRetry==='1')askPassword(room);
   else void submit(joinForm,'join',feedback,joinPassword);
 });
 joinForm.addEventListener('submit',e=>{
   e.preventDefault();
   const room=code.value.trim().toLowerCase();
   if(!validCode(room)){message(directStatus,'Enter the 12-character room code.');code.focus();return;}
   direct.close();message(directStatus,'');
   if(lockedRoom===room)askPassword(room);
   else void submit(joinForm,'join',feedback,joinPassword);
 });
 hostForm.addEventListener('submit',e=>{e.preventDefault();void submit(hostForm,'create',hostFeedback,hostPassword);});
 q('room-invite').addEventListener('click',async()=>{
   if(!current)return;
   const url=new URL(location.href);url.hash='room='+current.room;
   copiedUntil=Date.now()+3500;
   try{await navigator.clipboard.writeText(url.href);live.textContent='Invite copied · '+current.room;}
   catch{live.textContent='Room code: '+current.room;}
 });
 q('room-leave').addEventListener('click',()=>hooks.current()?.close());
 for(const password of [hostPassword]){
   if(!globalThis.CSS?.supports('-webkit-text-security','disc')){password.type='password';password.autocomplete='new-password';}
   password.value='';password.disabled=false;
 }
 toggle(false);
 window.addEventListener('pageshow',()=>{joinPassword.value=hostPassword.value='';});
 keyForm.addEventListener('submit',e=>{
   e.preventDefault();
   if(!passwordRoom||pending||hooks.current())return;
   keyDialog.close('submit');code.value=passwordRoom;
   void submit(joinForm,'join',feedback,keyInput);
 });
 q('invite-password-cancel').addEventListener('click',()=>keyDialog.close('cancel'));
 keyDialog.addEventListener('close',()=>{
   if(!keyDialog.open&&keyDialog.returnValue!=='submit'){
     passwordRoom=null;keyInput.value='';message(keyError,'');clearInvite();message(feedback,'Join cancelled.');
   }
 });
 const linkedRoom=()=>/^#room=([0-9a-f]{12})$/i.exec(location.hash)?.[1].toLowerCase();
 const enterInvite=()=>{
   const id=linkedRoom();
   if(!id||id===inviteRoom||pending||hooks.current()||hooks.active()||keyDialog.open)return;
   inviteRoom=id;code.value=id;joinWarning(false);joinPassword.value='';
   void submit(joinForm,'join',feedback,joinPassword);
 };
 const shell=document.querySelector('.game-shell');
 const startInvite=()=>{
   if(!shell?.inert){enterInvite();return;}
   const observer=new MutationObserver(()=>{if(!shell.inert){observer.disconnect();enterInvite();}});
   observer.observe(shell,{attributes:true,attributeFilter:['inert']});
 };
 window.addEventListener('hashchange',startInvite);
 const invite=linkedRoom();
 if(invite){code.value=invite;startInvite();}
 else try{const previous=localStorage.getItem(lastRoomKey);if(validCode(previous))code.value=previous;}catch{}
}
