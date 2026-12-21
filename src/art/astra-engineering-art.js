// 16px machine panels and relics. All coordinates are in unrotated atlas space.
// The engine rotates top UVs: north is towards decreasing U, NOT the top of the tile.
import {CAVE_LIGHT_COLORS} from '../world/cave-light-colors.js?v=1';

const ink='#101922', deep='#192a35', steel='#304654', slate='#48636b', rim='#789193', silver='#b5c9bb';
const umber='#694435', brass='#b47842', gold='#efba68', cream='#ffedb2';
const sea='#15404a', teal='#23747a', aqua='#59d9d1', ice='#cbfff1';
const core={
  rig_core_arrow_1:[1,'#ffb52e',cream],
  rig_core_arrow_2:[2,'#4de4ff','#e0ffff'],
  rig_core_arrow_3:[3,'#e98fff','#fff1ff']
};
const relays={resonance_sun:'#ffb94c',resonance_frost:'#82c5ff',resonance_thorn:'#72df9a',resonance_console:rim,resonance_console_charged:'#80efc1'};
const caches={resonance_cache:gold,resonance_cache_spent:slate,shadow_cache:'#fbcc86',archive_cache:'#f79791'};
const stock=new Set([...Object.keys(core),...Object.keys(relays),...Object.keys(caches),...Object.keys(CAVE_LIGHT_COLORS),
 'rig_frame_plate','rig_helm_panel','rig_wheel_hub','rig_rotor_blades','rig_propeller_blades','rig_air_vent_panel',
 'deck_hatch_plate','deck_hatch_plate_open','rig_warp_pad_top','outpost_frame','outpost_metal',
 'clear_glass','clear_glass_edge','frostglass_pane','frostglass_icon',
 'shadow_altar','shadow_seal','archive_ward','archive_seal','echo_mosaic','echo_archive']);

