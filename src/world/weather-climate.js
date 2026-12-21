import {DAY_LENGTH} from '../survival/survival-day.js?v=halfdays1';
import {seedHash} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';

export const SEASON_DAYS=7;
export const SEASONS=Object.freeze(['spring','summer','autumn','winter']);
export const WEATHER_PRESETS=Object.freeze(['auto','clear','rain','fog','snow','wind']);
const YEAR=SEASON_DAYS*SEASONS.length,TAU=Math.PI*2;
const clamp=x=>Math.max(0,Math.min(1,x));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
const hash=(seed,slot,salt)=>{
 let n=seed^Math.imul(slot,0x9e3779b1)^salt;
 n=Math.imul(n^(n>>>16),0x7feb352d);
 n=Math.imul(n^(n>>>15),0x846ca68b);
 return ((n^(n>>>16))>>>0)/4294967296;
};

// 06:00 is day zero's origin, just like dayLabel and the world's sleep/save logic.
// Reading this is side-effect free: no weather history or per-peer RNG has to be saved.
export function seasonAt(seconds,season='auto',out={}){
 const days=Math.max(0,Number.isFinite(seconds)?seconds:0)/DAY_LENGTH;
 const forced=SEASONS.indexOf(season),day=Math.floor(days);
 out.day=day+1;out.year=1+Math.floor(day/YEAR);
 out.seasonIndex=forced>=0?forced:Math.floor(day/SEASON_DAYS)%SEASONS.length;
 out.season=SEASONS[out.seasonIndex];
 out.seasonDay=day%SEASON_DAYS+1;
 out.seasonPhase=(days%SEASON_DAYS)/SEASON_DAYS;
 return out;
}

// Five front centres per day; crossover time and duration vary by seed. Adjacent
// identical fronts coalesce into longer spells. All weights below are normalized.
//                         precipitation, fog, cloud, wind
const CLEAR= [0,.025,.09,.18],WET=[1,.36,.96,.56],MIST=[0,.92,.68,.13],WIND=[0,.025,.44,.90];
const FRONTS=5,SPAN=DAY_LENGTH/FRONTS;
function front(seed,slot,forcedSeason){
 if(slot===0&&forcedSeason<0)return CLEAR; // First morning of a new world only.
 const s=forcedSeason>=0?forcedSeason:Math.floor((slot+.5)/(FRONTS*SEASON_DAYS)+4)%4;
 const r=hash(seed,slot,0x29a53b17);
 // Warm summers are clearer; damp autumn mornings favour mist and stronger wind.
 const wet=s===1?.18:s===2?.32:s===3?.38:.36;
 const dawn=(slot%FRONTS)===0;
 const mist=(s===2?.22:s===1?.06:.115)+(dawn?.085:0);
 return r<wet?WET:r<wet+mist?MIST:r<wet+mist+(s===2?.21:.145)?WIND:CLEAR;
}
const water=/ocean|lake|river|sea(?:_|$)|coral_gardens|kelp_forest|basalt_vents|abyssal_trench|sediment_basin/;
const seasonal=/^(?:legacy|plains|sunflower_plains|meadow|windswept_hills|windswept_gravelly_hills|windswept_forest|forest|flower_forest|birch_forest|old_growth_birch_forest|dark_forest|dappled_forest|cherry_grove|pale_garden)$/;
const frost=/^(?:frozen_|deep_frozen_|snowy_|ice_spikes$|jagged_peaks$|grove$)/;
const cool=/taiga|cold_ocean|moonveil_woods|stony_peaks/;
const hot=/jungle|savanna|emberwood|warm_ocean|coral_gardens|mangrove/;
const dry=/desert|badlands/;
const marsh=/swamp|giantcap_hollows|pale_garden/;

export function snowZone(zone,season){
 if(water.test(zone)||dry.test(zone)||hot.test(zone))return false;
 return frost.test(zone)||(season==='winter'&&(cool.test(zone)||seasonal.test(zone)));
}
export function columnZone(col){
 return col.marine||((col.waterY??-1)>col.top?'lake':col.biome);
}

