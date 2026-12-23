// Original rough-hewn stone smelter. Full gameplay collision retained;
// upper front has a real smelting chamber; roof is covered.
import {pixelBox} from '../survival/furniture-pixel-art.js';
import {stationInfo,stationItem} from '../survival/placed-stations.js';
export const FURNACE_VISUAL_TILES=['stone_furnace_side','stone_furnace_front','stone_furnace_top','stone_furnace_inside'];
const side='stone_furnace_side',front='stone_furnace_front',top='stone_furnace_top',inside='stone_furnace_inside';
const base=pixelBox([0,0,0,1,.5,1],{all:side,front,top:inside},null,{front:[0,8],back:[0,8],left:[0,8],right:[0,8],top:[0,0]});
const roof=pixelBox([0,.875,0,1,1,1],{all:side,top,bottom:inside},null,{front:[0,0],back:[0,0],left:[0,0],right:[0,0],top:[0,0]});
const wall=(b,tiles,skip=[])=>pixelBox(b,{all:side,...tiles},['bottom','top',...skip]);
const boxes=[base,roof,
 wall([0,.5,0,.125,.875,1],{right:inside}),
 wall([.875,.5,0,1,.875,1],{left:inside}),
 wall([.125,.5,0,.875,.875,.125],{front:inside},['left','right'])
];
const oriented=Array.from({length:4},(_,dir)=>({dir,boxes}));
export const stoneFurnaceMesh=id=>stationItem(id)==='furnace'?oriented[stationInfo(id)?.dir??0]:null;
export function drawStoneFurnaceTile(name,g){
 if(!FURNACE_VISUAL_TILES.includes(name))return false;
 const r=(c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const colors=name===inside?['#292724','#37342e','#413a32','#4d4236']:['#49443e','#635c51','#777064','#91877a'];
 r(colors[0],0,0,16,16);
 for(let row=0;row<4;row++){
  let x=-(row%2)*3;
  for(let i=0;x<16;i++){
   const w=[6,5,7][(row+i)%3],start=Math.max(0,x),end=Math.min(16,x+w-1);
   if(end>start){r(colors[2],start,row*4,end-start,3);r(colors[3],start,row*4,end-start,1);r(colors[1],start,row*4+2,end-start,1);
    for(let j=start;j<end;j++)if((j*17+row*13)%7===0)r(colors[1],j,row*4+1);
   }
   x+=w;
  }
 }
 if(name===front){
  // Recessed arch, soot on the firebrick, no painted glowing flames.
  r('#4a3d32',3,6,10,8);r('#96836c',4,5,8,1);r('#817364',3,6,10,1);
  r('#27221e',5,7,6,6);r('#27221e',4,9,8,4);
  r('#171715',5,9,6,4);r('#544337',3,13,10,1);
  r('#a19787',2,14,12,1);r('#483f36',2,15,12,1);
 }
 if(name===top){r('#91897b',0,0,16,1);r('#4b463e',0,15,16,1);r('#282622',6,7,4,2);r('#4b4035',6,9,4,1);}
 return true;
}
