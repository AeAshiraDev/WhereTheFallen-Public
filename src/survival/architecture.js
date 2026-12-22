import {STONECUTTER,STONECUTTER_TILES,cutterMesh,drawCutterTile} from './stonecutter.js?v=1';
import {drawMasonryTile} from './masonry.js?v=1';
import {BUILDING_FIXTURES,buildingFixtureMesh,buildingFixtureItem,isConnectedFixture,SIGN_BOARD_TILES,drawSignBoard} from './building-fixtures.js?v=1';
import {DYE_COLORS,isFullGlassBlock,isStainedPane,drawStainedGlassTile} from './dye-colors.js?v=1';
import {isPortalRune} from '../world/portals.js?v=portal1';
import {BUNK_TILES,WINDOW_TILES,drawFurniturePixels,pixelBox,windowStock} from './furniture-pixel-art.js?v=allshape1';
// Atlas-ready original architectural assets. Shapes use the same voxel unit as terrain.
import {FINISHES,materialTile,finishTiles,drawMaterialTile} from './architecture-materials.js?v=woodland1';
import {lanternMesh,LANTERN_FACE_TILES,drawLanternFace} from './lantern-art.js?v=1';
export {FINISHES};
export const DOOR='outpost_door',WINDOW='frostglass_window',LANTERN='amber_lantern';
export const GLASS='glass_block',PANE='glass_pane',SOLO_GLASS='glass_block_solo';
export const isFullGlass=isFullGlassBlock;
export const glassPlacement=sneaking=>sneaking?SOLO_GLASS:GLASS;
export const ECHO_LANTERN='echo_lantern';
const tile=all=>({all}), box=(bounds,all,skip)=>({bounds,tile:tile(all),skip});
const doorID=(half,dir,open,item=DOOR)=>item+'_'+half+'_'+dir+'_'+Number(open);
const winID=(dir,item=WINDOW)=>item+'_'+dir;
const doorInfo=new Map(),winInfo=new Map();
const themes=[{door:DOOR,window:WINDOW,lamp:LANTERN},...FINISHES.map(({key,material,name})=>({key,material,name,door:key+'_door',window:key+'_window',lamp:key+'_lantern'}))];
const styles=new Map(themes.flatMap(theme=>['door','window','lamp'].map(kind=>[theme[kind],{kind,...theme}])));
styles.set(ECHO_LANTERN,{kind:'lamp'});
export const ARCHITECTURE_FINISHES=themes.filter(t=>t.key);
export const finishForMaterial=new Map(ARCHITECTURE_FINISHES.map(theme=>[theme.material,theme]));
export const fixtureStyle=id=>styles.get(id);
export const isDoorItem=id=>fixtureStyle(id)?.kind==='door';
export const isWindowItem=id=>id===PANE||fixtureStyle(id)?.kind==='window'||isStainedPane(id);
for(const dir of [0,1])winInfo.set(winID(dir,PANE),{dir,item:PANE});
for(const {pane} of DYE_COLORS)for(const dir of [0,1])winInfo.set(winID(dir,pane),{dir,item:pane});
for(const theme of themes)for(const dir of [0,1])winInfo.set(winID(dir,theme.window),{dir,item:theme.window});
for(const {door:item} of themes)for(const half of ['top','bottom'])for(let dir=0;dir<4;dir++)for(const open of [false,true]){
  doorInfo.set(doorID(half,dir,open,item),{half,dir,open,item});
}
export const FIXTURE_PARTS=[
  [SOLO_GLASS,GLASS],
  ...[...doorInfo].map(([id,state])=>[id,state.item]),
  ...[...winInfo].map(([id,state])=>[id,state.item]),
  ['cast_iron_crown_lit','cast_iron_crown'],
];
export const CITY_POST='cast_iron_post',CITY_PLINTH='cast_iron_plinth',CITY_CROWN='cast_iron_crown',CITY_CROWN_LIT='cast_iron_crown_lit';
// A reachable post can be lit without climbing to its finial. Bound the scan
// to the contiguous fixture rather than lighting unrelated blocks overhead.
export function cityLampTarget(x,y,z,typeAt){
  const first=typeAt(x,y,z);
  if(![CITY_PLINTH,CITY_POST,CITY_CROWN,CITY_CROWN_LIT].includes(first))return null;
  for(let dy=0;dy<=5;dy++){
    const id=typeAt(x,y+dy,z);
    if(id===CITY_CROWN||id===CITY_CROWN_LIT)return {x,y:y+dy,z,lit:id===CITY_CROWN_LIT};
    if(id!==CITY_POST&&!(dy===0&&id===CITY_PLINTH))break;
  }
  return null;
}
export const FIXTURES=[
 {id:STONECUTTER,name:"Stonecutter",partial:true,textures:{all:"cutter_base",top:"cutter_table"}},
  ...BUILDING_FIXTURES,
  ...DYE_COLORS.flatMap(c=>[{id:c.glass,name:c.name+' Stained Glass',cutout:true,textures:{all:c.glass}},{id:c.pane,name:c.name+' Stained Glass Pane',partial:true,cutout:true,textures:{all:c.pane}}]),
  {id:CITY_POST,name:'Cast Iron Post',partial:true,textures:{all:'city_iron_shaft'}},
  {id:CITY_PLINTH,name:'Cast Iron Plinth',partial:true,textures:{all:'city_iron_base'}},
  {id:CITY_CROWN,name:'Cast Iron Finial',partial:true,textures:{all:'city_iron_trim'}},
  {id:DOOR,name:'Outpost Door',partial:true,textures:{all:'outpost_door_bottom',side:'outpost_metal'}},
  {id:GLASS,name:'Glass Block',cutout:true,textures:{all:'clear_glass'}},
  {id:PANE,name:'Glass Pane',partial:true,cutout:true,textures:{all:'clear_glass'}},
  {id:WINDOW,name:'Glass Pane (Legacy)',legacyWindow:true,partial:true,cutout:true,textures:{all:'clear_glass'}},
  {id:LANTERN,name:'Amber Lantern',partial:true,textures:{all:'amber_lantern_icon'}},
  {id:ECHO_LANTERN,name:'Echo Lantern',partial:true,textures:{all:'echo_lantern_icon'}},
  ...ARCHITECTURE_FINISHES.flatMap(({key,name,door,window,lamp})=>[
    {id:door,name:name+' Door',partial:true,textures:{all:materialTile(key,'door_bottom')}},
    {id:window,name:'Glass Pane (Legacy)',legacyWindow:true,partial:true,cutout:true,textures:{all:'clear_glass'}},
    {id:lamp,name:name+' Lantern',partial:true,textures:{all:materialTile(key,'lantern')}},
  ]),
];
export const doorIsOpen=id=>doorInfo.get(id)?.open===true;
export const doorPart=id=>doorInfo.get(id);
export const isDoor=id=>doorInfo.has(id)||isDoorItem(id);
export const fixtureItem=id=>id===CITY_CROWN_LIT?CITY_CROWN:id===SOLO_GLASS?GLASS:buildingFixtureItem(id)??doorInfo.get(id)?.item??winInfo.get(id)?.item??id;
export const directionOf=yaw=>((Math.round(yaw/(Math.PI/2))%4)+4)%4;
export const windowFacing=(yaw,item=WINDOW)=>winID(directionOf(yaw)%2,item);
export const doorFaceTile=(id,half)=>{const key=fixtureStyle(id)?.key;return key?materialTile(key,'door_'+half):'outpost_door_'+half;};
export const isLightEmitter=type=>isPortalRune(type)||type==='torch'||type===CITY_CROWN_LIT||type==='lava'||type==='magma_block'||fixtureStyle(type)?.kind==='lamp';
export const emitterLevel=type=>isPortalRune(type)?11:type==='magma_block'?5:type==='lava'||fixtureStyle(type)?.kind==='lamp'?15:13;

