import {PORTAL_FRAME,portalColors} from '../world/portals.js?v=portal1';
export const portalBlocks=[
  {id:PORTAL_FRAME,name:'Portal Frame Stone',textures:{all:PORTAL_FRAME}},
  ...portalColors.flatMap(([key,name])=>[
    {id:'color_block_'+key,name:name+' Color Block',textures:{all:'color_block_'+key}},
    {id:'portal_rune_'+key,name:name+' Portal Runestone',textures:{all:'portal_rune_'+key}}
  ])
];
const tiles=new Map(portalColors.flatMap(([key,,,color],i)=>[
  ['color_block_'+key,{color,i,rune:false}],['portal_rune_'+key,{color,i,rune:true}]
]));
const tone=(s,k)=>'#'+[1,3,5].map(i=>Math.max(0,Math.min(255,Math.round(parseInt(s.slice(i,i+2),16)*k))).toString(16).padStart(2,'0')).join('');
export function drawPortalTile(name,g){
  const t=tiles.get(name);
  const r=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  if(!t){
    if(name!==PORTAL_FRAME)return false;
    r(0,0,16,16,'#323644');r(1,1,14,14,'#474a59');
    r(1,1,14,1,'#626477');r(1,2,1,12,'#585b6f');
    r(2,14,13,1,'#252733');r(14,2,1,12,'#2b2d38');
    for(const [x,y,s] of [[4,4,4],[8,5,3],[3,10,3],[6,11,4],[10,9,2]])r(x,y,s,1,'#3c3e4b');
    return true;
  }
  r(0,0,16,16,t.color);
  if(!t.rune)return true;
  r(0,0,16,16,tone(t.color,.29));r(1,1,14,14,tone(t.color,.49));r(2,2,12,12,tone(t.color,.72));
  r(3,3,10,1,t.color);r(3,12,10,1,t.color);r(3,4,1,8,t.color);r(12,4,1,8,t.color);
  r(6,5,4,6,tone(t.color,1.55));r(5,6,6,4,tone(t.color,1.55));r(7,7,2,2,'#faf8f2');
  for(let bit=0;bit<4;bit++)if((t.i>>bit)&1)r(bit%2?14:0,bit<2?5:9,2,2,tone(t.color,1.35));
  return true;
}

