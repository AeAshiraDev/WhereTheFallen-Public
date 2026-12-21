
export const MAX_HEALTH = 20;
export const MAX_FOOD = 20;
const FAST_REGEN_SECONDS=.5,BASE_REGEN_SECONDS=4,HUNGRY_REGEN_SECONDS=12,STARVE_SECONDS=4;
const START_SATURATION=5;
const KEY = 'wildgrid-survival-vitals-v1';
export const validHealth=n=>Number.isFinite(n)&&n>=0&&n<=MAX_HEALTH&&Number.isInteger(n*8);
export function fallDamage(drop) {
  return Number.isFinite(drop) ? Math.max(0, Math.ceil(drop - 3 - .01)) : 0;
}

export function createVitals(storage) {
  let health=MAX_HEALTH, cause='', peak=null,food=MAX_FOOD,saturation=START_SATURATION,regen=0,starve=0;
  const reasons=new Set(['fall','void','hunger','gloamling','brambleback','shade']);
  function load() {
    health=MAX_HEALTH; cause=''; peak=null;food=MAX_FOOD;saturation=START_SATURATION;regen=starve=0;
    try {
      const saved=JSON.parse(storage.getItem(KEY));
      if(Number.isFinite(saved?.food))food=Math.min(MAX_FOOD,Math.max(0,saved.food));
      if(saved)saturation=Number.isFinite(saved.saturation)?Math.min(food,Math.max(0,saved.saturation)):0;
      if(validHealth(saved?.health)){
        health=saved.health;
        if(health===0&&reasons.has(saved.cause))cause=saved.cause;
      }
    } catch {}
  }
  function save() {
    try {storage.setItem(KEY,JSON.stringify({health,cause,food,saturation}));} catch {}
  }
  function damage(amount,reason) {
    if(!health||!Number.isFinite(amount)||amount<.125)return false;
    const loss=Math.floor(amount*8)/8;
    const capped=reason==='hunger'?Math.min(loss,Math.max(0,health-1)):loss;
    if(capped<=0)return false;
    health=Math.max(0,health-capped);
    cause=health===0&&reasons.has(reason)?reason:'';
    save();return true;
  }
  function motion(before,after,grounded,gliding) {
    if(gliding){peak=null;return 0;}
    if(grounded) {
      const hurt=fallDamage((peak??before)-after);
      peak=null;
      return hurt;
    }
    peak=Math.max(peak??before,before,after);
    return 0;
  }
  function previewMeal(amount) {
    if(!health||!Number.isFinite(amount)||amount<=0||food>=MAX_FOOD-.001)return null;
    const nextFood=Math.min(MAX_FOOD,food+amount);
    return {food:nextFood,saturation:Math.min(nextFood,saturation+amount*.6)};
  }
  function eat(amount) {
    const next=previewMeal(amount);
    if(!next)return false;
    ({food,saturation}=next);
    starve=0;save();return true;
  }
  function activity(dt,traveled,sprinting,allowRegen=true,sprintCost=1,aboard=null,moveCost=1) {
    if(!health||!Number.isFinite(dt)||dt<=0)return '';
    const before=Math.ceil(food),beforeSat=Math.ceil(saturation);
    // No time-based drain: only actual movement and recovery spend food.
    spendEnergy(Number.isFinite(traveled)?Math.max(0,traveled)*(sprinting?.019*sprintCost:.003*moveCost)*(aboard?.movementCost??1):0);
    starve=food===0&&health>1?starve+dt:0;
    if(starve>=STARVE_SECONDS){starve-=STARVE_SECONDS;return 'starve';}
    if(!allowRegen||health>=MAX_HEALTH||food<=0)regen=0;
    else{
      // Progress is a fraction of the next HP, so moving or eating changes
      // the speed without restarting the recovery timer on every food change.
      const hunger=1-food/MAX_FOOD;
      const base=BASE_REGEN_SECONDS+(HUNGRY_REGEN_SECONDS-BASE_REGEN_SECONDS)*hunger**1.5;
      const boost=saturation>0?Math.max(0,1-hunger*10):0;
      const seconds=base+(FAST_REGEN_SECONDS-base)*boost;
      regen+=dt/seconds*(aboard?.healRate??1);
      if(regen+1e-8>=1){
        regen=Math.max(0,regen-1);
        health=Math.min(MAX_HEALTH,health+1);
        spendEnergy((.8+.7*boost)*(aboard?.healCost??1));
        save();return 'heal';
      }
    }
    if(Math.ceil(food)!==before||Math.ceil(saturation)!==beforeSat){save();return 'food';}
    return '';
  }
  function spendEnergy(amount){
    const used=Math.min(saturation,amount);
    saturation-=used;food=Math.max(0,food-(amount-used));
  }
  function restore(){health=MAX_HEALTH;food=MAX_FOOD;saturation=START_SATURATION;cause='';peak=null;regen=starve=0;save();}
  function heal(n){if(health<=0||health>=MAX_HEALTH)return false;health=Math.min(MAX_HEALTH,health+n);save();return true;}
  return {load,save,damage,motion,restore,eat,previewMeal,activity,heal,resetFall:()=>{peak=null;},
    get food(){return food;},get saturation(){return saturation;},
    get health(){return health;},get dead(){return health===0;},get cause(){return cause;}};
}
