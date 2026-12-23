import {FIRE_SMOKE_LIMIT,FURNACE_SMOKE_LIMIT} from './wildfire-smoke.js?v=2';
import {FLAME_PARTICLE_LIMIT} from './pixel-effects.js?v=1';
import {projectSounds} from './project-sounds.js?v=mute1-norepeat1';
// Original foley generated from impacts, surface grains, and damped resonances.
const materials={
  soil: {low:290,high:1900,weight:.77,texture:.39,ring:[91,218],tail:.029,grains:13},
  wood: {low:620,high:2900,weight:.75,texture:.23,ring:[194,435,911],tail:.032,grains:8},
  stone:{low:720,high:4700,weight:.67,texture:.43,ring:[335,927,1874],tail:.023,grains:18},
  leaf: {low:390,high:6500,weight:.23,texture:.86,ring:[137,266],tail:.021,grains:28},
  sand: {low:340,high:4300,weight:.38,texture:.72,ring:[114,280],tail:.019,grains:34},
  metal:{low:840,high:6100,weight:.49,texture:.25,ring:[727,1817,3923],tail:.062,grains:7},
  water:{low:470,high:5100,weight:.44,texture:.65,ring:[268,511,823],tail:.031,grains:25},
  glass:{low:1100,high:8000,weight:.34,texture:.40,ring:[1397,2843,4979],tail:.044,grains:24},
  snow: {low:260,high:2350,weight:.40,texture:.62,ring:[121,327],tail:.026,grains:24},
};
export const FOLEY_MATERIALS=Object.keys(materials);
const effects={
  step:[.095,.085],land:[.28,.74],break:[.326,.72],place:[.168,.59],
  hit:[.132,.65],mine:[.095,.34],eat:[.475,.42],chest_open:[.25,.54],chest_close:[.29,.62],gloam:[.48,.53],pickup:[.116,.52],throw:[.169,.50],
  hurt:[.213,.69],craft:[.238,.56],swing:[.146,.48],door:[.219,.59],swim:[.223,.49],
};
// [duration, root frequency, end/start pitch ratio, tremolo Hz]
const creatureCalls={
  mob_sproutling:[.30,550,1.55,9],mob_dune_skitter:[.22,310,1.14,31],
  mob_prism_mote:[.42,820,.82,5],mob_sky_whale:[1.6,132,.65,2],
  mob_skull_skitter:[.48,242,1.53,26],mob_missing_frame:[.53,117,1.79,19],mob_drowned_bell:[1.5,188,.98,2],
  mob_false_door:[.7,86,.82,11],mob_cairn_hound:[.58,146,.71,24],mob_ticktap:[.23,365,.88,17],
  mob_lantern_hart:[.60,295,1.17,5],mob_peekstone:[.24,209,.63,8],mob_stray_kite:[.54,440,.75,6],mob_stairback:[.63,80,.68,12],
  mob_stillwatch:[.65,155,.56,17],mob_brambleback:[.38,178,.68,23]
};
for(const [name,[length]] of Object.entries(creatureCalls))effects[name]=[length,.42];
export const FOLEY_EVENTS=Object.keys(effects);
const tau=2*Math.PI;
const VARIANTS=5;
const stableMaterial=kind=>({hurt:'soil',gloam:'soil',craft:'wood',swim:'water'})[kind];

export function surfaceOf(type=''){
  if(/water|flowing/.test(type))return 'water';
  if(/glass|window|packed_ice/.test(type))return 'glass';
  if(/snow|powder/.test(type))return 'snow';
  if(/ore|stone|cobble|rock|coal|brick|furnace|shale|slate|granite|limestone|basalt|pebble|calcite/.test(type))return 'stone';
  if(/iron|metal|steel|shears|outpost_door|bucket/.test(type))return 'metal';
  if(/leaves|flower|grass_tuft|wheat|berries|berry|crop|sprout|seed|shrub|fern|moss|vine/.test(type))return 'leaf';
  if(/log|plank|wood|stick|chest|torch|bunk|craft|bamboo/.test(type))return 'wood';
  if(/sand/.test(type))return 'sand';
  return 'soil';
}

function makeRandom(seed){
  let state=seed>>>0;
  return ()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
}

