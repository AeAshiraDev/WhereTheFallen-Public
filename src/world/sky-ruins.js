import {WORLD_CEILING} from './world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const SKY_RUINS='sky-ruins-v1', SKY_RUINS_RARE='sky-ruins-v2';
export const isSkyRuins=generation=>generation===SKY_RUINS||generation===SKY_RUINS_RARE;
export const RUIN_REGION=480;
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const intersects=(s,x,z,w)=>{const pad=s.kind==='island'?2:0;return s.x+s.rx+pad>=x&&s.x-s.rx-pad<x+w&&s.z+s.rz+pad>=z&&s.z-s.rz-pad<z+w;};
function noise(x,z,seed){
  let h=seed^Math.imul(x,0x7feb352d)^Math.imul(z,0x846ca68b);
  h=Math.imul(h^(h>>>16),0x45d9f3b);h=Math.imul(h^(h>>>16),0x45d9f3b);
  return ((h^(h>>>16))>>>0)/4294967296;
}
const span=(a,b,id)=>[Math.round(a),Math.round(b),id];
// Index of each block in a clockwise square staircase, starting by the south door.
function stairIndex(x,z,r){
  let i;
  if(z===r)i=x+r;
  else if(x===r)i=2*r+r-z;
  else if(z===-r)i=4*r+r-x;
  else if(x===-r)i=6*r+z+r;
  else return -1;
  return (i-r+8*r)%(8*r);
}
export function landmarkColumn(site,x,z){
  const a=x-site.x,b=z-site.z,u=Math.abs(a),v=Math.abs(b);
  const out=[];
  const add=(lo,hi,id)=>{lo=Math.max(1,lo);hi=Math.min(WORLD_CEILING,hi);if(lo<=hi)out.push(span(lo,hi,id));};
  if(site.kind==='tower'){
    const q=Math.max(u,v),r=site.r,base=site.y,h=site.h;
    if(site.rare){
      // Stepped octagonal shell in two pieces. Only the staircase and the
      // suspended shard bridge the silhouette gap; the walls do not.
      const oct=Math.max(q,Math.ceil((u+v)/1.56)),k=Math.floor((r-3)*.74);
      if(oct>r+2)return out;
      const gapLo=Math.floor(h*.46),gapHi=Math.floor(h*.62);
      const texture=noise(x,z,site.s^451),wear=noise(x>>1,z>>1,site.s^933);
      const axis=u>=v,pa=axis?Math.sign(a)*k:clamp(a,-k,k),pb=axis?clamp(b,-k,k):Math.sign(b)*k;
      const stair=q>=k-1&&q<=k+1?stairIndex(pa,pb,k):-1;
      const stairAt=t=>stair>=0&&((t-1)%(8*k)+8*k)%(8*k)===stair;
      const riftTop=gapHi+(r-oct>5?0:Math.floor((wear-.65)*19));
      if(oct<=r+1)add(site.bottom,base-1,'cobble');
      for(let t=0;t<=h+4;t++){
        let id=null;
        const band=t%23,door=b>0&&u<=3&&t<9-(u===3?2:0);
        const slit=Math.min(u,v)%10<=1&&band>=9&&band<=15;
        const edge=t>=gapHi+9&&band<=3||t>1&&t<gapLo-5&&band<=2?r+1:r;
        const inBody=t>0&&(t<gapLo-(wear>.72?Math.floor(wear*9):0)||t>=riftTop&&t<h);
        if(t===0&&oct<=r+1)id='stone';
        if(inBody&&oct>=r-2&&oct<=edge&&!door&&(!slit||band<=10&&wear>.8))
          id=band<=3?'limestone':wear>.74&&texture>.65?'slate':texture>.53?'stone':'cobble';
        if(oct===edge+1&&inBody&&band>=11&&band<=20&&wear>.78&&!door)
          id=texture>.37?'pine_leaves':'slate';
        if(oct<=r-2&&(t===gapLo-3||t===gapHi+8)&&!stairAt(t-1)&&!stairAt(t-2)&&!stairAt(t-3))id='slate';
        if(t>0&&t<h&&stairAt(t))id=t>=gapLo-3&&t<=gapHi+8?'limestone':'pine_planks';
        if(t===h&&oct<=r+2&&!stairAt(h-1)&&!stairAt(h-2)&&!stairAt(h-3))id='slate';
        if(t>h&&oct>=r&&oct<=r+2&&(t<=h+2||(u+v)%5<=2))id=t===h+2?'limestone':'cobble';
        const d=Math.abs(t-Math.round((gapLo+gapHi)/2));
        if(d<=7&&u+v<=Math.floor((8-d)*.63))id='witchglass_amber';
        if(id){const y=base+t,last=out.at(-1);if(last?.[2]===id&&last[1]===y-1)last[1]=y;else add(y,y,id);}
      }
      return out;
    }
    if(q>r+1||q===r+1&&u===v)return out;
    if(q<=r+1)add(site.bottom,base-1,'cobble');
    // The ground-level arch and upper window slits leave actual empty cells.
    for(let t=0;t<=h+3;t++){
      let id=null;
      if(t===0&&q<=r)id='stone';
      if(t>0&&t<h&&q>=r-1&&q<=r){
        const door=b>=r-1&&(u<=1&&t<5||u===2&&t<3);
        const window=t>=10&&t%14>=9&&t%14<=11&&(u<=1&&v>=r-1||v<=1&&u>=r-1);
        if(!door&&!window)id=t%14===0||t%14===1?'slate':((a+b)&3)===0?'cobble':'stone';
      }
      if(t>2&&t<h&&t%14===0&&q<=r-2&&(q===r-2||u<=1&&v<=1))id='oak_planks';
      if(t===h&&q<=r+1)id='slate';
      if(t>h&&q===r+1&&(t===h+1||((u+v)&1)===1))id='cobble';
      if(id){const y=base+t,last=out.at(-1);if(last?.[2]===id&&last[1]===y-1)last[1]=y;else add(y,y,id);}
    }
    return out;
  }
  if(site.kind==='spire'){
    if(site.rare){
      const q=Math.max(u,v),r=site.r,top=site.y+site.h;
      if(q>r+1)return out;
      add(site.bottom,site.y+5,'granite');
      if(q<=r){
        add(site.y+6,site.y+10,'stone');
        if(q<r){
          add(site.y+11,top-7,q===r-1&&u===v?'stone':'slate');
          add(top-6,top-4,'granite');
          if(q<=r-3)add(top-3,top,'stone');
        }
      }
      return out;
    }
    const r=Math.max(u/site.rx,v/site.rz,(u+v)/(1.45*Math.max(site.rx,site.rz)));
    if(r>1)return out;
    const h=Math.max(3,Math.floor(site.h*(1-Math.pow(r,1.95))+
      (noise(x>>1,z>>1,site.s)-.5)*7));
    const top=site.y+h;
    add(site.bottom,Math.min(top,site.y+6),'granite');
    add(site.y+7,top-5,site.s%2?'slate':'stone');
    add(Math.max(site.y+7,top-4),top,'granite');
    return out;
  }
  const r=Math.hypot(a/site.rx,b/site.rz),edge=1+(noise(x>>1,z>>1,site.s)-.5)*.17;
  if(r>=edge)return out;
  const amount=1-r/edge;
  const y=site.y+Math.round(amount*5+(noise(x>>2,z>>2,site.s^78)-.5)*4);
  const depth=Math.max(1,Math.floor(site.h*Math.pow(amount,.72)*(.85+.3*noise(x>>1,z>>1,site.s^71))));
  const base=y-depth,cap=y>330?'snow_block':'grass';
  add(base,Math.min(y-3,base+Math.floor(depth*.48)),'slate');
  add(Math.min(y-2,base+Math.floor(depth*.48)+1),y-2,'stone');
  add(y-1,y-1,'dirt');add(y,y,cap);
  return out;
}

