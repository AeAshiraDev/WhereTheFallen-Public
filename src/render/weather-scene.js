import {leafPalette} from './seasonal-foliage.js?v=foliage1';
// Presentation follows the local climate sample without advancing the world clock.
const channels=['rain','snow','fog','overcast','wind','windX','windZ'];
const palette={
  spring:[.64,.79,.76,.98,1.01,.96],
  summer:[.68,.81,.85,1.02,1,.97],
  autumn:[.75,.65,.55,1.05,.99,.91],
  winter:[.63,.73,.84,.93,.98,1.06],
};
export const weatherFogStrength=w=>Math.min(1,Math.max(0,w.fog-.065)*1.05+w.rain*.15+w.snow*.23);
const skyMist=w=>{
  const m=Math.max(0,Math.min(1,(w.fog-.42)/.42));
  return m*m*(3-2*m);
};
export function weatherFogRange(base,w){
  const density=weatherFogStrength(w);
  if(density<.003)return base;
  // Keep nearby objects readable while distant terrain uses the same horizon as the sky.
  const mist=skyMist(w);
  const end=1/(1/base[1]+density*1.08/(32+28*mist));
  const start=Math.max(3,Math.min(base[0]*(1-density),end*(.22-.08*density)));
  // Keep the fade valid when a weather front pulls the end inside the clear-weather start.
  const blend=Math.min(1,density*5);
  const scaledStart=base[0]/base[1]*end;
  let fogStart=scaledStart+(start-scaledStart)*blend;
  fogStart+=(Math.max(fogStart,Math.min(9,end*.22))-fogStart)*mist;
  // Dense fog stays dense, and rain keeps its old range. Falling snow softly
  // veils the scene instead of replacing every distant mesh with the sky color.
  const snowy=Math.min(1,w.snow*1.4)*Math.max(0,1-w.rain*2.5);
  if(snowy<.001)return [fogStart,end];
  const reach=Math.max(end,Math.min(base[1],540));
  return [fogStart+(Math.min(base[0],reach*.30)-fogStart)*snowy,end+(reach-end)*snowy];
}
export function weatherSky(sky,w){
  const haze=weatherFogStrength(w),over=w.overcast,rain=w.rain,snow=w.snow;
  // Dense mist must hide sky and cloud silhouettes behind fully fogged geometry.
  const mist=skyMist(w);
  const day=Math.max(.24,Math.min(1,.39+sky.direct*.65));
  const mix=(a,b,s)=>a+(b-a)*s;
  const horizon=sky.horizon.map((v,i)=>mix(mix(mix(v,w.colors[i]*day,.15),[.59,.65,.71][i]*day,haze*.72+over*.13),[.64,.75,.86][i]*day,mist*.75));
  const stormColor=[.34,.40,.49],snowColor=[.57,.64,.71];
  const zenith=sky.zenith.map((v,i)=>mix(v,mix(mix([.42,.49,.58][i],stormColor[i],rain*.8),snowColor[i],snow*.6)*day,Math.min(.90,over*.82+haze*.18)));
  const tint=sky.tint.map((v,i)=>v*w.colors[i+3]*(1-over*.24-rain*.08));
  return {...sky,horizon,zenith,tint,mist,direct:sky.direct*(1-over*.83),stars:sky.stars*(1-Math.max(over,haze)*.94),veil:Math.min(1,over*.91+haze*.24)};
}
export function createWeatherView(){
  const state={...Object.fromEntries(channels.map(k=>[k,0])),colors:palette.spring.slice(),foliage:new Float32Array(leafPalette.spring)};
  let primed=false;
  function sample(target,dt){
    const step=Math.max(0,Math.min(.15,dt||0)),a=primed?1-Math.exp(-step*1.9):1;
    for(const k of channels)state[k]+=(target[k]-state[k])*a;
    // 6 seconds of blending hides abrupt hue changes when the calendar rolls over.
    const b=primed?1-Math.exp(-step*.25):1,colors=palette[target.season]??palette.spring;
    for(let i=0;i<colors.length;i++)state.colors[i]+=(colors[i]-state.colors[i])*b;
    const leaf=leafPalette[target.season]??leafPalette.spring;
    for(let i=0;i<4;i++)state.foliage[i]+=(leaf[i]-state.foliage[i])*b;
    primed=true;return state;
  }
  return {sample,state,reset(){primed=false;}};
}