// Each row is [time, body, texture, resonance, decay].
const contacts={
  land:[[0,1.4,.48,.48,.041],[.034,.47,1,.20,.047],[.11,.18,.38,.07,.051]],
  break:[[0,.96,.63,1,.022],[.022,.50,1,.57,.031],[.061,.39,.75,.38,.040],[.124,.13,.54,.15,.048]],
  place:[[0,.95,.23,.76,.026],[.032,.25,.48,.23,.027]],
  hit:[[0,1.18,.42,.48,.020],[.017,.41,.28,.20,.021]],
  mine:[[0,.86,.49,.63,.016],[.018,.21,.34,.14,.014]],
  eat:[[.145,.66,1.15,.15,.028],[.245,.47,.90,.12,.024],[.347,.40,.73,.12,.031]],
  chest_open:[[0,.72,.32,.54,.027],[.055,.32,.52,.29,.043],[.125,.25,.31,.16,.033]],
  chest_close:[[0,.26,.30,.15,.030],[.14,.46,.37,.26,.034],[.19,1.12,.44,.72,.026]],
  pickup:[[0,.46,.31,.38,.014],[.019,.21,.58,.68,.017]],
  throw:[[0,.11,.20,0,.023],[.037,.19,.78,.04,.035],[.081,.14,.39,0,.024]],
  hurt:[[0,1.23,.37,.26,.041],[.045,.57,.39,.14,.043]],
  craft:[[0,.56,.29,.61,.022],[.055,.48,.42,.43,.027],[.113,.77,.22,.81,.024]],
  swing:[[0,.03,.15,0,.023],[.028,.15,1.12,0,.027],[.061,.08,.61,0,.026]],
  door:[[0,.48,.28,.28,.036],[.043,.20,.53,.34,.041],[.14,.79,.28,.67,.026]],
  swim:[[0,.30,.40,.32,.035],[.034,.40,.84,.37,.044],[.084,.18,.59,.16,.049]],
};
const splash=[[0,.88,.64,.37,.041],[.026,.47,1.24,.38,.057],[.088,.20,.61,.15,.065]];
const shatter=[[0,.86,.76,1.34,.019],[.022,.35,1.15,.82,.032],[.068,.26,.84,.58,.047],[.129,.09,.49,.24,.041]];
const dirtKick=[[0,1.24,.39,.25,.037],[.04,.42,.83,.17,.036],[.094,.15,.60,.11,.051]];
const pole=(hz,rate)=>1-Math.exp(-tau*Math.min(hz,rate*.45)/rate);