export function drawAstraEngineering(name,ctx){
  if(!stock.has(name))return false;
  const rect=(color,x,y,w=1,h=1)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  const fill=color=>rect(color,0,0,16,16);
  const bars=(color,list)=>{for(const p of list)rect(color,...p);};
  const rotate=(color,x,y,w=1,h=1)=>bars(color,[[x,y,w,h],[16-y-h,x,h,w],[16-x-w,16-y-h,w,h],[y,16-x-w,h,w]]);
  const oct=(color,inset,cut=2)=>{
    const n=16-2*inset;
    rect(color,inset,inset+cut,n,n-2*cut);
    for(let i=0;i<cut;i++)for(const y of [inset+i,15-inset-i])rect(color,inset+cut-i,y,n-2*(cut-i));
  };
  function plate(base=steel,lit=rim,shade=deep){
    fill(ink);rect(shade,0,0,15,15);rect(base,1,1,13,13);
    bars(lit,[[1,0,13],[0,1,1,12],[1,1,3],[12,1,2]]);
    bars(shade,[[3,3,3],[9,11,4],[5,12,2],[12,4]]);
    for(const x of [1,12])for(const y of [1,12]){
      rect(ink,x,y,3,3);rect(slate,x,y,2,2);rect(lit,x,y);
    }
  }
  function arrow(c,light){
    for(let i=0;i<6;i++){
      rect(c,2+i,7-i,1,2+2*i);rect(light,2+i,7-i);
    }
    rect(c,8,6,5,4);rect(light,5,7,8,2);rect(light,8,6,4);
  }
  if(name==='clear_glass_edge'){
    fill('#86b7bd');bars('#c1e6e5',[[0,0,16],[0,2,16]]);rect('#56878f',0,14,16,2);
    return true;
  }
  if(name==='clear_glass'||name==='frostglass_icon'||name==='frostglass_pane'){
    const inset=name==='frostglass_icon'?3:0;
    if(inset){plate();rotate(brass,4,1,8);rotate(gold,2,2);}
    const n=16-2*inset;
    ctx.clearRect(inset,inset,n,n);
    rect('#9ecaca',inset,inset,n);rect('#87b5bd',inset,inset,1,n);
    rect('#57818b',inset,15-inset,n);rect('#628d99',15-inset,inset,1,n);
    for(let i=0;i<3;i++)rect('#cef2ec',inset+2+i,inset+4-i,1,2);
    if(!inset)bars('#91bfc6',[[11,13],[12,12],[13,11]]);
    if(name==='frostglass_pane')bars('#a5d4df',[[4,8],[5,7],[6,6],[7,5],[3,9]]);
    return true;
  }
  if(Object.hasOwn(core,name)||name==='rig_warp_pad_top'){
    const [tier,c,light]=core[name]||[0,'#71edb2','#defff6'];
    plate();oct(ink,1,3);oct(tier?deep:sea,2,3);
    rotate(tier?brass:teal,2,2,3);rotate(tier?gold:aqua,2,2,1,3);
    if(tier){
      // One/two/three pips remain discernible without hue information.
      for(let i=0;i<tier;i++)rect(c,14,9-tier*2+i*4,1,2);
    }else{rotate(aqua,5,1,5);rotate(ice,2,2,2,2);}
    arrow(c,light);return true;
  }
  if(name==='outpost_frame'||name==='outpost_metal'||name==='rig_frame_plate'){
    plate();
    if(name==='outpost_metal'){
      bars(slate,[[4,2,7],[1,5,5],[9,10,4],[6,12,4]]);
      bars(deep,[[1,7,13],[7,1,1,6],[8,8,1,6]]);
      bars(rim,[[1,8,6],[8,1,1,4],[9,8,5]]);
    }else if(name==='outpost_frame'){
      rect(ink,0,4,16,8);rect(deep,0,5,16,5);
      for(let i=0;i<6;i++)for(const x of [i+1,13-i]){
        rect(slate,x,5+i,2);rect(rim,x,5+i);
      }
      bars(brass,[[4,1,8,2],[4,12,8,2]]);bars(gold,[[4,1,6],[4,12,5]]);
      rect(umber,6,8,4,3);rect(brass,6,8,4,2);rect(gold,7,8,2);
    }else{
      rect(ink,4,0,8,16);rect(deep,6,0,4,16);
      for(const x of [3,10]){rect(brass,x,0,3,16);rect(gold,x,0,1,16);rect(umber,x+2,0,1,16);}
      rect(ink,2,5,12,6);rect(slate,2,6,12,4);rect(rim,2,6,12);rect(deep,5,7,6,2);
      rect(silver,6,7,4,2);
    }
    return true;
  }
  if(name==='rig_wheel_hub'){
    fill(ink);oct(deep,1,3);rotate(steel,6,1,4,2);rotate(steel,3,3,2,2);
    oct(rim,3);oct(steel,4);rotate(ink,7,4,2,3);rotate(silver,5,5);
    oct(umber,5,1);oct(brass,6,1);rect(gold,6,7,3,2);rect(cream,7,6,2);
    return true;
  }
  plate();
  if(name==='rig_helm_panel'){
    rect(ink,2,2,12,10);rect(sea,3,3,10,8);
    bars(teal,[[3,4,10],[3,8,10],[5,3,1,8],[10,3,1,8]]);
    bars(aqua,[[3,6,3],[10,6,3],[7,3,2],[7,9,2,2],[6,5,4],[6,8,4]]);
    rect(ice,7,6,2,2);
    for(const [i,c] of [gold,'#ec7555',aqua].entries()){rect(ink,3+i*4,12,3,2);rect(c,3+i*4,12,2);}
  }else if(name==='rig_rotor_blades'||name==='rig_propeller_blades'){
    const water=name==='rig_propeller_blades';
    oct(ink,1,4);oct(water?sea:deep,2,4);
    if(water){
      rotate(teal,7,2,4,3);rotate(aqua,8,2,3,2);rotate(ice,9,2,2);
      rotate(aqua,7,4,2,3);rotate(teal,6,5,1,2);
    }else{
      rotate(brass,6,2,3,5);rotate(gold,6,2,2,4);rotate(cream,6,2,3);rotate(umber,6,4,3);
    }
    oct(steel,5,1);rect(water?ice:cream,7,7,2,2);
  }else if(name==='rig_air_vent_panel'){
    rect(teal,2,2,12,12);rect(ink,3,3,10,10);
    for(const y of [4,7,10]){rect(teal,4,y,8,2);rect(aqua,4,y,8);rect(ice,4,y,3);}
    rect(gold,12,2,2,2);rect(cream,12,2);
  }else if(name.startsWith('deck_hatch_plate')){
    const open=name.endsWith('_open'),c=open?'#67ffb2':gold;
    oct(ink,2);oct(rim,3);oct(deep,4);rect(sea,5,5,6,6);
    bars(brass,[[1,5,2,2],[1,9,2,2],[12,6,2,4]]);
    bars(c,[[7,6,2],[6,7,1,3],[9,7,1,3],[7,9,2]]);
    if(open){rect(sea,9,7);rect(c,5,12,6);rect(ice,7,12,2);}
    else rect(c,6,7,4,2);
  }else{
    relic(name,rect,bars,rotate,oct,plate);
  }
  return true;
}

