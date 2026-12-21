import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
// Macro continentalness, climate, and local relief use independent frequencies.
export const CONTINENTS='continents-v1',CONTINENT_SEA=104;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n));
const mix=(a,b,t)=>a+(b-a)*t;
const smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a));return u*u*(3-2*u);};
export const MARINE_BIOMES=Object.freeze({
  coral_gardens:{label:'Coral Gardens',surface:'sand',subsurface:'limestone',stone:'limestone',color:[.15,.57,.61]},
  kelp_forest:{label:'Kelp Forest',surface:'gravel',subsurface:'sand',stone:'stone',color:[.12,.40,.38]},
  basalt_vents:{label:'Basalt Vents',surface:'basalt',subsurface:'blackstone',stone:'basalt',color:[.13,.25,.43]},
  abyssal_trench:{label:'Abyssal Trench',surface:'slate',subsurface:'shale',stone:'blackstone',color:[.055,.14,.28]},
  sediment_basin:{label:'Sediment Basin',surface:'gravel',subsurface:'clay',stone:'stone',color:[.12,.30,.45]},
});
export const MARINE_FEATURE_IDS=['sea_kelp','reef_coral_pink','reef_coral_teal','vent_chimney'];
export function warpedContinents(seed=0,mountainRanges=false,frontier=false){
  function hash(x,z,salt){
    let k=(seed^salt^Math.imul(x,0x49c7a785)^Math.imul(z,0x5f356495))|0;
    k=Math.imul(k^(k>>>15),0x2c1b3c6d);k=Math.imul(k^(k>>>12),0x297a2d39);
    return ((k^(k>>>15))>>>0)/2147483648-1;
  }
  function noise(x,z,s){
    const i=Math.floor(x),j=Math.floor(z),a=smooth(0,1,x-i),b=smooth(0,1,z-j);
    return mix(mix(hash(i,j,s),hash(i+1,j,s),a),mix(hash(i,j+1,s),hash(i+1,j+1,s),a),b);
  }
  const field=(x,z,size,s)=>noise(x/size,z/size,s)*.78+noise(x/size*2.08+.41,z/size*2.08-.27,s^7919)*.22;
  const axis=(hash(1,2,51)+1)*Math.PI,c=Math.cos(axis),s=Math.sin(axis);
  const at=(u,v)=>[Math.round(u*c-v*s+7),Math.round(u*s+v*c)];
  const shape=(x,z)=>{
    const a=x+field(x,z,1800,109)*510,b=z+field(x,z,1750,211)*450;
    const u=(x-7)*c+z*s,v=-(x-7)*s+z*c;
    const coast=field(a,b,1350,1703)*480,edge=field(a,b,410,1731)*110;
    let continentalness=field(a,b,2850,501)*.97+field(a,b,710,607)*.255-.10;
    // A wide open shelf margin lies off the starting mainland, not a set
    // of isolated circular lakes. The shape blends into the global oceans.
    const margin=smooth(860,2290,u+coast+edge)*(1-smooth(6400,8700,u))*
      (1-smooth(1450,4000,Math.abs(v+coast*.74)));
    const offshore=smooth(2260,3380,u+coast*.45);
    const shelfSide=mix(-.41,-.83,offshore)+field(a,b,550,132)*.105;
    continentalness=mix(continentalness,Math.min(shelfSide,continentalness),margin);
    const spawn=1-smooth(135,1080,Math.hypot(x-7,z));
    continentalness=mix(continentalness,Math.max(.21,continentalness),spawn);
    const climateX=a+field(x,z,2400,113)*540,climateZ=b+field(x,z,2000,861)*440;
    const temperature=mix(field(climateX,climateZ,2350,118)*1.34,.19,spawn);
    const humidity=mix(field(climateX,climateZ,2040,181)*1.30,-.12,spawn);
    const erosion=clamp(.55+field(a,b,1130,62)*.65);
    const coarse=field(a,b,240,37),fine=field(x,z,54,853);
    const ridge=1-smooth(.04,.64,Math.abs(field(a,b,405,900)));
    const range=smooth(.08,.65,field(a,b,1250,472))*smooth(.14,.53,continentalness)*(1-spawn);
    let height,canyon=false,steep=0,woodland=0,fantasy=0;
    const sanctuary=frontier?1-smooth(24,148,Math.hypot(x-7,z)):spawn;
    if(frontier){
      woodland=field(a,b,142,3387)*.62+field(a,b,410,6221)*.38;
      fantasy=field(a,b,450,8937)*.78+field(a,b,210,7883)*.22;
    }
    if(continentalness<0){
      const depth=2+39*smooth(.013,.41,-continentalness)+39*smooth(.34,.82,-continentalness);
      const line=1-smooth(.045,.26,Math.abs(field(a,b,270,1812)));
      height=CONTINENT_SEA-depth+coarse*mix(2,8,smooth(.02,.30,-continentalness))
        -line*18*smooth(.40,.76,-continentalness)+fine*2;
    }else{
      const foothill=smooth(.06,.48,continentalness);
      const uplift=mountainRanges
        ?range*range*(300+620*Math.pow(ridge,1.6))+range*(38+coarse*22)
        :(ridge*.62+.38)*range*range*245;
      height=CONTINENT_SEA+continentalness*32+coarse*(3+foothill*15)+fine*(1+range*5)+uplift;
      if(frontier){
        // Multi-scale folded ridges form connected sharp crests, with smaller
        // cuts running down the rock. Stretch the fields along the range axis.
        const warpedU=u+field(a,b,240,803)*118,warpedV=v+field(a,b,285,976)*142;
        const spine=field(warpedU*1.75,warpedV*.70,292,9801);
        const crest=Math.max(0,1-Math.abs(spine)*1.54);
        const flanks=field(warpedU*1.14,warpedV*.88,68,6911);
        const ribs=Math.pow(Math.max(0,1-Math.abs(flanks)*1.7),2.5);
        const erosionCut=Math.pow(1-Math.min(1,Math.abs(field(warpedU*.67,warpedV*1.75,123,6043))*2.6),6);
        const inland=1-smooth(-300,45,u+edge*.25);
        const localRange=inland*(1-smooth(510,1250,Math.hypot(u+400,v*.73)))*smooth(.015,.21,continentalness);
        const chain=Math.max(range,localRange*.71, smooth(.20,.66,field(a,b,740,9101))*smooth(.08,.42,continentalness)*.57);
        const massif=chain*chain*(102+Math.pow(crest,2.65)*690);
        const rock=chain*(ribs*38-erosionCut*34+fine*10+field(a,b,16,1991)*4);
        const lowland=14+coarse*15+fine*6+Math.max(0,woodland)*28;
        const grade=smooth(.015,.24,continentalness);
        height=CONTINENT_SEA+continentalness*18+(lowland+massif+rock)*grade;
        steep=clamp((1-crest)*.8+erosionCut*.52+ribs*.16);
      }
      const desert=smooth(.28,.50,temperature)*(1-smooth(-.45,-.18,humidity))*(1-smooth(.35,.71,range))*smooth(.04,.13,continentalness);
      const dune=3.5*Math.sin(x*.061+z*.022+coarse*2)+fine*1.7;
      height=mix(height,CONTINENT_SEA+16+coarse*8+dune,desert);
      const badlands=desert*smooth(.02,.49,field(a,b,960,642))*smooth(.16,.37,continentalness);
      if(badlands>.07){
        const bed=CONTINENT_SEA+15+coarse*7+fine*1.5;
        const mesa=CONTINENT_SEA+66+coarse*13+fine*2;
        const cut=1-smooth(.035,.185,Math.abs(field(a,b,227,74)));
        height=mix(height,mix(mesa,bed,cut),badlands);
        canyon=badlands>.46;
      }

    }
    const river=(1-smooth(.022,.13,Math.abs(field(a,b,196,666))))*
      smooth(.018,.055,continentalness)*(1-smooth(.32,.56,continentalness))*(1-sanctuary);
    if(height>CONTINENT_SEA-3&&height<CONTINENT_SEA+30)
      height-=Math.min(17,height-(CONTINENT_SEA-3))*smooth(.56,.98,river);
    if(mountainRanges&&height>850){
      const room=WORLD_CEILING-850;
      height=850+room*(1-Math.exp(-(height-850)/room));
    }
    height=clamp(Math.round(mix(height,CONTINENT_SEA+10+coarse*1.4+fine*.55,sanctuary)),7,mountainRanges?WORLD_CEILING:395);
    const waterY=height<CONTINENT_SEA?CONTINENT_SEA:null,depth=waterY===null?0:waterY-height;
    const bent=field(a,b,380,531);
    let marine=null,marineDetail=0,flood=false;
    if(depth&&!(depth<=6&&river>.56&&continentalness>.01)){
      const province=field(a,b,530,1081);
      marine=depth>=68?(province>.10?'basalt_vents':'abyssal_trench'):
        depth<28&&temperature>.20&&province>-.45?'coral_gardens':
        depth>=9&&depth<=46&&province>-.34?'kelp_forest':'sediment_basin';
      marineDetail=field(x,z,26,567);
      flood=depth>=23&&depth<=68&&height>=27&&Math.abs(field(a,b,198,503))<.095&&bent>.04;
    }
    return {wide:true,continent:true,...(frontier?{frontier,woodland,fantasy,steep}:{}),continentalness,temperature,humidity,erosion,ridge,height,waterY,
      channel:depth>0&&depth<=6&&river>.56&&continentalness>.01,river,mushroomIsland:false,snowline:Math.round(244+temperature*24+field(a,b,400,621)*12),
      treeFactor:frontier?(1-sanctuary)*clamp(.62+woodland*1.54,.10,1.55):(1-spawn)*clamp(.27+field(x,z,268,421)*.82,.018,1),marine,marineDetail,flood,
      region:sanctuary>.46?'plains':canyon?'canyon':null};
  };
  return {shape,landmarks:()=>[{kind:'plains',x:7,z:0},{kind:'ocean',x:at(4000,0)[0],z:at(4000,0)[1]}],at};
}