export function renderFoley(kind,material,rate,variant=0){
 const p=materials[material]??materials.soil;
 const [length]=effects[kind]??effects.step;
 const samples=new Float32Array(Math.ceil(rate*length));
 const rand=makeRandom(0x24dd5f77^Math.imul(variant+1,0x9e3779b9)^Math.imul(kind.charCodeAt(0)*131+material.charCodeAt(0),1789));
 if(kind==='mob_drowned_bell'){
   for(let i=0;i<samples.length;i++){const t=i/rate,hit=Math.min(1,t/.028),tail=Math.max(0,1-t/length);samples[i]=hit*tail*(.37*Math.sin(tau*188*t)*Math.exp(-t*2.7)+.16*Math.sin(tau*281*t)*Math.exp(-t*4)+.095*Math.sin(tau*454*t)*Math.exp(-t*7));}
   return samples;
 }
 if(creatureCalls[kind]){
   const [duration,pitch,bend,pulse]=creatureCalls[kind];
   const base=pitch*(.96+.08*rand());
   let phase=0;
   for(let i=0;i<samples.length;i++){
     const t=i/rate,u=t/duration;
     phase+=tau*base*Math.pow(bend,u)*(1+.025*Math.sin(tau*pulse*t))/rate;
     const envelope=Math.sin(Math.PI*u)**1.4*(.68+.32*Math.cos(tau*pulse*t));
     samples[i]=(.42*Math.sin(phase)+.13*Math.sin(phase*2)+.06*Math.sin(phase*3))*envelope;
   }
   return samples;
 }
 if(kind==='step'){
   const cutoff=Math.min(1500,850+p.high*.08);
   const lowpass=pole(cutoff,rate),bass=pole(620,rate);
   const tail=.013+rand()*.008;
   let bright=0,low=0;
   for(let i=0;i<samples.length;i++){
     const t=i/rate;
     bright+=lowpass*(rand()*2-1-bright);
     low+=bass*(bright-low);
     const envelope=Math.min(1,t/.005,(samples.length-i-1)/(rate*.01))*Math.exp(-t/tail);
     samples[i]=(bright-low)*envelope*.72;
   }
   return samples;
 }
 const tune=.86+.28*rand(),softness=.81+.4*rand();
 const rows=material==='water'&&(kind==='land'||kind==='place')?splash
   :material==='glass'&&kind==='break'?shatter
   :material==='soil'&&kind==='break'?dirtKick:contacts[kind]??[];
 const beds=rows.map(([time,body,texture,ring,decay])=>({
   start:Math.floor((time+(time?rand()*.009:0))*rate),
   attack:Math.floor((.0014+.0027*rand())*rate)+1,
   body:body*(.82+.36*rand()),texture:texture*(.8+.4*rand()),
   bodyDecay:Math.exp(-1/(rate*decay*.57*softness)),
   textureDecay:Math.exp(-1/(rate*decay*softness)),
   modes:p.ring.map((frequency,i)=>{
     const radius=Math.exp(-1/(rate*p.tail*softness/(1+i*.77)));
     return {a:2*radius*Math.cos(tau*frequency*tune*(.965+.07*rand())/rate),
       b:radius*radius,volume:ring*(.27/(1+i*.78)),last:0,prior:0};
   }),
 }));
 const amount={eat:0,mine:.27,break:1.8,land:1.35,swim:.95,throw:.7,swing:.45,pickup:.4,place:.4,door:.55}[kind]??.35;
 const grains=kind==='gloam'?[]:Array.from({length:Math.ceil(p.grains*amount)},()=>{
   const start=(.004+length*.66*rand()**1.6)*rate;
   return {start:Math.floor(start),size:Math.max(1,Math.floor((.002+rand()*.012)*rate)),
     gain:(.11+rand()*.71)*p.texture*(1-start/samples.length),sharp:rand()};
 }).sort((a,b)=>a.start-b.start);
 const low=pole(p.low*tune,rate),middle=pole(p.high*tune,rate),high=pole(p.high*1.7,rate);
 const chest=pole(118,rate),breath=pole(1010*tune,rate);
 let floor=0,body=0,mid=0,air=0,voice=0,next=0;
 let energy=0;
 const live=[];
 for(let i=0;i<samples.length;i++){
   const t=i/rate,noise=rand()*2-1;
   floor+=chest*(noise-floor);body+=low*(noise-body);
   mid+=middle*(noise-mid);air+=high*(noise-air);
   let sum=0;
   if(kind==='gloam'){
     voice+=breath*(noise-voice);
     const swell=Math.min(1,t/.093)*Math.max(0,1-t/length)**.85;
     const rasp=.55+.22*Math.sin(tau*(9*t+6*t*t))+.11*Math.sin(tau*17*t);
     sum=swell*rasp*(floor*3+(voice-body)*1.4+(air-mid)*.5);
   }else{
     for(const event of beds){
       const age=i-event.start;
       if(age<0)break;
       const rise=Math.min(1,age/event.attack);
       sum+=rise*(event.body*p.weight*(body+.53*floor)+event.texture*p.texture*((mid-body)*.75+(air-mid)*.52));
       event.body*=event.bodyDecay;event.texture*=event.textureDecay;
       const exciter=age<event.attack?noise*(1-age/event.attack)*2/event.attack:0;
       for(const mode of event.modes){
         const value=exciter+mode.a*mode.last-mode.b*mode.prior;
         mode.prior=mode.last;mode.last=value;
         sum+=value*mode.volume;
       }
     }
     while(next<grains.length&&grains[next].start<=i)live.push(grains[next++]);
     for(let j=live.length-1;j>=0;j--){
       const grain=live[j],age=(i-grain.start)/grain.size;
       if(age>=1){live.splice(j,1);continue;}
       sum+=grain.gain*Math.min(1,age*8)*(1-age)**2*((mid-body)*(1-grain.sharp)+(air-mid)*grain.sharp);
     }
   }
   const fade=Math.min(1,t/.002,(samples.length-i-1)/(rate*.016));
   const raw=sum*fade*1.65;
   samples[i]=raw/(1+.75*Math.abs(raw));
   energy+=samples[i]**2;
 }
 // Keep especially resonant variants from jumping out of the mix.
 const rms=Math.sqrt(energy/samples.length);
 if(rms>.20)for(let i=0;i<samples.length;i++)samples[i]*=.20/rms;
 return samples;
}

