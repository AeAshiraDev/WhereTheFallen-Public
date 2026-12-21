export const FRAME_LIMITS = Object.freeze([30,40,45,60,75,90,120,144,165,240]);
export const RENDER_SCALES = Object.freeze([10,20,30,40,50,65,67,75,80,90,100]);
const FIXED_RESOLUTIONS=Object.freeze({"720p":[1280,720],"1080p":[1920,1080],"1080p-performance":[1536,864]});
export function normalizeRenderScale(value, fallback="720p"){
  if(typeof value==="string"&&Object.hasOwn(FIXED_RESOLUTIONS,value))return value;
  if(value==null||value==="")return fallback;
  const scale=Number(value);
  return scale===0||RENDER_SCALES.includes(scale)?scale:fallback;
}
export function renderPixelSize(width,height,dpr,setting,adaptivePercent=100){
  // Fit a fixed pixel budget to the viewport without stretching or using the DPR.
  if(typeof setting==="string"&&Object.hasOwn(FIXED_RESOLUTIONS,setting)){
    const [maxWidth,maxHeight]=FIXED_RESOLUTIONS[setting];
    const fit=Math.min(maxWidth/width,maxHeight/height);
    return {pixelWidth:Math.max(1,Math.round(width*fit)),pixelHeight:Math.max(1,Math.round(height*fit)),scale:setting};
  }
  const scale=setting||adaptivePercent, factor=Math.min(dpr||1,1.75)*scale/100;
  return {pixelWidth:Math.max(1,Math.round(width*factor)),pixelHeight:Math.max(1,Math.round(height*factor)),scale};
}
const COMMON_HZ=[24,25,30,40,48,50,60,72,75,80,85,90,96,100,120,144,165,180,200,240,280,300,360,480,500];
export function makeFramePacer(){
  let previous=null,next=0,rate=null,even=false,lastTick=null,period=0,nativePeriod=0,divisor=1,nativeCap=false;
  let cursor=0,sampleCount=0,sinceUpdate=0;
  const intervals=new Float32Array(32);
  function observe(time){
    if(lastTick===null){lastTick=time;return;}
    const delta=time-lastTick;lastTick=time;
    if(delta<1.5||delta>50)return;
    intervals[cursor]=delta;cursor=(cursor+1)%intervals.length;
    sampleCount=Math.min(sampleCount+1,intervals.length);
    if(++sinceUpdate<12)return;
    sinceUpdate=0;
    // Ignore occasional missed browser refreshes. Resample continuously so
    // moving the window to another display doesn't permanently lock its rate.
    const sorted=intervals.slice(0,sampleCount).sort();
    const measured=sorted[Math.floor(sorted.length*.25)],hz=1000/measured;
    const nominal=COMMON_HZ.find(n=>Math.abs(hz-n)/n<.012);
    // Average non-missed refreshes for the near-native cap check; a
    // physically jittered timestamp changes two neighboring deltas.
    let total=0,valid=0;
    for(const d of sorted)if(d>=measured*.65&&d<measured*1.5){total+=d;valid++;}
    nativePeriod=total/(valid||1);
    const candidate=nominal?1000/nominal:measured;
    if(!period||Math.abs(candidate-period)/period>=.025)period=candidate;
  }
  return {
    reset(){previous=lastTick=null;rate=null;even=false;period=nativePeriod=cursor=sampleCount=sinceUpdate=0;divisor=1;nativeCap=false;},
    take(time,limit,evenRefresh=false){
      if(evenRefresh||limit>0)observe(time);
      else if(lastTick!==null){lastTick=null;period=nativePeriod=cursor=sampleCount=sinceUpdate=0;}
      const ms=limit>0?1000/limit:0;
      const step=evenRefresh&&period&&ms?Math.max(1,Math.ceil(ms/period-.005)):1;
      // Browser already provides the cap near the display rate. Do not
      // drop a refresh just because its timestamp is slightly early.
      const atRefresh=!evenRefresh&&ms>0&&nativePeriod>0&&ms<=nativePeriod*1.0075;
      const changed=rate!==limit||even!==evenRefresh||divisor!==step||nativeCap!==atRefresh;
      if(!changed&&ms&&!atRefresh){
        if(evenRefresh&&period){
          if(step>1&&time-previous<(step-.25)*period)return null;
        }else if(time+.3<next)return null;
      }
      const dt=previous===null?0:Math.min(.1,Math.max(0,(time-previous)/1000));
      // Adaptive pacing keeps the selected FPS on average; even refresh keeps
      // the same number of browser refresh intervals between accepted frames.
      if(changed||!ms||time-next>=ms)next=time+ms;
      else next+=ms;
      rate=limit;even=evenRefresh;divisor=step;nativeCap=atRefresh;previous=time;
      return dt;
    },
    get refreshHz(){return even&&period?1000/period:0;},
    get targetFps(){return period&&even?Math.round(1000/period/divisor):rate||0;},
  };
}
