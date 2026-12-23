// Local player commands are allowlisted. Future multiplayer must send them
// to an authorized server handler, never execute them on another client.
import {medievalSites} from '../world/medieval-sites.js';
const commandPaths=[
 'help','gamemode creative','gamemode survival','npc spawn helper','npc spawn hunter','npc spawn player','npc list','npc clear','npc debug on','npc debug off','npc home','npc home list','npc wait','npc follow','npc come','npc come all','npc lamp','npc watch','npc track','npc go','npc rename','npc fetch','npc terrain','npc model','npc skin','time query',...['status','auto','clear','rain','fog','wind'].map(s=>'weather '+s),...['status','auto','spring','summer','autumn','winter'].map(s=>'season '+s),...['dawn','day','morning','noon','dusk','sunset','night','midnight'].map(s=>'time set '+s),
 ...medievalSites.map(s=>'place structure '+s),
 ...['hostile','passive','all'].map(s=>'kill mobs '+s),'clear drops','clear inventory confirm',
 ...['kit','dock','stop','board','go','air','wheels','off'].map(s=>'platform '+s),
 ...[128,512,1024,2048,4096].map(s=>'rigpreset '+s),'rigpreview','portal preset','portal preset pair','portal preset random','portal back','warptest','warptest random','tp','tphere','core list','core add','core remove','core tp','core tphere'
].map(path=>'/'+path);
export function commandSuggestions(value){
 if(!value.startsWith('/'))return [];
 const tokens=value.toLowerCase().split(/\s+/),prefix=tokens.pop(),base=tokens.join(' ');
 const options=new Set();
 for(const path of commandPaths){
   const parts=path.split(' '),next=parts[tokens.length];
   if(parts.slice(0,tokens.length).join(' ')!==base||!next?.startsWith(prefix))continue;
   const completed=[...tokens,next].join(' ')+(parts.length>tokens.length+1?' ':'');
   if(completed!==value)options.add(completed);
 }
 return [...options];
}
export const CHAT_LIMIT=240;
export const CHAT_HELP=[
 '/gamemode creative | survival (single-player, same world and inventory)',
 '/npc spawn helper | hunter | player (offline). /npc debug on to see routes; /npc for more.',
 '/npc fetch <helper ID> [4-14] (offline Survival): collect one loose item pile and bring it back.',
 '/place structure <name> (single-player, on the ground ahead)',
 '/time [set] day | noon | dusk | night | midnight | dawn | HH:MM | ticks',
 '/kill mobs [hostile | passive]  (no loot; mobs can respawn)',
 '/clear drops  (remove items on the ground in this world)',
 '/clear inventory  (preview; append confirm to erase your carried items)',
 '/rigpreset 128 | 512 | 1024 | 2048 | 4096 (Creative host or single-player)',
 '/warptest | warptest pair | warptest random | portal back (offline Creative)',
 '/time query  (show world time)',
 '/weather [auto|clear|rain|fog|wind] (rain or snow by biome and season) · /season [auto|spring|summer|autumn|winter] (single-player preview)',
 '/platform kit (Creative) | dock | stop | board (Creative). Old demos: /platform air | wheels | off.',
];
const PRESETS=new Map([['dawn',360],['day',540],['morning',540],['noon',720],['dusk',1080],['sunset',1080],['night',1320],['midnight',0]]);
export function chatText(value){
 return typeof value==='string'?value.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,CHAT_LIMIT):'';
}
export function parseClockMinute(value){
 if(PRESETS.has(value))return PRESETS.get(value);
 const clock=/^(\d{1,2}):(\d{2})$/.exec(value);
 if(clock)return +clock[1]<24&&+clock[2]<60?+clock[1]*60+(+clock[2]):null;
 if(!/^\d{1,5}$/.test(value)||+value>=24000)return null;
 return (360+Math.floor(+value*1440/24000))%1440;
}
const error=text=>({kind:'error',text});
export function runGameCommand(line,api){
 if(typeof line!=='string'||line.length>CHAT_LIMIT||!line.startsWith('/'))return [error('Invalid command.')];
 const [verb,...args]=line.slice(1).trim().toLowerCase().split(/\s+/);
 const messages=[];
 const reply=text=>messages.push({kind:'system',text});
 try{
   if((verb==='help'||verb==='?')&&args.length===0){for(const row of CHAT_HELP)reply(row);}
   else if(verb==='gamemode'){const next={creative:'creative',survival:'survival',c:'creative',s:'survival','1':'creative','0':'survival'}[args[0]];if(args.length!==1||!next)return [error('Usage: /gamemode creative | survival')];reply(api.gameMode(next));}
   else if(verb==='time'){
     if(args.length===1&&args[0]==='query')reply(api.getTime());
     else{
       const value=args.length===1?args[0]:args.length===2&&args[0]==='set'?args[1]:'';
       const minute=parseClockMinute(value);
       if(minute===null)return [error('Usage: /time set day | night | HH:MM (see /help)')];
       reply('Time set: '+api.setTime(minute));
     }
   }else if(verb==='place'){
     if(args.length!==2||args[0]!=='structure'||!medievalSites.includes(args[1]))
       return [error('Usage: /place structure <name>. Press Tab to complete a name.')];
     reply(api.placeStructure(args[1]));
   }else if(verb==='platform'){
     if(args.length!==1||!['air','wheels','board','stop','go','off','kit','dock'].includes(args[0]))
       return [error('Usage: /platform air | wheels | board | stop | go | off | kit | dock')];
     reply(api.platform(args[0]));
   }else if(verb==='kill'){
     const [target,kind='all']=args;
     if(args.length<1||args.length>2||!['mob','mobs'].includes(target)||!['all','hostile','passive'].includes(kind))
       return [error('Usage: /kill mobs [hostile | passive]')];
     reply('Removed '+api.killMobs(kind)+' mob(s). No loot dropped.');
   }else if(verb==='clear'){
     const [target,confirm]=args;
     if(args.length===1&&['drops','ground'].includes(target)){
       const {piles,items}=api.clearDrops();
       reply('Cleared '+items.toLocaleString()+' ground item(s) in '+piles+' pile(s).');
     }else if(['inventory','inv'].includes(target)&&(args.length===1||args.length===2&&confirm==='confirm')){
       if(args.length===1)reply(api.countInventory().toLocaleString()+' carried item(s), including equipped gear and crafting slots. Chests are untouched. To proceed: /clear inventory confirm');
       else reply('Cleared '+api.clearInventory().toLocaleString()+' carried item(s). Chests are untouched.');
     }else return [error('Usage: /clear drops or /clear inventory')];
   }else return [error('Unknown command. Type /help for available commands.')];
 }catch(e){return [error(e instanceof Error?e.message:'Command could not be completed.')];}
 return messages;
}