export function makeFoley(){
  const Audio=globalThis.AudioContext??globalThis.webkitAudioContext;
  const tone=globalThis.Tone;
  let ctx,gain,toneOutput,muted=false,resuming=false,active=0;
  const custom=projectSounds();
  const accents=new Map();
  const bank=new Map(),sequences=new Map(),breakBank=new Map(),pendingBreak=new Map();
  let breakWorker,breakAsync=false,breakStarted=false;
  const available=!!Audio;
  function unlock(){
    if(!Audio||muted||resuming)return;
    try{
      if(!ctx){
        if(tone){
          try{
            ctx=tone.getContext().rawContext;
            toneOutput=new tone.Compressor({threshold:-18,ratio:2.6,attack:.009,release:.13,knee:18}).toDestination();
            gain=ctx.createGain();
            tone.connect(gain,toneOutput);
          }catch{
            toneOutput?.dispose();toneOutput=null;gain?.disconnect();ctx=null;
          }
        }
        if(!ctx){ctx=new Audio();gain=ctx.createGain();gain.connect(ctx.destination);}
        gain.gain.value=.68;
      }
      warmBreakSounds();
      if(ctx.state!=='running'){
        resuming=true;
        Promise.resolve(toneOutput?tone.start():ctx.resume()).catch(()=>{}).finally(()=>{resuming=false;});
      }
    }catch{resuming=false;}
  }
  function warmBreakSounds(){
    if(breakStarted||typeof Worker!=='function')return;
    breakStarted=true;
    try{
      const rate=Math.min(ctx.sampleRate,24000);
      breakWorker=new Worker(new URL('./break-audio-worker.js?v=foley2',import.meta.url),{type:'module'});
      breakWorker.onerror=()=>{
        breakWorker?.terminate();breakWorker=null;breakAsync=false;pendingBreak.clear();
      };
      breakWorker.onmessage=({data:{material,variant,wave}})=>{
        const buffer=ctx.createBuffer(1,wave.length,rate);
        buffer.getChannelData(0).set(wave);
        breakBank.set(material+'/'+variant,buffer);
        const request=pendingBreak.get(material);
        if(request){
          pendingBreak.delete(material);
          if(performance.now()-request.at<250)play('break',request.type,request.strength);
        }
      };
      breakWorker.postMessage(rate);breakAsync=true;
    }catch{breakWorker?.terminate();breakWorker=null;breakAsync=false;}
  }
  function sample(kind,material){

    const channel=kind+'/'+material;
    const previous=sequences.get(channel);
    const variant=previous===undefined?Math.floor(Math.random()*VARIANTS):(previous+1+Math.floor(Math.random()*(VARIANTS-1)))%VARIANTS;
    sequences.set(channel,variant);
    const key=channel+'/'+variant;
    if(kind==='break'&&breakAsync){
      return breakBank.get(material+'/'+variant)??breakBank.get(material+'/0');
    }
    if(bank.has(key)){
      const previousBuffer=bank.get(key);bank.delete(key);bank.set(key,previousBuffer);
      return previousBuffer;
    }
    const sampleRate=Math.min(ctx.sampleRate,24000);
    const wave=renderFoley(kind,material,sampleRate,variant);
    const buffer=ctx.createBuffer(1,wave.length,sampleRate);
    buffer.getChannelData(0).set(wave);
    if(bank.size>=64)bank.delete(bank.keys().next().value);
    bank.set(key,buffer);
    return buffer;
  }
  function playAccent(kind,material,strength){
    if(!toneOutput)return;
    const profile=material==='glass'&&kind==='break'?'glass'
      :material==='water'&&(kind==='land'||kind==='swim')?'water'
      :kind==='swing'?'swing':kind==='gloam'?'gloam':null;
    if(!profile)return;
    const style={
      glass:{frequency:3800,q:1.55,noise:'white',volume:-28,decay:.035,duration:.024},
      water:{frequency:1050,q:.62,noise:'pink',volume:-25,decay:.065,duration:.054},
      swing:{frequency:2350,q:.55,noise:'pink',volume:-30,decay:.045,duration:.043},
      gloam:{frequency:335,q:1.1,noise:'brown',volume:-23,decay:.19,duration:.16},
    }[profile];
    let voice=accents.get(profile);
    try{
      if(!voice){
        const filter=new tone.Filter({type:'bandpass',frequency:style.frequency,Q:style.q});
        try{
          const synth=new tone.NoiseSynth({
            volume:style.volume,noise:{type:style.noise},
            envelope:{attack:.003,decay:style.decay,sustain:0,release:.038},
          });
          try{synth.connect(filter);tone.connect(filter,gain);}
          catch(error){synth.dispose();throw error;}
          voice={filter,synth};accents.set(profile,voice);
        }catch(error){filter.dispose();throw error;}
      }
      const time=tone.immediate()+.012;
      voice.synth.triggerAttackRelease(style.duration,time,Math.min(1,strength));
    }catch{/* Keep the material cue if a Tone voice is unavailable. */}
  }
  function play(kind,type,strength=1,pan=0){
    if(!ctx||ctx.state!=='running'||muted||active>=12||!Object.hasOwn(effects,kind)||!(strength>0))return false;
    const material=stableMaterial(kind)??surfaceOf(type);
    let src,volume,panner,connected=false;
    const dispose=()=>{
      if(connected){active--;connected=false;}
      src?.disconnect();volume?.disconnect();panner?.disconnect();
    };
    const file=custom.select(kind,material);
    if(file===null)return false;
    if(file){
      const requested=performance.now();
      custom.load(file,ctx).then(buffer=>{
        if(muted||active>=12||ctx.state!=='running'||performance.now()-requested>500)return;
        playBuffer(buffer,false);
      }).catch(()=>{});
      return true;
    }
    try{
      const buffer=sample(kind,material);
      if(!buffer){
        // A very early first break can wait for its material without blocking a frame.
        if(kind==='break')pendingBreak.set(material,{type,strength,at:performance.now()});
        return false;
      }
      return playBuffer(buffer,true);
    }catch{dispose();return false;}
    function playBuffer(buffer,stock){
      src=ctx.createBufferSource();volume=ctx.createGain();src.buffer=buffer;
      src.playbackRate.value=(.975+Math.random()*.05)*(kind==='step'?1+(Math.min(1.25,strength)-.8)*.12:1);
      volume.gain.value=effects[kind][1]*Math.min(1.25,strength);
      src.connect(volume);
      if(pan&&typeof ctx.createStereoPanner==="function"){
        panner=ctx.createStereoPanner();panner.pan.value=Math.max(-1,Math.min(1,pan));volume.connect(panner);panner.connect(gain);
      }else volume.connect(gain);
      active++;connected=true;
      src.onended=dispose;
      src.start();if(stock)playAccent(kind,material,strength);return true;
    }
  }
  return {available,unlock,play,setMuted(v){muted=!!v;if(muted)pendingBreak.clear();if(gain)gain.gain.value=muted?0:.68;},get muted(){return muted;}};
}


