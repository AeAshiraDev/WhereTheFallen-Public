import {craftRecovery,meltRecovery} from './material-recovery.js?v=kit1';
export const SKILL_KEY='wildgrid-survival-skills-v1';
const lanes={
  driving:{name:'Driver',color:'#8dbdff',activity:'Drive an assembled vehicle with the Helm. Real powered travel earns XP.',nodes:[
    ['deckhand','Deckhand',6,'12% less damage from hostile melee while aboard','helm'],
    ['sea_legs','Sea Legs',14,'20% less fall damage when landing on a vehicle','boot'],
    ['quartermaster','Quartermaster',26,'25% less food spent on movement while aboard','basket'],
    ['steady_helm','Steady Helm',42,'20% faster throttle response while driving','helm'],
    ['lookout','Lookout',63,'14% less damage from hostile melee while aboard','shield'],
    ['dockmaster','Dockmaster',83,'25% faster braking response when you release or zero the throttle','hand']
  ]},
  mining:{name:'Mining',color:'#72dfd1',activity:'Mine natural blocks. Stone and ore grant more XP.',nodes:[
    ['quick_chip','Quick Chip',6,'+25% mining speed.','pick'],['tempered','Tempered Edge',15,'30% chance to prevent pickaxe wear.','shield'],
    ['deep_rhythm','Deep Rhythm',34,'Another +15% mining speed with a pickaxe.','spark'],['ore_mend','Ore Mender',52,'Natural ore restores 2 durability to your pickaxe.','gem'],
    ['vein','Vein Echo',76,'Mine up to 16 connected ores within 5 blocks. Extra blocks cost half durability, rounded up.','vein'],['evertool','Evertool',94,'Mining never wears tools, but mining speed is halved.','lock'],
    ["quarry","Quarry Hand",12,"+20% speed on stone and rock that are not ores.","anvil"],
    ["survey","Ore Scholar",23,"Earn 30% more Mining XP from natural ore.","gem"],
    ["rubble","Clean Fracture",44,"15% chance of an extra cobblestone from natural stone.","parts"],
    ["prospect","Prospector",67,"12% chance of a second drop from a natural ore block.","copy"],
  ]},
  running:{name:'Mobility',color:'#a5e67e',activity:'Walk, sprint, swim or finish a ledge climb.',nodes:[
    ['strider','Strider',6,'Take 8% less hostile melee and projectile damage while sprinting on the ground.','boot'],['endurance','Long Breath',15,'Sprinting uses 25% less food.','leaf'],
    ['grip','Gecko Grip',32,'Take 15% less fall damage.','hand'],['second_wind','Second Wind',58,'Sprinting uses 10% less food.','spark'],
    ['trailborn','Trailborn',90,'Take 12% less hostile melee and projectile damage while sprinting on the ground; sprinting uses 20% less food.','wing'],
    ["footwork","Quickstep",10,"Upright walking uses 10% less food.","boot"],
    ["sneakstep","Soft Step",22,"Sneaking uses 20% less food.","leaf"],
    ["swim_kick","River Kick",42,"Swimming uses 15% less food.","wing"],
    ["tumble","Safe Landing",70,"25% less fall damage. Tap Sneak in the last 1s of a fall for 55% less. A perfect tap in the last 0.075s absorbs 8 HP, then reduces the rest by 55%.","shield"],
    ["trail_xp","Wayfarer",82,"Earn 30% more Mobility XP from sprinting and climbing.","spark"],
  ]},
  crafting:{name:'Crafting',color:'#f5ce80',activity:'Craft with materials that cannot all be recovered. Salvage and refinishing grant no XP.',nodes:[
    ['practice','Workshop Practice',6,'Gain 25% more Crafting XP.','bench'],['care','Careful Hands',24,'25% chance to prevent tool and armor wear while equipped.','hand'],
    ['spare','Spare Parts',50, '18% chance to keep one ingredient on selected non-recyclable recipes.','parts'],['double','Perfect Copy',86,'12% chance to double the output on selected non-recyclable recipes.','copy'],
    ["woodwork","Woodworker",12,"Earn 50% more Crafting XP from wood recipes that consume resources.","bench"],
    ["mason","Mason's Eye",18,"Earn 50% more Crafting XP from mineral recipes.","ingot"],
    ["toolsmith","Toolsmith",33,"Earn 50% more Crafting XP from tools and armor.","anvil"],
    ["wick","Wick Twister",43,"Get one additional torch per recipe.","fire"],
    ["efficient","Measured Cuts",64,"Add 8 percentage points to Spare Parts if both are equipped.","parts"],
    ["finisher","Finisher",76,"Add 8 percentage points to Perfect Copy if both are equipped.","gem"],
  ]},
  smelting:{name:'Smelting',color:'#ff9c6a',activity:'Complete furnace recipes. Recycling grants no XP.',nodes:[
    ['hot','Hot Draft',6,'Smelt 25% faster.','fire'],['fuel','Long Flame',20,'New fuel burns 35% longer.','coal'],
    ['yield','Rich Pour',58,'18% chance for an extra ingot or coal from ore.','ingot'],['parallel','Triple Hearth',88,'All 3 furnace lanes can smelt together on the same fuel.','furnace'],
    ["char_heat","Charcoal Bed",12,"Smelt logs into charcoal 20% faster.","fire"],
    ["kindling","Kindling Keeper",28,"Sticks, planks and plant fuel burn 25% longer.","leaf"],
    ["stone_heat","Kiln Keeper",40,"Smelt stone 25% faster.","anvil"],
    ["metal_heat","Metal Heat",50,"Smelt raw iron and iron ore 20% faster.","ingot"],
    ["forge_xp","Forge Routine",66,"Earn 35% more Smelting XP.","spark"],
    ["rich_heat","Clean Pour",76,"Add 10 percentage points to Rich Pour if both are equipped.","gem"],
  ]},
  combat:{name:'Combat',color:'#f498a8',activity:'Land hits and defeat hostile creatures.',nodes:[
    ['crit','Keen Strike',6,'15% chance to deal 1.5× melee damage.','sword'],['guard','Iron Guard',14,'Take 16% less melee damage.','shield'],
    ['battle_wear','Battle Temper',26,'30% chance to prevent weapon or armor wear in combat.','anvil'],['dodge','Afterimage',40,'12% chance to evade a creature’s hit.','wing'],
    ['cleave','Crescent',56,'Sword hits also strike up to 2 visible nearby hostile creatures for 45% damage.','crescent'],
    ['reflect','Thornwake',69,'Reflect 25% of damage actually taken back to the attacker.','thorn'],['blood','Last Breath',83,'Recover 2 HP on a hostile kill.','heart'],
    ['chain','Hunt Chain',94,'Kills grant +12% melee damage for 12 seconds, stacking up to 3 times.','chain'],
    ["edge","Honed Edge",19,"Swords deal 1 extra damage before multipliers.","sword"],
    ["veteran","Battle Memory",48,"Gain 30% more Combat XP from hits and kills.","spark"],
  ]},
  forestry:{name:'Forestry',color:'#a4df95',activity:'Chop natural or grown trees and harvest leaves.',nodes:[["fell_fast","Quick Hew",6,"Chop logs 20% faster.","axe"],["seed_eye","Seedfinder",12,"Increase sapling drop chance from leaves to 12%.","sapling"],["axe_keep","Hardened Haft",20,"35% chance to prevent axe wear while chopping.","shield"],["brush","Brushcutter",28,"Clear leaves 35% faster.","sickle"],["twigs","Kindling Gatherer",37,"Extra 15% chance of a stick when leaves fall.","parts"],["nursery","Nursery",48,"Saplings planted while equipped grow 30% faster.","sapling"],["log_bonus","Timber Yield",60,"18% chance of an extra log when harvesting a real tree.","log"],["replant","New Roots",72,"Automatically replants the same species when a tree base is cleared.","sapling"],["whole_tree","Timberfall",84,"Chop a tree at its base to fell up to 64 logs with an axe. Costs axe durability.","axe"],["forester","Old Growth",94,"Gain 50% more Forestry XP and 10 percentage points more extra-log chance with Timber Yield.","tree"]]},
  farming:{name:'Farming',color:'#e0bd76',activity:'Harvest ripe cultivated berries by hand. Automatic harvests do not grant XP.',nodes:[
    ['farm_growth','Green Thumb',6,'Crops planted with this skill grow 30% faster.','crop'],
    ['farm_yield','Berry Basket',12,'25% chance for one extra berry per ripe harvest.','basket'],
    ['farm_hoe','Gentle Hoe',20,'35% chance to till soil without wearing the hoe.','hoe'],
    ['farm_seed','Seed Saver',30,'35% chance to find one extra seed when harvesting ripe berries.','seed'],
    ['farm_guide','Field Guide',40,'Look at a crop to see how long until it is ripe.','clock'],
    ['farm_replant','Second Sowing',50,'Spend one berry from each ripe harvest to replant. Hold Sneak while breaking to clear the crop instead.','sprout_loop'],
    ['farm_row','Row Sowing',62,'Plant up to 32 connected tilled plots within 6 blocks. Costs one seed per crop. Sneak to plant just one.','furrows'],
    ['farm_pick','Quick Pick',74,'Click or use Place on a ripe crop to harvest up to 16 ripe crops on connected tilled soil within 3 blocks.','sickle'],
    ['farm_pouch','Harvest Pouch',86,'Hand-picked crops go into your pack first. Overflow drops on the ground.','pouch'],
    ['farm_sweep','Field Sweep',92,'Harvest up to 96 ripe crops within 12 blocks of the target, along the same tilled field. Sneak to harvest just one.','furrows'],
    ['farm_auto','Everberry',96,'Ripe crops within 24 blocks drop their harvest and replant after 4 world seconds. Costs one berry. No offline farming or XP.','everberry'],
  ]},
};
// Keep existing perk IDs so old equipment and toggle choices carry forward after redesign.
const utility=Object.freeze({
  mining:[
    ["ore_readout","Ore Readout",18,"Looking at ore shows the tool needed or the time to mine it with your current tool.","gem"],
    ["ore_satchel","Ore Sense",46,"Outline ore through solid blocks within 5 blocks of your body. Natural ore still goes to your pack first.","gem"]
  ],
  running:[
    ["ledge_assist","Ledge Assist",16,"Take 10% less fall damage.","hand"],
    ["trail_coast","Pace Gauge",47,"Show measured horizontal speed in blocks per second while moving, plus your current sprint momentum.","boot"]
  ],
  crafting:[
    ["starred_open","Starred Opener",16,"Open the recipe book to Favorites when you have starred recipes. Other tabs are still available.","bench"],
    ["bench_clear","Workshop Ledger",38,"Preview guaranteed output and Crafting XP for the batch in your grid, before taking the result.","parts"]
  ],
  smelting:[
    ["fuel_forecast","Fuel Forecast",16,"See the remaining fuel time in the current flame and the fuel stack, including equipped perks.","coal"],
    ["forge_collect","Collect Outputs",43,"Adds a Take all button for all three furnace outputs. Items that do not fit stay in the furnace.","furnace"]
  ],
  combat:[
    ["read_fight","Read the Fight",16,"Aiming at a hostile shows its health bar, distance, and estimated hits to defeat it without crits.","sword"],
    ["backup_blade","Gear Check",61,"When aiming at a hostile, see the remaining uses of your equipped weapon and your armor guard.","shield"]
  ],
  forestry:[
    ["tree_label","Tree Labels",16,"Look at a log or leaf to see the tree or sapling type.","sapling"],
    ["timber_satchel","Timber Satchel",53,"Logs and saplings from hand harvesting go into your pack first. Overflow drops normally.","log"]
  ],
  farming:[
    ["soil_scout","Field Survey",16,"Look at tilled soil or a crop to count ripe and growing crops, seeds needed for empty plots, and blocked plots. Scans connected soil up to 6 blocks away.","furrows"],
    ["seed_resupply","Crop Watch",66,"Looking at a planted crop shows its exact growth percent and estimated time until harvest in m:ss.","clock"]
  ]
});
// Each node has a signature effect and two independently applied perks.
const perks={
  deckMelee12:[.12,'12% less hostile melee damage while aboard'], deckMelee14:[.14,'14% less hostile melee damage while aboard'],
  deckFood20:[.20,'20% less food spent moving aboard'],deckFood25:[.25,'25% less food spent moving aboard'],
  deckPace8:[.08,'+8% movement speed while walking, sneaking or sprinting aboard'],deckPace12:[.12,'+12% movement speed while walking, sneaking or sprinting aboard'],
  deckFall20:[.20,'20% less fall damage when landing on a vehicle'],deckFall15:[.15,'15% less fall damage when landing on a vehicle'],
  deckHeal12:[.12,'+12% natural healing rate while aboard'],deckHeal8:[.08,'+8% natural healing rate while aboard'],deckHeal15:[.15,'+15% natural healing rate while aboard'],
  deckRecovery25:[.25,'25% less food spent on natural healing aboard'],
  helmsAccel20:[.20,'20% faster throttle response while driving'],helmsAccel10:[.10,'10% faster throttle response while driving'],
  helmsSteer15:[.15,'15% stronger steering while driving'],helmsSteer10:[.10,'10% stronger steering while driving'],
  helmsBrake25:[.25,'25% faster braking response at zero throttle'],
  chip:[.06,'+6% non-wood mining speed'], stone:[.05,'+5 percentage points for extra natural stone drops'], ore:[.035,'+3.5 percentage points for extra natural ore drops'], pick:[.045,'+4.5 percentage points to save pickaxe wear'],
  footFuel:[.025,'2.5% less food spent moving without sprinting'], runGuard:[.025,'2.5% less hostile melee and projectile damage while sprinting on the ground (sprint reduction capped at 25%)'], swimFuel:[.04,'4% less food spent swimming'], ration:[.035,'3.5% less sprint food drain'], fallPad:[.03,'3% less fall damage'],
  save:[.025,'+2.5 percentage points to save one ingredient on eligible recipes'], copy:[.018,'+1.8 percentage points to double eligible recipe output'], gear:[.025,'+2.5 percentage points to save tool and armor wear'],
  smelt:[.045,'+4.5% furnace speed (not recycling)'], fuel:[.045,'+4.5% duration for newly lit fuel'], glass:[.09,'+9% glass smelting speed'], ingot:[.035,'+3.5 percentage points for an extra ore output'],
  strike:[.03,'+3% melee damage'], armor:[.03,'3% less hostile melee damage'], precision:[.025,'+2.5 percentage points to crit with melee'], evade:[.018,'+1.8 percentage points to evade a hostile hit'],
  chop:[.045,'+4.5% log chopping speed'], leaf:[.065,'+6.5% leaf clearing speed'], sprouts:[.027,'+2.7 percentage points for saplings from leaves'], sticks:[.035,'+3.5 percentage points for sticks from leaves'], timber:[.03,'+3 percentage points for an extra log from a tree'],
  crop:[.055,'+5.5% growth for new berry plantings'], fruit:[.045,'+4.5 percentage points for an extra berry on hand harvest'], seed:[.055,'+5.5 percentage points for an extra seed on hand harvest'], hoe:[.055,'+5.5 percentage points to save hoe wear']
};
const bundles={
  deckhand:'deckMelee12 deckFood20 deckPace8',sea_legs:'deckFall20 deckPace12 deckHeal12',
  quartermaster:'deckFood25 deckRecovery25 deckHeal8',steady_helm:'helmsAccel20 helmsSteer15 deckFall15',
  lookout:'deckMelee14 deckHeal15 helmsAccel10',dockmaster:'helmsBrake25 helmsSteer10 deckFall15',
  quick_chip:'pick stone',tempered:'chip stone',deep_rhythm:'pick ore',ore_mend:'chip ore',vein:'pick ore',evertool:'stone ore',
  quarry:'pick stone',survey:'chip ore',rubble:'chip pick',prospect:'chip pick',ore_readout:'chip pick',ore_satchel:'ore pick',
  strider:'runGuard ration',endurance:'runGuard fallPad',grip:'footFuel ration',second_wind:'runGuard ration',trailborn:'runGuard swimFuel',
  footwork:'footFuel fallPad',sneakstep:'footFuel fallPad',swim_kick:'swimFuel footFuel',tumble:'fallPad footFuel',trail_xp:'runGuard ration',ledge_assist:'fallPad swimFuel',trail_coast:'footFuel ration',
  practice:'save gear',care:'save copy',spare:'copy gear',double:'save gear',woodwork:'save gear',mason:'copy save',
  toolsmith:'gear copy',wick:'save gear',efficient:'copy gear',finisher:'save gear',starred_open:'save copy',bench_clear:'copy gear',
  hot:'fuel ingot',fuel:'smelt glass',yield:'fuel glass',parallel:'smelt fuel',char_heat:'fuel smelt',kindling:'smelt glass',
  stone_heat:'fuel glass',metal_heat:'fuel ingot',forge_xp:'smelt fuel',rich_heat:'smelt fuel',fuel_forecast:'fuel glass',forge_collect:'smelt ingot',
  crit:'strike evade',guard:'precision strike',battle_wear:'strike armor',dodge:'armor precision',cleave:'strike precision',reflect:'armor evade',
  blood:'armor strike',chain:'precision evade',edge:'precision armor',veteran:'strike evade',read_fight:'precision armor',backup_blade:'strike armor',
  fell_fast:'sprouts timber',seed_eye:'leaf sticks',axe_keep:'chop timber',brush:'sprouts sticks',twigs:'leaf sprouts',nursery:'chop sprouts',
  log_bonus:'chop leaf',replant:'sprouts leaf',whole_tree:'chop timber',forester:'chop leaf',tree_label:'chop sprouts',timber_satchel:'chop timber',
  farm_growth:'fruit hoe',farm_yield:'crop seed',farm_hoe:'crop seed',farm_seed:'crop fruit',farm_guide:'crop hoe',farm_replant:'crop fruit',
  farm_row:'crop hoe',farm_pick:'fruit seed',farm_pouch:'fruit seed',farm_sweep:'crop seed',farm_auto:'fruit seed',soil_scout:'crop hoe',seed_resupply:'crop seed'
};
const signatures={
  evertool:'45% chance to save pickaxe wear, without slowing mining',
  vein:'Mine up to 16 connected natural ores (range 5); Sneak to mine one',
  efficient:'8% chance to save one ingredient on eligible recipes, even without Spare Parts',
  finisher:'8% chance to double eligible recipe output, even without Perfect Copy',
  rich_heat:'10% chance of one extra ore output, even without Rich Pour',
  forester:'Earn 50% more Forestry XP from real trees',
  crit:'15% chance to deal 1.5× melee damage',
  dodge:'12% chance to evade a hostile melee hit',
  tumble:'25% less fall damage; time Sneak to soften the landing further',
  farm_auto:'Nearby crops auto-harvest and replant using one berry (manual equip; no XP)'
};
export const SKILL_LANES=Object.freeze(Object.fromEntries(Object.entries(lanes).sort(([a],[b])=>Number(a==='driving')-Number(b==='driving')).map(([id,l])=>[
  id,Object.freeze({...l,nodes:Object.freeze([...l.nodes,...(utility[id]??[]).map(row=>[...row,true])]
    .sort((a,b)=>a[2]-b[2]).map(([id,name,oldLevel,description,icon,qol=false])=>{
      const level=2+Math.floor((oldLevel-6)*.30);
      const keys=Object.freeze(bundles[id].split(' '));
      const effects=Object.freeze(keys.length===3?keys.map(k=>perks[k][1]):[signatures[id]??description,...keys.map(k=>perks[k][1])]);
      return Object.freeze({id,name,level,description:effects.join(' • '),effects,keys,icon,qol,manual:id==='farm_auto'});
    }))})
])));
export function sprintDamageFactor(actor,hostile,active,bonus){
  if(!hostile||!actor.sprinting||!actor.grounded||!actor.moving)return 1;
  return 1-Math.min(.25,(active('strider')?.08:0)+(active('trailborn')?.12:0)+bonus('runGuard'));
}
export function masteryBonuses(active){
  const totals=Object.create(null);
  for(const id of active)for(const k of indexed.get(id)?.[1].keys??[])totals[k]=(totals[k]??0)+perks[k][0];
  return totals;
}
const indexed=new Map(Object.entries(SKILL_LANES).flatMap(([id,l])=>l.nodes.map(n=>[n.id,[id,n]])));
const laneIds=Object.keys(SKILL_LANES);
export const levelXP=level=>{const n=Math.max(0,Math.min(99,Math.floor(level)-1));return 18*n+Math.round(1.55*n*n);};
const CAP=levelXP(100);
export const SKILL_XP_RATE=3;
export const skillActivityXP=base=>base*SKILL_XP_RATE;
export function skillLevel(xp){let lo=1,hi=100;while(lo<hi){const m=(lo+hi+1)>>1;if(levelXP(m)<=xp)lo=m;else hi=m-1;}return lo;}
const SLOT_LEVELS=[4,6,8,10,12,15,18,21,24,27,30,33];
export const nextSkillSlot=(level,lane)=>SLOT_LEVELS.find((v,i)=>v>level&&(!lane||i+1<SKILL_LANES[lane].nodes.length))??null;
export const skillSlots=(lane,level)=>level>=100?SKILL_LANES[lane].nodes.length:Math.min(SKILL_LANES[lane].nodes.length,1+SLOT_LEVELS.filter(lv=>lv<=level).length);
const empty=()=>Object.fromEntries(laneIds.map(k=>[k,{xp:0,active:[],paused:[]}]));
export function validSkills(v){
  return !!v&&v.version===1&&!!v.lanes&&Object.keys(v.lanes).every(k=>laneIds.includes(k))&&laneIds.every(k=>{
    if((k==='forestry'||k==='farming'||k==='driving')&&!Object.hasOwn(v.lanes,k))return true;
    const l=v.lanes[k];if(!l||!Number.isFinite(l.xp)||l.xp<0||l.xp>CAP||!Array.isArray(l.active))return false;
    const level=skillLevel(l.xp);
    if(Object.hasOwn(l,'paused')&&(!Array.isArray(l.paused)||l.paused.length>SKILL_LANES[k].nodes.length||new Set(l.paused).size!==l.paused.length||l.paused.some(id=>indexed.get(id)?.[0]!==k||indexed.get(id)[1].level>level||l.active.includes(id))))return false;
    return l.active.length<=skillSlots(k,level)&&new Set(l.active).size===l.active.length&&l.active.every(id=>indexed.get(id)?.[0]===k&&indexed.get(id)[1].level<=level);
  });
}
export function makeSkills(storage,onUnlock=()=>{}){
  let lanes=empty(), enabled=new Set(),rev=0, dirty=false,elapsed=0,stats=null;
  function save(){
    if(!dirty)return true;
    try{storage.setItem(SKILL_KEY,JSON.stringify({version:1,lanes}));dirty=false;elapsed=0;return true;}catch{return false;}
  }
  function autoEquip(k,lv){
    const l=lanes[k],max=skillSlots(k,lv);
    for(const n of SKILL_LANES[k].nodes){
      if(n.level>lv||l.active.length>=max)break;
      if(n.manual||enabled.has(n.id)||l.paused.includes(n.id))continue;
      l.active.push(n.id);enabled.add(n.id);dirty=true;stats=null;
    }
  }
  function load(){
    lanes=empty();enabled.clear();dirty=false;elapsed=0;rev++;stats=null;
    try{
      const v=JSON.parse(storage.getItem(SKILL_KEY));
      if(validSkills(v)){
        lanes={...empty(),...v.lanes};enabled=new Set(Object.values(lanes).flatMap(l=>l.active));
        for(const k of laneIds){
          const l=lanes[k],lv=skillLevel(l.xp);
          if(!Object.hasOwn(l,'paused')){l.paused=[];dirty=true;}
          autoEquip(k,lv);
        }
        save();
      }
    }catch{}
  }
  function gain(k,n){
    const l=lanes[k];if(!l||!Number.isFinite(n)||n<=0||l.xp>=CAP)return;
    const was=skillLevel(l.xp);
    l.xp=Math.min(CAP,l.xp+n);dirty=true;rev++;
    const now=skillLevel(l.xp);if(now===was)return;
    const opened=SKILL_LANES[k].nodes.filter(s=>s.level>was&&s.level<=now);
    if(opened.length||SLOT_LEVELS.some(lv=>was<lv&&lv<=now)){autoEquip(k,now);save();onUnlock(k,now,opened);}
  }
  function toggle(id){
    const match=indexed.get(id);if(!match)return 'locked';
    const [k,n]=match,l=lanes[k],level=skillLevel(l.xp);
    if(level<n.level)return 'locked';
    if(enabled.has(id)){enabled.delete(id);l.active=l.active.filter(s=>s!==id);l.paused.push(id);}
    else{if(l.active.length>=skillSlots(k,level))return 'full';enabled.add(id);l.active.push(id);l.paused=l.paused.filter(s=>s!==id);}
    rev++;dirty=true;stats=null;save();return 'ok';
  }
  return {load,save,reset(){lanes=empty();enabled.clear();stats=null;rev++;dirty=true;save();},has:id=>enabled.has(id),bonus:key=>(stats??=masteryBonuses(enabled))[key]??0,gain,gainActivity:(lane,base)=>gain(lane,skillActivityXP(base)),toggle,
    tick(dt){if(dirty&&(elapsed+=dt)>=4){elapsed=0;save();}},get revision(){return rev;},
    view:k=>{const l=lanes[k],level=skillLevel(l.xp);return {...l,active:l.active.slice(),paused:l.paused.slice(),level,slots:skillSlots(k,level),progress:level===100?1:(l.xp-levelXP(level))/(levelXP(level+1)-levelXP(level))};},
  };
}

