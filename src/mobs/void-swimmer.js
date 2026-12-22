// A creature in the void only exists during an attempted opaque-wall peek.
export const SWIMMER_EYE_DEPTH=.471;
export const SWIMMER_NEAR_GAP=1;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t);};
export const normalize3=v=>{const d=Math.hypot(...v)||1;return v.map(n=>n/d);};
export const cross3=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export function voidBasis(direction){
  const front=normalize3(direction);
  const right=Math.hypot(front[0],front[2])>.0001?normalize3(cross3([0,1,0],front)):[1,0,0];
  return {front,right,up:cross3(front,right)};
}
export function cameraClipsVoxel(eye,direction,aspect,solidAt){
  const blocked=p=>solidAt(...p.map(Math.floor));
  if(blocked(eye))return true;
  const {front,right,up}=voidBasis(direction);
  // Camera origin can still be in air while the front clipping plane cuts rock.
  const reach=.085,wide=.043*clamp(aspect,.55,2.8),tall=.048;
  const check=(x,y)=>blocked(eye.map((v,i)=>v+front[i]*reach+right[i]*wide*x+up[i]*tall*y));
  if(check(0,0))return true;
  let corners=0;
  for(const x of [-1,1])for(const y of [-1,1])if(check(x,y)&&++corners>=2)return true;
  return false;
}
export function stepVoidSwimmer(previous,clipped,now,eye,direction){
  if(!clipped)return null;
  const stable=previous&&previous.front.reduce((n,v,i)=>n+v*direction[i],0)>.93;
  const prev=(stable?previous:null)??{start:now,eye:[...eye],...voidBasis(direction),
    phase:Math.sin(eye[0]*8.17+eye[2]*2.39)*5,
    side:Math.sin(eye[0]*3.63-eye[2]*7.82)<0?-1:1};
  const age=Math.max(0,now-prev.start);
  const trust=smooth((age-.65)/.44);
  const drift=smooth((age-.65)/5.05);
  const near=SWIMMER_NEAR_GAP+SWIMMER_EYE_DEPTH;
  const forward=8.7-(8.7-near)*drift;
  const offset=prev.side*(1.16-.91*drift)+Math.sin(age*1.23+prev.phase)*(.30-.23*drift);
  const lift=.16+Math.sin(age*1.83+prev.phase)*(.18-.12*drift);
  const anchored=prev.eye.map((v,i)=>v+prev.front[i]*forward+prev.right[i]*offset+prev.up[i]*lift);
  const delta=anchored.map((v,i)=>v-eye[i]),dist=Math.hypot(...delta);
  const bearing=dist<.01?prev.front:delta.map(v=>v/dist);
  const easeIn=smooth((drift-.72)/.28);
  const radius=Math.max(near,dist)*(1-easeIn)+near*easeIn;
  const pos=eye.map((v,i)=>v+bearing[i]*radius);
  return {...prev,age,approach:drift,alpha:trust,pos,look:bearing.map(v=>-v)};
}

const noise=n=>{let x=n|0;x=Math.imul(x^(x>>>16),0x45d9f3b);x=Math.imul(x^(x>>>16),0x45d9f3b);return ((x^(x>>>16))>>>0)/4294967296;};
const QUIET_HEAD=Object.freeze({x:0,y:0,roll:0});
export function voidSwimmerHead(age,phase,approach=0,motion=true){
  if(!motion)return QUIET_HEAD;
  const seed=Math.trunc(phase*8191),period=Math.floor(age/.73),clock=age-period*.73;
  const opening=.035+noise(seed+period*121+44)*.31;
  const burst=.115+noise(seed+period*73-288)*.225;
  if(clock<opening||clock>opening+burst)return QUIET_HEAD;
  const ticks=23+noise(seed+period*97+71)*8;
  const sample=seed+period*757+Math.floor((clock-opening)*ticks)*101;
  const weight=(.60+.40*approach)*(.58+noise(sample+9)*.42);
  return {x:(2*noise(sample+1)-1)*.063*weight,
    y:(2*noise(sample+13)-1)*.058*weight,roll:(2*noise(sample+51)-1)*.38*weight};
}