export const MAX_FRAGMENTS=180;
export function makeFragments(random=Math.random,waterline=null){
  const pieces=[],pool=[];
  function reserve(count,limit){
    if(count<=0)return 0;
    count=Math.min(count,limit);
    const overflow=pieces.length+count-limit;
    if(overflow>0){
      for(let i=0;i<overflow;i++)pool.push(pieces[i]);
      pieces.copyWithin(0,overflow);pieces.length-=overflow;
    }
    return count;
  }
  function splash(point,strength,low=false){
    const force=Math.min(1,Math.max(0,strength));
    const count=reserve(Math.round((low?4:7)+(low?5:13)*force),low?80:MAX_FRAGMENTS);
    for(let i=0;i<count;i++){
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]};
      const angle=(i+random())/count*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
      const radius=.07+random()*.22,k=(.65+random()*1.08)*(.65+force*.75),shade=.84+random()*.16;
      p.x=point.x+dx*radius;p.y=point.y+.045+random()*.035;p.z=point.z+dz*radius;
      p.vx=dx*k;p.vz=dz*k;p.vy=(.75+random()*1.2)*(1+force*.82);
      p.age=0;p.life=.23+random()*.27;p.size=.038+random()*.05;
      p.uv[0]=p.uv[1]=p.uv[3]=0;p.uv[2]=-1;
      p.tint[0]=shade*.52;p.tint[1]=shade*.80;p.tint[2]=shade*.96;
      pieces.push(p);
    }
  }
  function wake(point,forwardX,forwardZ,surface,low=false){
    const limit=low?80:MAX_FRAGMENTS;
    for(let i=0;i<(low?4:8);i++){
      const side=(i%2?1:-1)*(.16+random()*.25),back=.18+i*.045+random()*.25;
      const x=point.x-forwardX*back+forwardZ*side,z=point.z-forwardZ*back-forwardX*side;
      if(!surface(x,point.y,z))continue;
      reserve(1,limit);
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]};
      p.x=x;p.y=point.y+.036;p.z=z;
      p.baseY=point.y;
      const spread=Math.sign(side)*(.45+random()*.32);
      p.vx=forwardZ*spread-forwardX*.36;
      p.vz=-forwardX*spread-forwardZ*.36;
      p.vy=p.age=0;p.life=.72+random()*.44;p.size=.065+random()*.045;
      p.uv[0]=p.uv[1]=p.uv[3]=0;p.uv[2]=-2;
      const shade=.77+.23*random();
      p.tint[0]=shade*.65;p.tint[1]=shade*.87;p.tint[2]=shade*.95;
      pieces.push(p);
    }
  }
  function bubbles(point,headingX,headingZ,wet,low=false){
    const limit=low?80:MAX_FRAGMENTS;
    for(let i=0;i<(low?3:5);i++){
      // Keep most bubbles in the trail, with a few beside the forward stroke for first person.
      const back=i<(low?1:2)?-.64-random()*.32:.22+random()*.46,side=(random()-.5)*.58;
      const x=point.x-headingX*back+headingZ*side,z=point.z-headingZ*back-headingX*side,y=point.y+(random()-.5)*.35;
      if(!wet(x,y,z))continue;
      reserve(1,limit);
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]};
      p.x=x;p.y=y;p.z=z;
      p.vx=(random()*.2-.1)-headingX*.12;p.vz=(random()*.2-.1)-headingZ*.12;p.vy=.47+random()*.48;
      p.age=0;p.life=.67+random()*.65;p.size=.042+random()*.045;
      p.uv[0]=p.uv[1]=p.uv[3]=0;p.uv[2]=-3;
      p.tint[0]=.55;p.tint[1]=.84;p.tint[2]=.95;
      pieces.push(p);
    }
  }
  function burst(block,uv,tint,normal=[0,0,0],count=18,limit=MAX_FRAGMENTS){
    if(!block)return;
    count=reserve(count,limit);
    const du=(uv[2]-uv[0])/4,dv=(uv[3]-uv[1])/4,[nx,ny,nz]=normal;
    for(let i=0;i<count;i++){
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]};
      p.x=block.x+.5+(random()-.5)*.56+nx*.16;
      p.y=block.y+.5+(random()-.5)*.56+ny*.16;
      p.z=block.z+.5+(random()-.5)*.56+nz*.16;
      const shade=.72+random()*.27;
      p.vx=(random()-.5)*3.2+nx*1.1;p.vy=.7+random()*2.2+ny*.5;p.vz=(random()-.5)*3.2+nz*1.1;
      p.age=0;p.life=.28+random()*.37;p.size=.065+random()*.07;
      p.uv[0]=uv[0]+du*Math.floor(random()*4);p.uv[1]=uv[1]+dv*Math.floor(random()*4);p.uv[2]=du;p.uv[3]=dv;
      p.tint[0]=tint[0]*shade;p.tint[1]=tint[1]*shade;p.tint[2]=tint[2]*shade;
      pieces.push(p);
    }
  }
  // Chips originate just outside the struck face rather than inside the voxel.
  function chip(block,uv,tint,normal,count=3,limit=MAX_FRAGMENTS){
    if(!block||!normal||!normal.some(Boolean))return;
    count=reserve(count,limit);
    const [nx,ny,nz]=normal,du=(uv[2]-uv[0])/8,dv=(uv[3]-uv[1])/8;
    for(let i=0;i<count;i++){
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]};
      p.x=block.x+.5+nx*.545+(1-Math.abs(nx))*(random()-.5)*.48;
      p.y=block.y+.5+ny*.545+(1-Math.abs(ny))*(random()-.5)*.48;
      p.z=block.z+.5+nz*.545+(1-Math.abs(nz))*(random()-.5)*.48;
      p.vx=nx*(.75+random()*1.1)+(random()-.5)*.85;
      p.vy=ny*.8+.5+random()*.75;p.vz=nz*(.75+random()*1.1)+(random()-.5)*.85;
      p.age=0;p.life=.20+random()*.24;p.size=.035+random()*.045;
      p.uv[0]=uv[0]+du*Math.floor(random()*8);p.uv[1]=uv[1]+dv*Math.floor(random()*8);p.uv[2]=du;p.uv[3]=dv;
      const shade=.8+random()*.2;for(let k=0;k<3;k++)p.tint[k]=tint[k]*shade;
      pieces.push(p);
    }
  }
  function dust(point,uv,tint,strength,low=false){
    const count=reserve(low?3:Math.min(10,Math.ceil(strength*6)),low?80:MAX_FRAGMENTS);
    const du=(uv[2]-uv[0])/8,dv=(uv[3]-uv[1])/8;
    for(let i=0;i<count;i++){
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]},angle=(i+random())/count*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
      p.x=point.x+dx*.16;p.y=point.y+.065;p.z=point.z+dz*.16;
      const speed=.25+random()*.8*strength;p.vx=dx*speed;p.vz=dz*speed;p.vy=.35+random()*.70*strength;
      p.age=0;p.life=.24+random()*.24;p.size=.04+random()*.05;
      p.uv[0]=uv[0]+du*Math.floor(random()*8);p.uv[1]=uv[1]+dv*Math.floor(random()*8);p.uv[2]=du;p.uv[3]=dv;
      for(let k=0;k<3;k++)p.tint[k]=tint[k]*(.82+random()*.15);
      pieces.push(p);
    }
  }
  // Directional square flecks for confirmed combat contacts and pickup.
  function sparks(point,strength=1,kind='hit',low=false){
    const count=reserve(low?3:Math.min(9,Math.ceil(5*strength)),low?80:MAX_FRAGMENTS);
    for(let i=0;i<count;i++){
      const p=pool.pop()??{uv:[0,0,0,0],tint:[0,0,0]},angle=(i+random())/count*Math.PI*2,dx=Math.cos(angle),dz=Math.sin(angle);
      p.x=point.x+dx*.035;p.y=point.y+(random()-.5)*.06;p.z=point.z+dz*.035;
      const speed=(.5+random()*1.6)*strength*(kind==='pickup'?.55:1);
      p.vx=dx*speed;p.vz=dz*speed;p.vy=.5+random()*1.2;
      p.age=0;p.life=.18+random()*.23;p.size=.028+random()*.037;
      p.uv[0]=p.uv[1]=p.uv[3]=0;p.uv[2]=-6;
      p.tint[0]=1;p.tint[1]=kind==='pickup'?.93:kind==='guard'?.68:.83;p.tint[2]=kind==='pickup'?.53:kind==='guard'?.28:.54;
      pieces.push(p);
    }
  }
  function step(dt,solid,wet=()=>false){
    let live=0;
    for(let i=0;i<pieces.length;i++){
      const p=pieces[i];
      p.age+=dt;
      if(p.age>=p.life){pool.push(p);continue;}
      if(p.uv[2]===-3){
        const x=p.x+p.vx*dt,y=p.y+p.vy*dt,z=p.z+p.vz*dt;
        if(!wet(x,y,z)||solid(Math.floor(x),Math.floor(y),Math.floor(z))){pool.push(p);continue;}
        p.x=x;p.y=y;p.z=z;pieces[live++]=p;continue;
      }
      pieces[live++]=p;
      if(p.uv[2]===-2){
        p.x+=p.vx*dt;
        p.z+=p.vz*dt;
        const line=waterline?waterline(p.x,p.baseY,p.z):p.baseY;
        if(line==null||Math.abs(line-p.baseY)>.55)p.age=p.life;
        else p.y=line+.055;
        continue;
      }
      p.vy-=10*dt;
      let cx=Math.floor(p.x),cy=Math.floor(p.y);
      const cz=Math.floor(p.z),y=p.y+p.vy*dt,ty=Math.floor(y);
      // Same-cell motion cannot enter a new solid. Only look up cells we cross.
      if(p.vy<0&&ty!==cy&&solid(cx,ty,cz)){
        p.vy=-p.vy*.23;p.vx*=.62;p.vz*=.62;
      }else{p.y=y;cy=ty;}
      const x=p.x+p.vx*dt,z=p.z+p.vz*dt,tx=Math.floor(x),tz=Math.floor(z);
      if(tx!==cx&&solid(tx,cy,cz))p.vx*=-.2;else{p.x=x;cx=tx;}
      if(tz!==cz&&solid(cx,cy,tz))p.vz*=-.2;else p.z=z;
    }
    pieces.length=live;
  }
  return {pieces,burst,chip,dust,sparks,splash,wake,bubbles,step,clear(){for(const p of pieces)pool.push(p);pieces.length=0;}};
}