export function createSkyRuins(shape,seed,rare=false,tall=false){
  // One candidate wins a seeded 3x3 neighborhood. Adjacent regions cannot
  // both win, including across zero and across independently requested tiles.
  const rank=(x,z)=>noise(x,z,seed^0x2fe84391);
  function isolated(x,z){
    const here=rank(x,z);
    for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
      if(!dx&&!dz)continue;
      const there=rank(x+dx,z+dz);
      if(there>here||there===here&&(dx<0||dx===0&&dz<0))return false;
    }
    return true;
  }
  const cache=new Map();
  function get(rx,rz){
    const key=rx+','+rz;
    if(cache.has(key))return cache.get(key);
    const random=i=>noise(rx,rz,seed^Math.imul(i,0x4ac9f8d1));
    const near=!rare&&rx>=-1&&rx<=0&&rz>=-1&&rz<=0;
    const sector=(rx+1)*2+rz+1,rotation=Math.floor(noise(1,1,seed^30941)*4);
    const variant=near?[.20,.49,.80,random(1)][(sector+rotation)&3]:random(1);
    const cx=near?(rx===-1?-1:1)*(142+Math.floor(random(2)*72)):rx*RUIN_REGION+132+Math.floor(random(2)*216);
    const cz=near?(rz===-1?-1:1)*(142+Math.floor(random(3)*72)):rz*RUIN_REGION+132+Math.floor(random(3)*216);
    const sites=[];
    const n=Math.hypot(cx-7,cz);
    if(n>160&&(!rare||isolated(rx,rz))){
      if(variant>.63){
        const count=3+Math.floor(random(4)*3),angle=random(5)*Math.PI*2;
        const height=clamp(Math.max(shape(cx,cz).height+65,203+Math.floor(random(8)*105)),206,397);
        for(let i=0;i<count;i++){
          const t=angle+i*2*Math.PI/(count-1),d=i===0?0:48+Math.floor(random(34+i)*24);
          const x=cx+Math.round(Math.cos(t)*d),z=cz+Math.round(Math.sin(t)*d);
          const r=i===0?19+Math.floor(random(44)*5):9+Math.floor(random(43+i)*9);
          const spread=Math.round((random(67+i)-.5)*51);
          const y=tall?clamp(Math.max(height+spread+Math.floor(random(9)*460),shape(x,z).height+58),205,WORLD_CEILING-30):
            clamp(Math.max(height+spread,shape(x,z).height+58),200,450);
          sites.push({kind:'island',group:key,x,z,rx:r,rz:r-2+Math.floor(random(72+i)*5),y,h:Math.floor(r*.9+random(81+i)*9),s:Math.floor(random(54+i)*1e7)});
        }
      }else {
        const kind=variant<.33?'tower':'spire',r=kind==='tower'?(rare?21+Math.floor(random(4)*6):5+Math.floor(random(4)*3)):9+Math.floor(random(4)*9);
        for(let i=0;i<7;i++){
          const offsets=[[0,0],[32,0],[-32,0],[0,32],[0,-32],[38,32],[-38,-32]];
          const x=clamp(cx+offsets[i][0],rx*RUIN_REGION+115,(rx+1)*RUIN_REGION-115);
          const z=clamp(cz+offsets[i][1],rz*RUIN_REGION+115,(rz+1)*RUIN_REGION-115);
          const g=shape(x,z);
          const edge=[shape(x-r,z-r),shape(x+r,z+r),shape(x-r,z+r),shape(x+r,z-r)];
          if(g.waterY>g.height||edge.some(q=>q.waterY>q.height||Math.abs(q.height-g.height)>(kind==='tower'?10:30))||g.height>(tall?WORLD_CEILING-180:340))continue;
          const h=Math.min(kind==='tower'?(rare?146+Math.floor(random(6)*35):58+Math.floor(random(6)*43)):rare?225+Math.floor(random(6)*66):95+Math.floor(random(6)*76),(tall?WORLD_CEILING-9:503)-g.height);
          sites.push({kind,x,z,...(rare?{rare:true}:{}),rx:r+(rare&&kind==='tower'?2:1),rz:r+(rare&&kind==='tower'?2:1),r,y:g.height+1,h,s:Math.floor(random(7)*1e7),
            bottom:Math.min(g.height,...edge.map(q=>q.height))-3});break;
        }
      }
    }
    cache.set(key,sites);
    if(cache.size>768)cache.delete(cache.keys().next().value);
    return sites;
  }
  function area(x,z,size){
    const sites=[];
    for(let a=Math.floor(x/RUIN_REGION);a<=Math.floor((x+size-1)/RUIN_REGION);a++)
    for(let b=Math.floor(z/RUIN_REGION);b<=Math.floor((z+size-1)/RUIN_REGION);b++)
      for(const s of get(a,b))if(intersects(s,x,z,size))sites.push(s);
    return sites;
  }
  function column(x,z){
    const sites=area(x,z,1);if(!sites.length)return undefined;
    const rows=sites.flatMap(s=>landmarkColumn(s,x,z));
    return rows.length?rows.sort((a,b)=>a[0]-b[0]):undefined;
  }
  return {area,column};
}
