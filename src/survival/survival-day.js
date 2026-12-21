export const DAY_LENGTH=1440;
const LEGACY_DAY_LENGTH=720, LEGACY_MORNING=51, GROWTH_MAX=LEGACY_DAY_LENGTH*1e7;
// Save/transmit the sky clock in 720-unit days so changing the duration never changes the date.
export const skyClockToLegacy=seconds=>seconds*(LEGACY_DAY_LENGTH/DAY_LENGTH);
export const skyClockFromLegacy=seconds=>seconds*(DAY_LENGTH/LEGACY_DAY_LENGTH);
export const FIRST_MORNING=skyClockFromLegacy(LEGACY_MORNING);
export const CREATIVE_CLOCK_KEY='wildgrid-creative-clock-v1';
export const validClockMinute=n=>Number.isInteger(n)&&n>=0&&n<1440;
export const daySecondForMinute=n=>((n+1080)%1440)*DAY_LENGTH/1440;
export const DAY_MAX=DAY_LENGTH*1e7;
export const DAY_KEY='wildgrid-survival-clock-v1';
const C=[
  [0,     [.96,.64,.46],[.34,.59,.77],[.90,.75,.68],.24],
  [.12,   [.64,.82,.87],[.20,.53,.73],[1,1,1],1],
  [.38,   [.64,.82,.87],[.20,.53,.73],[1,1,1],1],
  [.50,   [.96,.58,.42],[.37,.43,.63],[.85,.70,.66],.16],
  [.61,   [.14,.20,.32],[.035,.057,.16],[.29,.38,.56],0],
  [.90,   [.14,.20,.32],[.035,.057,.16],[.29,.38,.56],0],
  [1,     [.96,.64,.46],[.34,.59,.77],[.90,.75,.68],.24],
];
const smooth=v=>v*v*(3-2*v);
const blend=(a,b,t)=>a.map((x,i)=>x+(b[i]-x)*t);
export const validCamp=v=>Array.isArray(v)&&v.length===3&&v.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<=1e6);
export const validDay=v=>v!==null&&typeof v==='object'&&!Array.isArray(v)&&Number.isFinite(v.seconds)&&v.seconds>=0&&v.seconds<=GROWTH_MAX
  &&(!Object.hasOwn(v,'solar')||(Number.isFinite(v.solar)&&v.solar>=0&&v.solar<=GROWTH_MAX))
  &&(v.camp===null||validCamp(v.camp));
export const phaseAt=seconds=>((seconds%DAY_LENGTH)+DAY_LENGTH)%DAY_LENGTH/DAY_LENGTH;
export const nightAt=seconds=>phaseAt(seconds)>=.50;
export const canSleep=nightAt;
export function dayLabel(seconds){
  const minute=(Math.floor(phaseAt(seconds)*1440+1e-7)+360)%1440;
  const two=n=>String(n).padStart(2,'0');
  return 'Day '+(Math.floor(seconds/DAY_LENGTH)+1)+' / '+two(Math.floor(minute/60))+':'+two(minute%60)+(nightAt(seconds)?' / NIGHT':'');
}
export function solarAt(seconds) {
  const angle=phaseAt(seconds)*Math.PI*2;
  return [-Math.cos(angle)*.94,Math.sin(angle)*.94, .341174];
}
// Room clocks receive corrections on packets, not on render frames. Smooth
// small corrections in the sky only; sleep and explicit time jumps still snap.
export function reconcileSkySeconds(previous,authoritative,dt){
  if(!Number.isFinite(previous)||Math.abs(authoritative-previous)>2)return authoritative;
  const elapsed=Math.max(0,Math.min(.25,dt||0));
  const expected=previous+elapsed;
  const correction=Math.max(-1,Math.min(1,(authoritative-expected)*4));
  return Math.min(DAY_MAX,expected+correction*elapsed);
}
export function daylightAt(seconds){
  const p=phaseAt(seconds);
  let i=1;while(p>C[i][0]&&i<C.length-1)i++;
  const [s,h,z,t,sun]=C[i-1],[e,h1,z1,t1,sun1]=C[i];
  const f=smooth((p-s)/(e-s));
  const direct=sun+(sun1-sun)*f;
  return {horizon:blend(h,h1,f),zenith:blend(z,z1,f),tint:blend(t,t1,f),direct,sun:solarAt(seconds),stars:1-Math.min(1,direct*4)};
}
export function makeDayClock(storage){
  let seconds=FIRST_MORNING,growthSeconds=LEGACY_MORNING,camp=null,since=0;
  const record=(sky=seconds,growth=growthSeconds)=>JSON.stringify({seconds:growth,solar:skyClockToLegacy(sky),camp});
  function save(){try{storage.setItem(DAY_KEY,record());}catch{}since=0;}
  function load(){
    seconds=FIRST_MORNING;growthSeconds=LEGACY_MORNING;camp=null;since=0;
    try{const v=JSON.parse(storage.getItem(DAY_KEY));if(validDay(v)){seconds=skyClockFromLegacy(v.solar??v.seconds);growthSeconds=v.seconds;camp=v.camp;}}catch{}
  }
  function step(dt){
    if(!Number.isFinite(dt)||dt<=0)return;
    seconds=Math.min(DAY_MAX,seconds+dt);growthSeconds=Math.min(GROWTH_MAX,growthSeconds+dt);since+=dt;
    if(since>=12)save();
  }
  function sleep(){
    if(!canSleep(seconds))return false;
    const next=Math.min(DAY_MAX,(Math.floor(seconds/DAY_LENGTH)+1)*DAY_LENGTH+FIRST_MORNING);
    growthSeconds=growthAfterJump(next);seconds=next;
    save();return true;
  }
  function setCamp(point){if(point!==null&&!validCamp(point))return;camp=point?.slice()??null;save();}
  const growthAfterJump=next=>Math.min(GROWTH_MAX,growthSeconds+skyClockToLegacy(next-seconds));
  function setMinute(minute){
    if(!validClockMinute(minute))return false;
    let next=Math.floor(seconds/DAY_LENGTH)*DAY_LENGTH+daySecondForMinute(minute);
    if(next<seconds)next+=DAY_LENGTH;
    if(next>DAY_MAX)return false;
    const growth=growthAfterJump(next);
    try{storage.setItem(DAY_KEY,record(next,growth));}catch{return false;}
    seconds=next;growthSeconds=growth;since=0;return true;
  }
  function reset(){seconds=FIRST_MORNING;growthSeconds=LEGACY_MORNING;camp=null;save();}
  function syncTime(value){if(Number.isFinite(value)&&value>=0&&value<=DAY_MAX)seconds=value;}
  function syncRoomTime(solar,growth=solar){
    syncTime(skyClockFromLegacy(solar));
    if(Number.isFinite(growth)&&growth>=0&&growth<=GROWTH_MAX)growthSeconds=growth;
  }
  return {load,save,step,sleep,setCamp,setMinute,reset,syncTime,syncRoomTime,get seconds(){return seconds;},get growthSeconds(){return growthSeconds;},get camp(){return camp?.slice()??null;}};
}