import {caveBlackoutShader,bindRenderCaveBlackout} from './cave-blackout.js?v=7';
export function makeFragmentRenderer(gl,link){
  const pr=link(`
    attribute vec3 aPosition;attribute vec4 aSlice;attribute vec3 aTint;attribute vec2 aParticleLife;
    uniform mat4 uProjection,uView;uniform float uHeight;
    varying vec4 vSlice;varying vec3 vTint;varying float vFade;varying mediump vec3 vParticlePosition;
    void main(){vec4 v=uView*vec4(aPosition,1.);gl_Position=uProjection*v;
      gl_PointSize=clamp(aParticleLife.x*uHeight/max(.38,-v.z),1.,aSlice.z<-8.5?190.:aSlice.z<-7.5?140.:aSlice.z<-6.5?80.:28.);
      vSlice=aSlice;vTint=aTint;vFade=aParticleLife.y;vParticlePosition=aPosition;}
  `,`
    precision mediump float;
    uniform sampler2D uAtlas;
    varying vec4 vSlice;varying vec3 vTint;varying float vFade;varying mediump vec3 vParticlePosition;
    ${caveBlackoutShader}
    void main(){vec4 tex;
      if(vSlice.z<-8.5){
        // Original animated pixel wisps: overlapping soft lobes, no flat square
        // border. Age erodes the tips; all colors use the material palette.
        float cells=vSlice.x<.5?20.:vSlice.x<1.5?18.:16.;
        vec2 q=(floor(gl_PointCoord*cells)+.5)/cells*2.-1.;
        float age=clamp(vSlice.y,0.,1.),seed=vSlice.w;
        float curve=sin(seed+age*5.+q.y*2.5)*.24;
        q.x+=curve;
        vec2 a=q-vec2(-.08, .18);
        vec2 b=q-vec2(.22+sin(seed)*.13,-.18);
        vec2 c=q-vec2(-.23+cos(seed)*.13,-.47);
        float l0=1.-dot(a/vec2(.58,.66),a/vec2(.58,.66));
        float l1=1.-dot(b/vec2(.53,.55),b/vec2(.53,.55));
        float l2=1.-dot(c/vec2(.38,.38),c/vec2(.38,.38));
        float body=max(l0,max(l1,l2));
        float grain=fract(sin(dot(q,vec2(23.1,41.7))+seed*3.7)*167.1);
        float density=body+(grain-.5)*(.12+age*.25);
        if(density<.04+age*.10)discard;
        // Broad, quiet shading and a gradual transparent edge. No bright rim.
        float alpha=smoothstep(.04,.73,density)*(.80-age*.20);
        float tone=.88+.12*smoothstep(-.8,.4,-q.y)+.045*grain;
        tex=vec4(vec3(tone),alpha);
      }else if(vSlice.z<-6.5){
        // 9x9 procedural pixel flame. Root is fixed, tips flicker independently.
        float cells=vSlice.z<-7.5?13.:9.,mid=(cells-1.)*.5;
        vec2 q=floor(gl_PointCoord*cells);float y=cells-1.-q.y,x=q.x-mid;
        float phase=vSlice.w;
        float height=cells*.72-abs(x)*.91+sin(phase*9.+q.x*2.6)*1.6+sin(phase*5.+q.x)*.65;
        if(abs(x)>mid-1.&&y>1.||y>floor(height)||y<1.&&abs(x)>mid-1.)discard;
        float hot=height-cells*.28-abs(x)*.28;
        vec3 col=y<2.||y<hot&&abs(x)<mid*.40?vec3(1.,.89,.33):y<hot+1.3?vec3(1.,.51,.09):vec3(.85,.18,.035);
        tex=vec4(col,1.);
      }else if(vSlice.z<-5.5)tex=vec4(1.,1.,1.,.93);
      else if(vSlice.z<-4.5){
        // Blocky smoke clusters: soft lifetime, hard square pixel silhouette.
        vec2 q=floor(gl_PointCoord*5.);
        if((q.x==0.||q.x==4.)&&(q.y==0.||q.y==4.))discard;
        tex=vec4(1.,1.,1.,.62);
      }else if(vSlice.z<-3.5){
        vec2 q=floor(gl_PointCoord*5.);
        if((q.y<1.&&abs(q.x-2.)>0.)||(q.y<2.&&abs(q.x-2.)>1.)||(q.y>=4.&&abs(q.x-2.)>1.))discard;
        tex=vec4(vec3(q.y<2.?1.:.93),1.);
      }else if(vSlice.z<-2.5){
        vec2 px=abs((floor(gl_PointCoord*7.)+.5)/7.*2.-1.);
        float r=max(max(px.x,px.y),.76*(px.x+px.y));
        if(r>.94)discard;
        tex=vec4(vec3(r>.57?1.:.64),r>.57?.86:.22);
      }else if(vSlice.z<-1.5)tex=vec4(1.,1.,1.,.59);
      else if(vSlice.z<0.)tex=vec4(1.,1.,1.,.86);
      else tex=texture2D(uAtlas,vSlice.xy+vec2(gl_PointCoord.x,1.-gl_PointCoord.y)*vSlice.zw);
      if(tex.a<.42&&vSlice.z>=-2.5)discard;gl_FragColor=vec4(tex.rgb*vTint*(1.0-wgCaveBlackout(vParticlePosition)),tex.a*vFade);}
  `);
  const a=['aPosition','aSlice','aTint','aParticleLife'].map(n=>gl.getAttribLocation(pr,n));
  const u=['uProjection','uView','uHeight','uAtlas'].map(n=>gl.getUniformLocation(pr,n));
  const buf=gl.createBuffer(),data=new Float32Array((MAX_FRAGMENTS+FLAME_PARTICLE_LIMIT+FIRE_SMOKE_LIMIT+FURNACE_SMOKE_LIMIT)*12);
  gl.bindBuffer(gl.ARRAY_BUFFER,buf);gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  return (pieces,projection,view,height,ox,oz,atlas,extra=[])=>{
    if(!(pieces.length+extra.length)||!atlas)return;
    let i=0;
    for(const group of [pieces,extra])for(const p of group){
      data[i++]=p.x-ox;data[i++]=p.y;data[i++]=p.z-oz;
      data.set(p.uv,i);i+=4;data.set(p.tint,i);i+=3;
      data[i++]=p.uv[2]===-2||p.uv[2]===-3?p.size*(1+.55*p.age/p.life):p.size;data[i++]=p.uv[2]===-2?Math.min(1,p.age*18,1-p.age/p.life):Math.min(1,(p.life-p.age)*7);
    }
    gl.useProgram(pr);bindRenderCaveBlackout(gl,pr);gl.bindBuffer(gl.ARRAY_BUFFER,buf);
    gl.bufferSubData(gl.ARRAY_BUFFER,0,data.subarray(0,i));
    for(let k=0;k<4;k++){gl.enableVertexAttribArray(a[k]);gl.vertexAttribPointer(a[k],[3,4,3,2][k],gl.FLOAT,false,48,[0,12,28,40][k]);}
    gl.uniformMatrix4fv(u[0],false,projection);gl.uniformMatrix4fv(u[1],false,view);gl.uniform1f(u[2],height);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,atlas);gl.uniform1i(u[3],0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
    gl.drawArrays(gl.POINTS,0,i/12);
    gl.depthMask(true);gl.disable(gl.BLEND);
  };
}