export function doorPlacement(x,y,z,yaw,canUse,item=DOOR){
  if(!isDoorItem(item))return null;
  if(!canUse(x,y,z)||!canUse(x,y+1,z))return null;
  const dir=directionOf(yaw);
  return [[x,y,z,doorID('bottom',dir,false,item)],[x,y+1,z,doorID('top',dir,false,item)]];
}
export function doorLink(x,y,z,id,typeAt){
  const state=doorInfo.get(id);if(!state)return null;
  const {half,dir,open,item}=state, top=half==='top';
  const partner=[x,y+(top?-1:1),z];
  return {partner:typeAt(...partner)===doorID(top?'bottom':'top',dir,open,item)?partner:null,
    anchor:[x,y-(top?1:0),z],open,dir,item};
}
export function toggleDoor(x,y,z,id,typeAt){
  const link=doorLink(x,y,z,id,typeAt);if(!link?.partner)return null;
  const [ax,ay,az]=link.anchor;
  return [[ax,ay,az,doorID('bottom',link.dir,!link.open,link.item)],[ax,ay+1,az,doorID('top',link.dir,!link.open,link.item)]];
}

// A door sits on the near edge of a wall. The open slab runs along its hinge
// side, leaving 7/8 of the opening clear, without occupying the neighboring cell.
const closedBounds=[0,0,.875,1,1,1],swingBounds=[0,0,0,1,1,.125];
const windowBounds=[0,0,6/16,1,1,10/16];
const doorMesh=(half,dir,open,item=DOOR)=>{
  const bounds=open?swingBounds:closedBounds;
  return {dir:(dir+(open?1:0))%4,bounds,boxes:[pixelBox(bounds,{
    front:doorFaceTile(item,half),back:doorFaceTile(item,half)+'_back',side:styles.get(item)?.key?materialTile(styles.get(item).key,'frame'):'outpost_metal',
  },half==='top'?['bottom']:['top'])]};
};
const doors=new Map([...doorInfo].map(([id,{half,dir,open,item}])=>[id,doorMesh(half,dir,open,item)]));
const rawDoors=new Map(themes.map(({door})=>[door,doorMesh('bottom',0,false,door)]));
const shape=(bounds,t,skip,offsets)=>pixelBox(bounds.map(x=>x/16),tile(t),skip,offsets);
const panels=new Map();
for(const window of [PANE,...DYE_COLORS.map(c=>c.pane),...themes.map(t=>t.window)]){
  const bounds=[0,0,7/16,1,1,9/16];
  const face=isStainedPane(window)?window:'clear_glass',edge=face+'_edge';
  const boxes=[pixelBox(bounds,{all:face,left:edge,right:edge,top:edge,bottom:edge})];
  for(const dir of [0,1]){const mesh={dir,bounds,boxes};panels.set(winID(dir,window),mesh);if(dir===0)panels.set(window,mesh);}
}
// Slim connectable street furniture with real collision and raycast bounds.
const ironGeometry=(bounds,t='city_iron_shaft')=>pixelBox(bounds,{all:t});
const streetParts=new Map([
 [CITY_POST,{dir:0,bounds:[.34375,0,.34375,.65625,1,.65625],boxes:[ironGeometry([.375,0,.375,.625,1,.625]),ironGeometry([.34375,0,.34375,.65625,.0625,.65625],'city_iron_trim')]}],
 [CITY_PLINTH,{dir:0,bounds:[.1875,0,.1875,.8125,1,.8125],boxes:[
   ironGeometry([.1875,0,.1875,.8125,.1875,.8125],'city_iron_base'),
   ironGeometry([.25,.1875,.25,.75,.375,.75],'city_iron_trim'),
   ironGeometry([.375,.375,.375,.625,1,.625])
 ]}],
 [CITY_CROWN,{dir:0,bounds:[.25,0,.25,.75,.625,.75],boxes:[
   ironGeometry([.25,0,.25,.75,.125,.75],'city_iron_trim'),
   ironGeometry([.3125,.125,.3125,.6875,.3125,.6875],'city_iron_base'),
   ironGeometry([.375,.3125,.375,.625,.5,.625],'city_iron_trim'),
   ironGeometry([.4375,.5,.4375,.5625,.625,.5625],'city_iron_trim')
 ]}]
]);
streetParts.set(CITY_CROWN_LIT,{dir:0,bounds:[.25,0,.25,.75,1,.75],boxes:[...streetParts.get(CITY_CROWN).boxes,
  ironGeometry([.31,.51,.31,.69,.62,.69],'city_iron_base'),
  ironGeometry([.375,.62,.375,.625,.875,.625],'amber_lantern_core'),
  ironGeometry([.4375,.875,.4375,.5625,1,.5625],'amber_lantern_core')
]});
export const fixtureMesh=(id,mask=0)=>id===STONECUTTER?cutterMesh:buildingFixtureMesh(id,mask)??doors.get(id)??rawDoors.get(id)??panels.get(id)??streetParts.get(id)??lanternMesh(id);