// UI only. A future online adapter can provide sendChat and call receiveChat
// with server-validated author/text; slash commands use a separate transport.
export function createGameChat({panel,button,touchButton,execute,sendChat,onOpen,onClose}){
 const log=panel.querySelector('[role=log]'),form=panel.querySelector('form'),input=panel.querySelector('input'),close=panel.querySelector('[data-chat-close]');
 const menu=document.createElement('div');
 menu.className='chat-suggestions';menu.setAttribute('aria-label','Command suggestions');form.before(menu);
 let options=[],active=0;
 function highlight(){
   [...menu.children].forEach((b,i)=>b.setAttribute('aria-current',String(i===active)));
 }
 function accept(i){
   input.value=options[i];input.focus();refresh();
 }
 function refresh(){
   options=commandSuggestions(input.value);active=0;menu.replaceChildren();
   options.forEach((value,i)=>{
     const b=document.createElement('button');b.type='button';b.textContent=value.trimEnd().split(' ').at(-1);
     b.addEventListener('click',()=>accept(i));menu.append(b);
   });
   menu.hidden=!options.length;highlight();
 }
 input.addEventListener('input',refresh);
 let history=[],cursor=0,draft='',composition=false;
 function append(kind,body,author=''){
   const row=document.createElement('p');
   row.dataset.chatKind=kind;
   if(author){const label=document.createElement('b');label.textContent=author+': ';row.append(label);}
   const message=document.createElement('span');message.textContent=body;row.append(message);
   log.append(row);
   while(log.childElementCount>60)log.firstElementChild.remove();
   log.scrollTop=log.scrollHeight;
 }
 const receiveChat=({author,text}={})=>{
   const line=chatText(text);if(!line)return false;
   append('chat',line,chatText(author).slice(0,32)||'Player');return true;
 };
 const viewport=window.visualViewport;
 function syncViewport(){
   if(panel.hidden||!viewport)return;
   const shell=panel.parentElement.getBoundingClientRect();
   const top=Math.max(shell.top,viewport.offsetTop);
   const bottom=Math.min(shell.bottom,viewport.offsetTop+viewport.height);
   panel.style.setProperty('--chat-viewport-inset',Math.max(0,shell.bottom-bottom)+'px');
   panel.style.setProperty('--chat-visible-height',Math.max(0,bottom-top)+'px');
 }
 viewport?.addEventListener('resize',syncViewport);
 viewport?.addEventListener('scroll',syncViewport);
 window.addEventListener('resize',syncViewport);
 function hide(){
   if(panel.hidden)return;
   panel.hidden=true;composition=false;onClose();
 }
 function show(prefill=''){
   if(!panel.hidden)return;
   if(!onOpen())return;
   panel.hidden=false;
   syncViewport();
   input.value=prefill;refresh();cursor=history.length;draft=prefill;input.focus({preventScroll:true});
   input.setSelectionRange(input.value.length,input.value.length);
   log.scrollTop=log.scrollHeight;
 }
 for(const trigger of [button,touchButton])trigger?.addEventListener('click',()=>show());
 close.addEventListener('click',hide);
 panel.querySelector('[data-chat-help]').addEventListener('click',()=>{input.value='/help';refresh();input.focus();});
 input.addEventListener('compositionstart',()=>{composition=true;});
 input.addEventListener('compositionend',()=>{composition=false;});
 panel.addEventListener('keydown',e=>{
   if(e.isComposing||e.keyCode===229||composition)return;
   if(e.key==='Escape'||e.code==='Escape'){e.preventDefault();e.stopPropagation();hide();return;}
   if(e.target===input&&options.length){
     if(e.key==='Tab'){e.preventDefault();accept(active);return;}
     if(e.code==='ArrowUp'||e.code==='ArrowDown'){
       e.preventDefault();active=(active+(e.code==='ArrowUp'?-1:1)+options.length)%options.length;
       highlight();menu.children[active].scrollIntoView({block:'nearest'});return;
     }
   }
   if(e.target!==input||!['ArrowUp','ArrowDown'].includes(e.code))return;
   e.preventDefault();
   if(cursor===history.length)draft=input.value;
   cursor=Math.min(history.length,Math.max(0,cursor+(e.code==='ArrowUp'?-1:1)));
   input.value=cursor===history.length?draft:history[cursor];refresh();
   input.setSelectionRange(input.value.length,input.value.length);
 });
 form.addEventListener('submit',async event=>{
   event.preventDefault();if(composition||panel.hidden)return;
   const line=chatText(input.value);if(!line)return;
   if(history.at(-1)!==line)history.push(line);
   if(history.length>40)history.shift();
   cursor=history.length;draft='';input.value='';refresh();
   if(line.startsWith('/')){
     append('command',line);
     for(const row of execute(line))append(row.kind,row.text);
   }else if(sendChat){
     try{await sendChat(line);}catch{append('error','Message was not sent.');}
   }else receiveChat({author:'You',text:line});
   if(!panel.hidden)input.focus({preventScroll:true});
 });
 return {show,hide,receiveChat,reset(){
   panel.hidden=true;log.replaceChildren();history=[];cursor=0;composition=false;draft='';input.value='';
 },get isOpen(){return !panel.hidden;}};
}
