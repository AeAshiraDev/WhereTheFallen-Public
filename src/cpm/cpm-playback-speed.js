const signed=['VERTICAL','FORWARD','SIDEWAYS'];
const sources=['HORIZONTAL','TOTAL',...signed];
export function readCpmSpeedRules(bytes){
  const rules=new Map();
  if(!bytes||bytes.byteLength>262144)return rules;
  try{
    const doc=JSON.parse(new TextDecoder().decode(bytes));
    if(doc?.version!==1||!doc.tracks||typeof doc.tracks!=='object')return rules;
    for(const [name,raw] of Object.entries(doc.tracks)){
      if(typeof raw!=='string'||raw.length>170)continue;
      const v=raw.split(',');
      if(v.length!==5&&v.length!==7)continue;
      const [ref,min,max,ms]=v.slice(0,4).map(Number);
      const source=v[5]??'HORIZONTAL',reverse=v[6]==='true';
      if(v.slice(0,4).some(s=>s.trim()==='')||![ref,min,max,ms].every(Number.isFinite)||ref<=0||ref>1000||min<0||max<min||max>20||ms<0||ms>5000||
        !sources.includes(source)||reverse&&!signed.includes(source)||!['true','false'].includes(v[4])||v.length===7&&!['true','false'].includes(v[6]))continue;
      rules.set(name,{ref,min,max,ms,freeze:v[4]==='true',source,reverse});
    }
  }catch{}
  return rules;
}
export function cpmMeasuredSpeed(source,{x=0,y=0,z=0,yaw=0}={}){
  if(source==='TOTAL')return Math.hypot(x,y,z);
  if(source==='VERTICAL')return y;
  if(source==='FORWARD')return x*Math.sin(yaw)-z*Math.cos(yaw);
  if(source==='SIDEWAYS')return x*Math.cos(yaw)+z*Math.sin(yaw);
  return Math.hypot(x,z);
}
export function cpmSpeedStep(state,rule,now,speed,maxStep=250){
  const stopped=Math.abs(speed)<.01, target=rule.freeze&&stopped?0:
      Math.max(rule.min,Math.min(rule.max,Math.abs(speed)/rule.ref));
  const rate=target*(rule.reverse&&speed<0?-1:1);
  if(!state||now<state.now)return {now,rate,elapsed:0};
  const dt=now-state.now;
  if(dt===0)return state;
  const next=rule.freeze&&stopped?0:state.rate+(rate-state.rate)*(rule.ms===0?1:-Math.expm1(-dt/rule.ms));
  return {now,rate:next,elapsed:state.elapsed+(rule.freeze&&stopped?0:Math.min(dt,maxStep)*(state.rate+next)*.5)};
}
