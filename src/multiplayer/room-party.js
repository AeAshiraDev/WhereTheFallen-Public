import {WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';

const idOK=s=>typeof s==='string'&&/^[a-f0-9]{12}$/.test(s);
const textClean=s=>typeof s==='string'?s.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,180):'';
export const PARTY_BEACON_MS=30000;
export function partyBeaconCell(v,origin){
  if(!Array.isArray(v)||v.length!==3||!v.every(Number.isSafeInteger))return null;
  const [x,y,z]=v;
  if(Math.abs(x)>999980||Math.abs(z)>999980||y<0||y>WORLD_CEILING)return null;
  if(origin&&Math.hypot(x+.5-origin.x,y+.5-origin.y,z+.5-origin.z)>116)return null;
  return [x,y,z];
}
export function createPartyBook({available,now=()=>Date.now(),maxMembers=4}){
 const groups=new Map(),forMember=new Map(),inbox=new Map();
 const dropInvitesFrom=id=>{for(const [who,i] of inbox)if(i.from===id)inbox.delete(who);};
 function leave(id){
  inbox.delete(id);dropInvitesFrom(id);
  const key=forMember.get(id),g=groups.get(key);
  if(!g)return false;
  g.members.delete(id);forMember.delete(id);if(g.beacon?.id===id)g.beacon=null;
  if(!g.members.size)groups.delete(key);
  else if(g.leader===id)g.leader=g.members.values().next().value;
  return true;
 }
 function invitation(id){
  const i=inbox.get(id);
  if(i&&i.until>now()&&available(i.from)&&groups.get(i.key)?.leader===i.from)return i;
  inbox.delete(id);return null;
 }
 function state(id){
  const g=groups.get(forMember.get(id)),i=invitation(id);
  return {leader:g?.leader??null,members:g?[...g.members]:[],invite:i?.from??null,max:maxMembers,beacon:g?.beacon?.until>now()?g.beacon:null};
 }
 function act(id,v,origin){
  if(!idOK(id)||!available(id)||!Array.isArray(v)||v.length<1||v.length>2)return {changed:false};
  const [action,target]=v;
  if((action==='invite'||action==='chat'||action==='beacon')?v.length!==2:v.length!==1)return {changed:false};
  let key=forMember.get(id),g=groups.get(key);
  if(action==='create'){
    if(g)return {changed:false};
    // key equals original leader at creation; it may be reused only after that group ends.
    key=Symbol();g={leader:id,members:new Set([id])};groups.set(key,g);forMember.set(id,key);inbox.delete(id);
    return {changed:true};
  }
  if(action==='invite'){
    if(!idOK(target)||target===id||!available(target)||g?.leader!==id||g.members.size>=maxMembers||forMember.has(target)||invitation(target))return {changed:false};
    inbox.set(target,{from:id,key,until:now()+45000});return {changed:true};
  }
  if(action==='accept'||action==='decline'){
    const i=invitation(id);if(!i)return {changed:false};
    inbox.delete(id);
    const dest=groups.get(i.key);
    if(action==='accept'&&!g&&dest?.leader===i.from&&dest.members.size<maxMembers){dest.members.add(id);forMember.set(id,i.key);}
    return {changed:true};
  }
  if(action==='leave')return {changed:leave(id)};
  if(action==='beacon'){
    const at=origin&&partyBeaconCell(target,origin),t=now();
    if(!g||g.members.size<2||!at||t-(g.beaconAt??-Infinity)<1000)return {changed:false};
    g.beaconAt=t;g.beacon={id,at,until:t+PARTY_BEACON_MS};return {changed:true};
  }
  if(action==='chat'){
    const text=textClean(target);
    if(g&&text)return {changed:false,chat:{from:id,text,members:[...g.members]}};
  }
  return {changed:false};
 }
 return {act,leave,state};
}
export function readPartyState(v,self){
 if(!v||!Array.isArray(v.members)||v.members.length>4||!v.members.every(idOK)||new Set(v.members).size!==v.members.length
   ||v.members.length&&( !v.members.includes(self)||!v.members.includes(v.leader))||!v.members.length&&v.leader!==null
   ||v.invite!==null&&!idOK(v.invite))return null;
 const b=v.beacon,at=b&&partyBeaconCell(b.at);
 return {leader:v.leader,members:[...v.members],invite:v.invite,max:4,
   beacon:at&&v.members.includes(b.id)&&Number.isSafeInteger(b.until)?{id:b.id,at,until:b.until}:null};
}