// These recipes cannot be salvaged back into the ingredients used here.
export function skillCraftXP(r){
  if(r.recovery||r.refinish)return 0;
  const input=r.rows?.flat().filter(id=>id!=='.')??[];
  const refund=craftRecovery({id:r.id,count:r.count})??meltRecovery({id:r.id,count:r.count});
  const recovered=refund&&input.every(id=>id===refund.id||id==='plank'&&refund.id.endsWith('_planks'))?refund.count:0;
  return Math.max(0,input.length-recovered);
}
export function craftSkillPlan(match,active,random=Math.random,bonus=()=>0){
  const r=match.recipe,stack={id:r.id,count:r.count};
  const safe=!r.recovery&&!r.refinish&&!craftRecovery(stack)&&!meltRecovery(stack);
  const copy=(active('double')?.12:0)+(active('finisher')?.08:0)+bonus('copy');
  const save=(active('spare')?.18:0)+(active('efficient')?.08:0)+bonus('save');
  return {extra:(r.id==='torch'&&safe&&active('wick')?1:0)+(safe&&copy>0&&random()<Math.min(.45,copy)?r.count:0),
    spare:safe&&match.indices.length>1&&save>0&&random()<Math.min(.55,save)?match.indices[Math.floor(random()*match.indices.length)]:-1};
}
export function nearbyOre(root,same,{limit=16,radius=5}={}){
  const out=[],fifo=[root],seen=new Set([root.join(',')]);
  for(let i=0;i<fifo.length&&out.length<limit-1;i++)for(const d of [[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]]){
    const p=fifo[i].map((v,j)=>v+d[j]),k=p.join(',');
    if(seen.has(k))continue;seen.add(k);
    if(p.reduce((n,v,j)=>n+Math.abs(v-root[j]),0)>radius||!same(...p))continue;
    out.push(p);fifo.push(p);if(out.length===limit-1)break;
  }
  return out;
}
