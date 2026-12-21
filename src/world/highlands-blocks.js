// Wildgrid Highlands, original 16-pixel terrain art.
// No external image dependencies. Colors and pixel patterns are authored here.
const blocks = [
  ['sand', 'Dune Sand', 'ground', '#d5c198'],
  ['sandstone', 'Dune Sandstone', 'rock', '#beab84', {top:'sandstone_cut',bottom:'sandstone_cut',side:'sandstone'}],
  ['red_sand', 'Copper Sand', 'ground', '#c38b63'],
  ['terra_cotta', 'Fired Clay', 'rock', '#a85754'],
  ['snow_block', 'Snow', 'snow', '#dbeafa'],
  ['packed_ice', 'Packed Ice', 'ice', '#71a5b8'],
  ['shale', 'Shale', 'rock', '#6c647f'],
  ['slate', 'Slate', 'rock', '#537782'],
  ['granite', 'Granite', 'rock', '#ac7474'],
  ['limestone', 'Limestone', 'rock', '#bcb59f'],
  ['basalt', 'Basalt', 'rock', '#535464', {top:'basalt_cut',bottom:'basalt_cut',side:'basalt'}],
  ['pine_log', 'Pine Log', 'wood', '#6b536a', {top:'pine_log_top',bottom:'pine_log_top',side:'pine_log'}],
  ['pine_leaves', 'Pine Needles', 'foliage', '#417d73', null, true],
  ['pine_planks', 'Pine Planks', 'wood', '#c79592'],
];
export const HIGHLAND_BLOCKS = Object.freeze(Object.fromEntries(blocks.map(([id,name,material,color,faces,cutout=false])=>[id,
  Object.freeze({ id, name, material, color, icon:id, texture:id, faces:faces?Object.freeze(faces):null, cutout }),
])));
export const HIGHLAND_TEXTURE_NAMES = Object.freeze([...new Set(blocks.flatMap(([id,,,,faces])=>faces?[id,...Object.values(faces)]:[id]))]);
const palette = {
  sand:['#c1ad86','#cbb78f','#d5c198','#ddcba4','#e5d4ae'],
  red_sand:['#ac7553','#b6815a','#c38b63','#cc956c','#d3a077'],
  sandstone:['#a8936f','#b6a27b','#beab84','#c7b48c','#d2bf96'],
  terra_cotta:['#703642','#88414b','#a85754','#bf6a5b','#e39373'],
  snow_block:['#9cb6d1','#b9cde4','#cdddf0','#dbeafa','#f3f8f9'],
  packed_ice:['#405e7f','#528198','#69a0b7','#8fc3cd','#bcdee4'],
  shale:['#4a405a','#5a526e','#6c647f','#837792','#a89eb3'],
  slate:['#34505f','#42646f','#537782','#659292','#8bb1ad'],
  granite:['#684854','#875966','#a36970','#bd8280','#dfad98'],
  limestone:['#766f75','#9c9285','#b2aa98','#c5bfa8','#e8dec0'],
  basalt:['#302f40','#414052','#535464','#6b6c78','#8c8795'],
  pine_log:['#393346','#544257','#6b536a','#845e6f','#a57880'],
  pine_log_top:['#42374f','#7a586b','#a6767c','#c99485','#e6b799'],
  pine_leaves:['#234153','#305d66','#417d73','#5a9b83','#8fbf9a'],
  pine_planks:['#583f56','#8d6272','#ad7886','#c79592','#e1ada4'],
};
const accents = [[2,0],[10,1],[5,3],[13,4],[1,6],[8,7],[15,8],[5,10],[10,11],[0,12],[6,14],[14,15]];
const mod=(v,n=16)=>((v%n)+n)%n;
const hash=(x,y,s=0)=>Math.imul((Math.imul(x+7919,1973)^Math.imul(y+31,9277)^Math.imul(s+31,13007)),0x45d9f3b)>>>0;
function sandGrain(x,y,salt){
  let n=Math.imul(x+11,0x9e3779b1)^Math.imul(y+37,0x85ebca6b)^Math.imul(salt,0x41c64e6d);
  n=Math.imul(n^(n>>>16),0x7feb352d);n=Math.imul(n^(n>>>15),0x846ca68b);
  return ((n^(n>>>16))>>>0)&255;
}
function pixelArt(name) {
  const profile=name==='sandstone_cut'?'sandstone':name==='basalt_cut'?'basalt':name;
  const p=palette[profile];
  if(!p) return null;
  const data=new Array(256).fill(null);
  const put=(x,y,i)=>{data[mod(y)*16+mod(x)]=i===null?null:p[i];};
  const field=(fn)=>{for(let y=0;y<16;y++)for(let x=0;x<16;x++)put(x,y,fn(x,y));};
  const line=(x,y,xx,yy,i)=>{const n=Math.max(Math.abs(xx-x),Math.abs(yy-y),1); for(let j=0;j<=n;j++)put(Math.round(x+j*(xx-x)/n),Math.round(y+j*(yy-y)/n),i);};
  switch(name) {
    case 'sand':
    case 'red_sand': {
      const salt=name==='sand'?37:67;
      // Small grains with no repeating ridge/outline. The upper and lower
      // palette entries are rare single flecks, not connected dark curves.
      field((x,y)=>{const grain=sandGrain(x,y,salt);
        return grain<7?0:grain<49?1:grain<220?2:grain<249?3:4;
      });
      break;
    }
    case 'sandstone':
      field((x,y)=>{const grain=sandGrain(x,y,19);
        const layer=y>=4&&y<=5?1:y>=10&&y<=12?3:2;
        return grain<14?Math.max(0,layer-1):grain>235?Math.min(4,layer+1):layer;
      });
      break;
    case 'sandstone_cut':
      field((x,y)=>{const grain=sandGrain(x,y,29);
        return grain<10?0:grain<57?1:grain<201?2:grain<248?3:4;
      });
      break;
    case 'terra_cotta':
      field((x,y)=>[1,2,2,3,2,2,2,0][mod(y+Math.floor(x/4),8)]);
      accents.forEach(([x,y],i)=>{put(x,y,i%2===0?3:1);});
      break;
    case 'snow_block':
      field((x,y)=>[2,2,3,3,4][hash(x,y,23)%5]);
      for(const [x,y] of [[1,4],[9,2],[12,10],[5,13]]){put(x,y,4); put(x+1,y,4); put(x+3,y+1,1);put(x+4,y+1,2);put(x+1,y+1,3);}
      break;
    case 'packed_ice':
      field((x,y)=>[1,2,2,2,3,3,4,3][mod(x+y*2,8)]);
      line(-1,13,4,8,0);line(4,8,8,8,0);line(8,8,13,3,0);line(13,3,16,3,0);
      line(4,9,8,9,4);line(8,9,13,4,4);line(7,8,5,4,1);line(11,5,12,1,1);
      accents.forEach(([x,y],i)=>{if(i%3===0)put(x,y,4);});break;
    case 'shale':
      field((x,y)=>[0,1,2,2,3,2,1,2][mod(y-Math.floor(mod(x+2)/4),8)]);
      for (const [x,y] of [[3,2],[11,5],[1,9],[7,12]]) line(x,y,x+3,y,3);
      break;
    case 'slate':
      field((x,y)=>[0,1,2,2,3,2,2,1][mod(x+3*y,8)]);
      for (const [x,y] of [[3,2],[10,5],[1,9],[8,12]]) line(x,y,x+4,y+1,3);
      break;
    case 'granite':
      field((x,y)=>[1,2,2,3,3][hash(x,y,41)%5]);
      accents.forEach(([x,y],i)=>{put(x,y,i%3===0?0:4);put(x+1,y,3);if(i%3!==0)put(x,y+1,1);});
      break;
    case 'limestone':
      field((x,y)=>[2,3,3,3,4,3,2,1][mod(y+Math.round(Math.sin(x*Math.PI/8)),8)]);
      for (const [x,y] of [[3,4],[11,1],[12,12],[2,13]]) {put(x,y,1);put(x+1,y,0);put(x+1,y-1,4);}
      break;
    case 'basalt':
      field((x,y)=>[0,3,2,2,1,2,2,1][mod(x+(x>5&&x<13&&y>6&&y<11?1:0),8)]);
      for(const [x,y] of [[1,1],[4,7],[9,3],[14,12]])line(x,y,x+1,y+2,3);
      break;
    case 'basalt_cut':
      field((x,y)=>{const t=mod(x+Math.round(Math.sin(y*Math.PI/8)),8);return t===0||mod(y+t,8)===0?0:t===1?3:2;});
      for(const [x,y] of accents)put(x,y,1);
      break;
    case 'pine_log':
      field((x,y)=>[0,2,3,1,2,4,3,1][mod(x+Math.round(Math.sin(y*Math.PI/8)),8)]);
      for(const [x,y] of [[4,0],[10,8],[5,13],[14,12]]){line(x,y,x,y+2,0);put(x-1,y+1,3);}
      break;
    case 'pine_log_top':
      field((x,y)=>{const dx=Math.abs(x-8),dy=Math.abs(y-7);return [2,3,1,4,3,2,4,1,0,0,0,0,0][Math.round(Math.max(dx,dy)+Math.min(dx,dy)*.5)];});
      line(2,3,5,6,0);line(13,12,11,10,1);
      break;
    case 'pine_leaves':
      field((x,y)=>hash(x,y,76)%15===0?0:null);
      for(let j=-2;j<16;j+=4)for(let i=-2;i<16;i+=5){
        const x=i+Math.floor(j/4)%2*2, y=j;
        line(x-3,y+1,x+3,y+1,0);line(x-3,y+2,x+3,y+2,0);
        line(x,y-2,x,y+2,1);line(x-2,y+1,x,y-2,2);line(x,y-2,x+3,y+1,3);
        line(x-2,y+2,x,y,2);line(x,y,x+2,y+2,2);put(x,y-1,4);
      }
      for(const [x,y] of accents){put(x,y,null);if((x+y)%2===0)put(x+1,y,null);}
      break;
    case 'pine_planks':
      field((x,y)=>{const row=Math.floor(y/4), u=mod(x+[0,9,5,12][row]);return y%4===3?0:u===0?1:y%4===0?4:u===1?4:row%2?2:3;});
      for(const [x,y] of [[3,1],[12,5],[6,9],[13,13]]){line(x,y,x+2,y,1);put(x+3,y,3);}
      break;
  }
  return data;
}
export const highlandTilePixels = pixelArt;
export function drawHighlandTile(name, context, ox=0, oy=0) {
  const data=pixelArt(name);
  if(!data)return false;
  context.clearRect(ox,oy,16,16);
  for(let i=0;i<data.length;i++){
    if(data[i]===null)continue;
    context.fillStyle=data[i];
    context.fillRect(ox+i%16,oy+(i>>4),1,1);
  }
  return true;
}