// Echo and resonance engravings deliberately match the game's emissive atlas masks.
// Keep all highlights over the same coordinates as the corresponding glow pass.
function relic(name,rect,bars,rotate,oct,plate){
  if(Object.hasOwn(CAVE_LIGHT_COLORS,name)){
    const {ink:stone,edge,rune,spark}=CAVE_LIGHT_COLORS[name];
    rect(stone,0,0,16,16);
    bars(edge,[[1,0,7],[12,0,3],[0,1,1,6],[2,2,4],[2,3,2],[5,4,2],[4,5],[1,8,2],[2,9,2],
      [6,5,1,5],[5,8,2,2],[8,8,4,4],[8,7,2],[9,4,3,2],[11,2,2,2],[13,1,2],[13,6,2,2],
      [12,7],[10,11,3,2],[11,13,4,2],[5,12,2],[4,13,2],[1,14,3],[0,12,3],[8,14]]);
    for(const [x,y,w,h] of [[1,11,3,1],[3,8,2,4],[4,7,4,1],[7,4,2,4],[8,3,3,1],[10,1,1,3],[9,9,3,2],[11,11,2,1],[12,12,3,2]]){
      rect(rune,x,y,w,h);rect(spark,x,y);
    }
    return;
  }
  const violet='#58435b',blush='#bc8998',night='#241e32',dust='#362d43';
  const ritual=name.startsWith('shadow_'),array=name.startsWith('resonance_');
  if(!array)plate(dust,violet,night);
  oct(array?deep:night,1,3);
  rotate(array?slate:violet,5,1,5);
  rotate(ritual?blush:brass,2,2,2);
  rotate(ritual?violet:umber,2,3);
  if(Object.hasOwn(caches,name)){
    const c=caches[name],spent=name.endsWith('_spent');
    rect(ink,2,4,12,9);
    rect(array?steel:violet,3,5,10,7);
    rect(c,3,5,10);rect(ink,3,7,10);
    for(const x of [4,11]){rect(spent?deep:brass,x,6,1,6);rect(spent?steel:gold,x,6);}
    rect(ink,6,6,4,5);rect(c,7,7,2,3);
    if(!spent){rect(cream,7,7,2);rect(c,6,8,4);}
    else rect(ink,3,6,10,3);
    return;
  }
  if(array){
    const c=relays[name];
    oct(sea,3,3);
    if(name==='resonance_sun'){
      rotate(brass,4,4);oct(c,5,1);rotate(c,7,3,2);rect(cream,6,6,3,2);rect(gold,8,9,2);
    }else if(name==='resonance_frost'){
      for(let i=0;i<9;i++)bars(c,[[4+i,4+i],[12-i,4+i]]);
      bars(c,[[7,3,1,10],[3,7,10]]);rect(ice,7,7,2,2);
    }else if(name==='resonance_thorn'){
      bars(c,[[7,3,2,10],[5,5,2,2],[3,4,2,2],[9,7,2,2],[11,6,2,2],[4,9,3,2]]);
      bars(ice,[[7,3],[3,4],[11,6],[4,9]]);
    }else{
      rect(c,3,4,10,8);rect(sea,4,5,8,6);
      bars(c,[[5,7,2,2],[8,6,1,4],[10,7,1,2]]);
      if(name.endsWith('_charged'))bars(ice,[[5,7],[8,6],[10,7]]);
    }
    return;
  }
  if(name==='echo_archive'){
    oct(steel,2,3);rect(sea,4,3,8,10);
    bars(brass,[[3,6,1,4],[12,6,1,4],[6,2,4],[6,13,4]]);
    bars('#b9ebff',[[6,4,4],[5,5,1,6],[10,5,1,6],[6,11,4],[7,6,2,2],[7,9,2]]);
  }else if(name==='echo_mosaic'||name==='shadow_altar'){
    const mosaic=name==='echo_mosaic';
    for(let y=2;y<14;y++){
      const n=5-Math.min(5,Math.abs(y-7));
      rect(mosaic?'#ff9dd2':violet,7-n,y);rect(mosaic?'#ffd9ad':blush,8+n,y);
    }
    if(mosaic){oct(violet,5,1);bars('#fff1ce',[[7,6,2,4],[6,7,4,2]]);}
    else bars('#f1b1af',[[7,4,2,7],[5,7,6],[4,10,2],[10,10,2],[7,12,2]]);
  }else if(name==='archive_ward'){
    for(const x of [4,7,10]){
      rect(violet,x,5,2,7);rect(blush,x,5,1,6);rect(gold,x,4,2);rect(brass,x,11,2);
    }
    rect(brass,3,12,10);
  }else{
    // Sealed doors share a stepped crack; the ritual family adds a broken crossbar.
    for(let y=1;y<15;y++){
      const x=[7,7,8,8,7,6,6,7,8,8,9,8,8,7][y-1];
      rect(violet,x-1,y,3);rect(ink,x,y);if(y%3)rect(ritual?'#935061':blush,x+1,y);
    }
    if(ritual)bars(blush,[[2,5,3],[5,6,2],[9,6,2],[11,5,3]]);
  }
}