// X/Z wind is a vector with length wind (0..1). Temperature is in game ยฐC.
// A caller reusing an output object can keep the render loop allocation-free.
export function weatherAt({seconds=0,seed=null,biome='plains',temperature=0,preset='auto',season='auto'}={},out={}){
 const t=Number.isFinite(seconds)?Math.max(0,seconds):0;
 seasonAt(t,season,out);
 const seedId=typeof seed==='number'?seed|0:seedHash(seed);
 const phase=(t%DAY_LENGTH)/DAY_LENGTH,forced=SEASONS.indexOf(season);
 const yearly=forced>=0?(forced+.5)/4:(t%(DAY_LENGTH*YEAR))/(DAY_LENGTH*YEAR);
 const summer=Math.cos(TAU*(yearly-.375)),daily=Math.cos(TAU*(phase-.33));
 const zone=typeof biome==='string'?biome:biome?.id??'plains';
 const isDry=dry.test(zone),isCold=frost.test(zone),isHot=hot.test(zone)||isDry;
 out.canSnow=snowZone(zone,out.season);
 out.arid=isDry;
 const offset=isDry?19:isCold?-19:isHot?13:cool.test(zone)?-6:0;
 const local=Number.isFinite(temperature)?Math.max(-1,Math.min(1,temperature))*9:0;
 const temp=9+summer*(isCold?6:isHot?9:15)+daily*2.4+offset+local;
 out.temperature=out.canSnow?Math.min(-1,temp):Math.max(2,temp);

 const slot=Math.floor(t/SPAN),fraction=(t%SPAN)/SPAN;
 const mid=slot===0&&forced<0?.70:.30+hash(seedId,slot,0x1e1ac93b)*.40;
 const fade=.052+hash(seedId,slot,0x39e8e76c)*.038;
 const blend=smooth(mid-fade,mid+fade,fraction);
 const a=front(seedId,slot,forced),b=front(seedId,slot+1,forced);
 const wet=mix(a[0]*(.59+.41*hash(seedId,slot,231)),b[0]*(.59+.41*hash(seedId,slot+1,231)),blend);
 let precipitation=wet;
 let fog=mix(a[1],b[1],blend)*(isDry?.25:1);
 if(marsh.test(zone))fog+=.20*(.5+.5*Math.cos(TAU*phase));
 let overcast=mix(a[2],b[2],blend)*(isDry?.51:1);
 let breeze=mix(a[3],b[3],blend);
 // The legacy snow command requests the same front, never a biome override.
 switch(preset){
  case 'rain':case 'snow':precipitation=.96;fog=.27;overcast=.95;breeze=.58;break;
  case 'fog':precipitation=0;fog=.98;overcast=.70;breeze=.12;break;
  case 'wind':precipitation=0;fog=0;overcast=.43;breeze=.94;break;
  case 'clear':precipitation=fog=overcast=0;breeze=.08;break;
 }
 if(isDry)precipitation=0;
 const rain=out.canSnow?0:precipitation,snow=out.canSnow?precipitation:0;
 const bearing=TAU*hash(seedId,0,0x35f1a227);
 const gust=.57*Math.sin(t*.47+bearing)+.27*Math.sin(t*1.09-bearing)+.16*Math.cos(t*.185+2*bearing);
 const heading=bearing+1.8*Math.sin(t*.004+bearing)+.42*Math.sin(t*.026-bearing)+.1*gust;
 out.wind=clamp(breeze*(1+.21*gust));
 out.windX=out.wind*Math.cos(heading);out.windZ=out.wind*Math.sin(heading);
 out.rain=rain;out.snow=snow;out.fog=clamp(fog);out.overcast=overcast;
 out.kind=rain+snow>.15?(snow>rain?'snow':'rain'):fog>.50?'fog':breeze>.66?'wind':'clear';
 return out;
}