export function fixtureItemMesh(id){
  if(isDoorItem(id))return {scale:.52,centerZ:.94,boxes:doorModelBoxes(id)};
  return id===STONECUTTER?cutterMesh:buildingFixtureMesh(id,isConnectedFixture(id)?5:0)??panels.get(id)??streetParts.get(id)??lanternMesh(id);
}
export function doorModelBoxes(id){
  return [...rawDoors.get(id).boxes,...doorMesh('top',0,false,id).boxes
    .map(box=>({...box,bounds:box.bounds.map((n,i)=>i%3===1?n+1:n)}))];
}
export const FIXTURE_TILES=[...SIGN_BOARD_TILES,...STONECUTTER_TILES,...DYE_COLORS.flatMap(c=>[c.glass,c.pane,c.pane+'_edge']),'city_iron_shaft','city_iron_base','city_iron_trim','clear_glass','clear_glass_edge','outpost_metal','outpost_frame','outpost_door_top','outpost_door_bottom','outpost_door_top_back','outpost_door_bottom_back','frostglass_pane','frostglass_icon','amber_lantern_core','amber_lantern_icon','echo_lantern_core','echo_lantern_icon',...finishTiles,...LANTERN_FACE_TILES,...BUNK_TILES,...WINDOW_TILES];
const ink='#243034',dark='#354649',trim='#556f6e',edge='#8eaaa1',rim='#c1d0bb',gold='#bb8b4f',bright='#efd18a';
export function drawFixtureTile(name,g,glow=false){
  if(drawSignBoard(name,g,glow)||drawCutterTile(name,g,glow)||drawMasonryTile(name,g,glow)||drawStainedGlassTile(name,g,glow)||drawLanternFace(name,g,glow)||!glow&&drawFurniturePixels(name,g))return true;
  const rect=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  if(name==='echo_lantern_core'||name==='echo_lantern_icon'){
    if(name.endsWith('_icon')){
      rect('#242335',4,4,8,11);rect('#726994',4,4,8,2);rect('#50516d',3,13,10,2);
      rect('#8493bf',7,2,2,2);rect('#555b94',5,6,6,6);rect('#75c9d9',7,7,2,4);rect('#d2f9ee',7,8,2,2);
    }else{
      if(!glow)rect('#272a42',0,0,16,16);
      rect('#384777',2,2,12,12);rect('#68629e',4,3,8,10);
      rect('#6b99bc',6,4,4,8);rect('#9de4e6',7,5,2,6);rect('#d2f9ee',7,7,2,2);
    }
    return true;
  }
  const core=()=>{
    if(!glow)rect(ink,0,0,16,16);
    rect('#a95430',2,1,12,14);rect('#d88143',3,2,10,12);rect('#f4b362',5,1,6,14);
    rect('#ffdb82',6,3,4,10);rect('#fff3ba',7,4,2,8);rect('#ffca69',4,5,1,6);
    if(!glow){rect(trim,0,0,2,16);rect(dark,14,0,2,16);rect(gold,0,1,16,1);rect(ink,0,14,16,2);}
  };
  const glass=()=>{
    // A clear center with angled cyan scratches: true see-through gaps, no foggy fill.
    rect('#9ccbc6',0,0,16,1);rect('#729e9a',0,15,16,1);rect('#a0bdb3',0,1,1,14);rect('#608587',15,1,1,14);
    for(let i=0;i<6;i++)rect(i<4?'#b2e2dd':'#86bac5',2+i,8-i,2,1);
    for(let i=0;i<3;i++)rect('#79aebc',10+i,13-i,2,1);
  };
  if(name.startsWith('city_iron_')){
    if(glow)return false;
    rect('#272c2b',0,0,16,16);
    if(name==='city_iron_shaft'){
      for(let x=0;x<16;x+=4){rect('#424b46',x,0,2,16);rect('#202724',x+2,0,1,16);}
      for(let y=2;y<16;y+=5)rect('#555b4d',(y*3)%14,y,1,2);
    }else{
      rect('#464e45',1,1,14,2);rect('#151d1b',0,4,16,2);rect('#626050',1,6,14,1);
      rect('#343c36',1,7,14,6);rect('#171e1a',0,13,16,2);
      for(const x of [3,12]){rect('#535e52',x,8,1,3);rect('#78624c',x,11,1,1);}
      if(name==='city_iron_trim')rect('#85765a',1,2,14,1);
    }
    return true;
  }
  if(glow){if(name!=='amber_lantern_core')return false;core();return true;}
  if(drawMaterialTile(name,g))return true;
  if(name==='outpost_metal'||name==='outpost_frame'){
    rect(dark,0,0,16,16);rect(trim,0,0,16,3);rect(ink,0,13,16,3);
    rect(name==='outpost_frame'?gold:edge,1,1,14,1);rect(trim,1,11,14,1);
    rect(edge,1,4,2,2);rect(edge,13,4,2,2);rect(ink,3,6,10,1);rect(edge,5,7,6,1);rect(trim,4,9,4,1);return true;
  }
  if(name.startsWith('outpost_door_')){
    const top=name.includes('_top'),back=name.endsWith('_back');
    rect(ink,0,0,16,16);rect(trim,1,top?1:0,14,top?15:15);
    rect(dark,2,top?2:0,12,top?14:14);rect(edge,1,0,1,16);rect(ink,14,0,1,16);
    for(let i=2;i<14;i++)if(i%3===0)rect('#2d4651',i,top?3:0,1,top?13:14);
    if(top){
      rect(gold,2,1,12,1);rect(ink,3,4,10,8);rect('#356371',4,5,8,6);
      rect('#4b8692',4,5,8,2);rect('#92bec1',5,6,5,1);
      rect('#76b2bd',5,7,2,1);rect('#203943',5,10,6,1);
      rect(ink,2,14,12,1);rect(trim,3,15,10,1);
    }else{
      rect(trim,3,5,10,6);rect(ink,4,6,8,4);rect('#36505d',5,7,6,2);
      rect(gold,2,13,12,1);
    }
    const hinge=back?13:2, latch=back?3:10;
    rect(gold,hinge,top?4:9,1,3);rect(ink,latch,top?12:0,3,3);rect(bright,latch,top?12:0,2,1);
    return true;
  }
  if(name==='clear_glass'||name==='clear_glass_edge'){
    rect('#91bac8',0,0,16,1);rect('#719bac',0,15,16,1);
    if(name==='clear_glass'){
      rect('#89b4c5',0,1,1,14);rect('#89b4c5',15,1,1,14);
      rect('#c5e8ee',3,5,1,2);rect('#c5e8ee',4,4,1,2);rect('#c5e8ee',5,3,1,2);
    }else rect('#91bac8',0,0,16,16);
    return true;
  }
  if(name==='frostglass_pane'){glass();return true;}
  if(name==='frostglass_icon'){
    rect(ink,0,0,16,16);rect(trim,1,1,14,14);rect(gold,1,1,14,1);g.clearRect(3,3,10,10);
    g.save();g.translate(3,3);g.scale(.625,.625);glass();g.restore();return true;
  }
  if(name==='amber_lantern_core'){core();return true;}
  if(name==='amber_lantern_icon'){
    rect(ink,4,2,8,2);rect(rim,7,0,2,2);rect(gold,3,3,10,2);
    g.save();g.translate(4,5);g.scale(.5,.5);core();g.restore();
    rect(dark,3,13,10,2);rect(gold,4,13,8,1);return true;
  }
  return false;
}
