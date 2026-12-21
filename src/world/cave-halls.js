// Seeded, sparse underground landmarks. Stamp only the requested chunk.
import {CAVE_LIGHT_IDS} from './cave-light-colors.js?v=1';
import {stampArchiveVault} from './archive-vault.js?v=1';
import {stampArchive} from './echo-archive.js?v=1';
import {stampArray} from './resonance-array.js?v=1';
import {stampRitual} from './shadow-ritual.js?v=1';
import {seedHash} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const CAVE_HALL_CELL=96;
const dirs=[[1,0],[0,1],[-1,0],[0,-1]], tile=(x,z)=>x+','+z;
export const HALL_TYPES=['vault','pillars','ritual'];
const mod=(n,m)=>((n%m)+m)%m;
const dry=c=>(c.waterY??-1)<=c.top;
const upper=c=>c.caveTop2>=c.caveLow2+1;
const schemes=[[1,0],[3,3],[2,4],[2,2],[0,4],[1,3],[4,2],[0,3],[2,3]];
const shape=(u,v,style)=>{
  const a=Math.abs(u), b=Math.abs(v);
  if(style===1)return Math.max(a,b,.74*(a+b));
  if(style===2)return Math.sqrt(a*a+b*b)*(1-.075*Math.cos(Math.atan2(v,u)*5));
  return Math.hypot(a,b);
};
export function createCaveHalls(terrainColumn,hash){
  const objects=new WeakMap(),strings=new Map();
  const cacheFor=p=>{
    const caches=p&&typeof p==='object'?objects:strings;
    if(!caches.has(p))caches.set(p,{sites:new Map(),chunks:new Map()});
    return caches.get(p);
  };
  function site(gx,gz,p){
    if(p==='legacy')return null;
    const cache=cacheFor(p).sites,k=tile(gx,gz);
    if(cache.has(k))return cache.get(k);
    const seed=seedHash(p?.seed)||617,roll=(a,b)=>hash(gx+77*a,gz+113*b,seed^0x738668);
    const kind=HALL_TYPES[mod(gx+2*gz+Math.floor(roll(1,4)*3),3)];
    const variant=Math.floor(roll(2,7)*3),turn=Math.floor(roll(6,5)*4);
    const rx=(kind==='ritual'?14:kind==='pillars'?13:10)+Math.floor(roll(5,8)*3);
    const rz=(kind==='ritual'?12:kind==='pillars'?9:12)+Math.floor(roll(8,2)*3);
    const [dx,dz]=dirs[turn],layout=Math.floor(roll(12,32)*3);
    const columns=new Map();
    const col=(x,z)=>{
      const k=tile(x,z);
      if(!columns.has(k))columns.set(k,terrainColumn(x,z,'survival',p));
      return columns.get(k);
    };
    let result=null;
    for(let attempt=0;attempt<15;attempt++){
      const x=gx*CAVE_HALL_CELL+28+Math.floor(roll(18+attempt,14)*41),z=gz*CAVE_HALL_CELL+28+Math.floor(roll(49+attempt,29)*41);
      if(Math.hypot(x-7,z)<36)continue;
      const c=col(x,z),y=c.caveLow2;
      if(!upper(c)||!dry(c)||y<13)continue;
      const at=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx];
      const h=kind==='ritual'?9:kind==='pillars'?8:7;
      let valid=true;
      for(let u=-rx;u<=rx;u+=4)for(let v=-rz;v<=rz;v+=4){
        if(shape(u/rx,v/rz,variant)>1.04)continue;
        const c=col(...at(u,v));
        if(!dry(c)||c.top<y+h+5){valid=false;break;}
      }
      if(!valid)continue;
      const exits=[];
      for(const [su,sv] of dirs){
        const radius=su?rx:rz;
        search:for(let dist=radius+4;dist<=radius+16;dist++)for(const lane of [0,-4,4,-6,6,-2,2]){
          const pU=su*dist+sv*lane,pV=sv*dist-su*lane,[a,b]=at(pU,pV),end=col(a,b);
          if(!upper(end)||Math.abs(end.caveLow2-y)>3||end.top<end.caveLow2+7)continue;
          const outlets=dirs.filter(([dx,dz])=>{
            const q=col(a+dx,b+dz);return upper(q)&&Math.abs(q.caveLow2-end.caveLow2)<=1;
          }).length;
          if(outlets<2)continue;
          const steps=[];
          for(let i=radius-3;i<=dist;i++){
            const u=su*i+sv*lane,v=sv*i-su*lane,s=y+Math.round((end.caveLow2-y)*(i-radius+3)/(dist-radius+3));
            const [ax,az]=at(u,v),stone=col(ax,az);
            if(stone.top<s+7){steps.length=0;break;}
            steps.push({u,v,y:s,x:ax,z:az});
          }
          if(steps.length<6)continue;
          exits.push({side:[su,sv],lane,steps,finish:[a,end.caveLow2,b]});
          break search;
        }
      }
      if(exits.length<2)continue;
      result={kind,variant,layout,turn,x,y,z,rx,rz,height:h,dx,dz,exits,gx,gz};
      break;
    }
    cache.set(k,result);if(cache.size>160)cache.delete(cache.keys().next().value);
    return result;
  }
  function stamp(site,cx,cz,p,emit){
    const {x,y,z,rx,rz,variant,kind,layout,dx,dz,height,turn,exits}=site;
    const luminous=schemes[HALL_TYPES.indexOf(kind)*3+layout].map(i=>CAVE_LIGHT_IDS[i]);
    const ox=cx*16,oz=cz*16,at=(u,v)=>[x+u*dx-v*dz,z+u*dz+v*dx];
    const salt=seedHash(p?.seed)^Math.imul(x,42317)^Math.imul(z,92821);
    const roll=(u,v)=>hash(u,v,salt);
    const fall=(u,v)=>shape(u/rx,v/rz,variant);
    const put=(u,h,v,type)=>{const [a,b]=at(u,v);if(a>=ox&&a<=ox+15&&b>=oz&&b<=oz+15)emit(a,h,b,type);};
    for(let a=Math.max(ox,x-Math.max(rx,rz)-2);a<=Math.min(ox+15,x+Math.max(rx,rz)+2);a++)
      for(let b=Math.max(oz,z-Math.max(rx,rz)-2);b<=Math.min(oz+15,z+Math.max(rx,rz)+2);b++){
        const u=(a-x)*dx+(b-z)*dz,v=(b-z)*dx-(a-x)*dz,d=fall(u,v);
        if(d>1)continue;
        const n=roll(Math.floor(u/2),Math.floor(v/2)),r=Math.hypot(u,v);
        const border=d>.85,ceiling=y+Math.max(3,Math.floor(height-1.0-d*d*3+(kind==='vault'?1.2*n:.45*n)));
        const aisle=kind==='ritual'&&(Math.abs(u)===1||Math.abs(v)===1)&&r>3&&r<10;
        const band=kind==='ritual'&&(Math.abs(r-5)<.55||Math.abs(r-(variant===1?7.4:8.6))<.55);
        let floor=band?'granite':aisle?'slate':n<.22?'cobble':n<.67?(kind==='vault'?'stone':'slate'):'basalt';
        if(kind==='vault'&&layout===1)floor=n<.45?'calcite':n<.68?'packed_ice':'stone';
        if(kind==='vault'&&layout===2)floor=border?'basalt':n<.46?'granite':'stone';
        if(kind==='pillars'&&layout===1)floor=Math.abs(v)<=2?'granite':n<.57?'basalt':'cobble';
        if(kind==='pillars'&&layout===2)floor=Math.abs(u+v)%6<2?'slate':n<.51?'calcite':'stone';
        if(kind==='pillars'&&layout===0&&Math.abs(u)%5===0&&n<.76)floor='granite';
        if(kind==='ritual'&&layout===1)floor=Math.abs(u)===Math.abs(v)||Math.abs(v)===3?'calcite':'basalt';
        if(kind==='ritual'&&layout===2)floor=Math.abs(u)%5===0&&Math.abs(v)<7?'slate':n<.46?'granite':'cobble';
        emit(a,y-1,b,floor);
        for(let h=y;h<=ceiling;h++)emit(a,h,b,null);
        if(border&&n>.66&&Math.abs(u)%3===0&&Math.abs(v)%3===0)emit(a,y,b,n>.9?luminous[mod(u+v+turn,2)]:'basalt');
      }
    // Never block the walkable approaches with a prop. Arrangements stay a few steps off the main lines.
    const column=(u,v,h,base='basalt',cap='slate',lamp=null,wide=false)=>{
      if(fall(u,v)>.82)return;
      if(wide)for(const [a,b] of dirs)put(u+a,y,v+b,base);
      for(let i=0;i<h;i++)put(u,y+i,v,i===h-1?cap:i===2&&lamp?lamp:base);
    };
    if(kind==='vault'&&layout===1){
      for(const [u,v] of [[-6,-4],[6,5],[-6,4],[5,-6],[-2,6],[3,6],[-3,-6],[3,-5]]){
        column(u,v,2+Math.floor(roll(u,v)*3),'packed_ice','calcite',luminous[0],true);
        put(u,y-1,v+1,luminous[0]);
      }
    }else if(kind==='vault'&&layout===2){
      for(const u of [-6,0,6])for(const v of [-7,7]){
        if(fall(u,v)>.88)continue;
        for(let k=-2;k<=2;k++)if(fall(u+k,v)<.94){
          put(u+k,y,v,'basalt');
          if(Math.abs(k)<2)put(u+k,y+1,v,'granite');
          if(k===0)put(u+k,y+2,v,luminous[v<0?0:1]);
        }
      }
      for(const [u,v] of [[-3,4],[3,-4],[-5,-3],[5,3]])put(u,y-1,v,luminous[mod(u+v,2)]);
    }else if(kind==='vault'){
      for(const [u,v] of [[-6,-4],[6,5],[-7,4],[5,-6],[0,6],[-2,-7]]){
        if(fall(u,v)>.82)continue;
        const top=y+Math.floor(height-1-fall(u,v)**2*3);
        for(let h=top-2;h<=top;h++)put(u,h,v,h===top-2&&roll(u,v)>.36?luminous[mod(u-v,2)]:'basalt');
        if(roll(u,v)>.52)column(u,v,1,'stone','granite',null,true);
      }
      for(const [u,v] of [[-4,1],[3,-4],[5,3],[-1,-5]])put(u,y-1,v,luminous[mod(u+v,2)]);
    }else if(kind==='pillars'&&layout===1){
      for(const u of [-8,-3,3,8]){
        column(u,-3,5,'basalt','granite',luminous[0],true);
        column(u,3,5,'basalt','granite',luminous[0],true);
        for(let v=-2;v<=2;v++)put(u,y+4,v,v===0?luminous[1]:'granite');
      }
    }else if(kind==='pillars'&&layout===2){
      for(const u of [-8,-4,0,4,8])for(const sign of [-1,1]){
        const v=sign*(3+Math.abs(u/4)%3),n=roll(u,v);
        column(u,v,n<.42?2:5,'calcite','slate',null,true);
        put(u,y-1,v-sign,luminous[mod(u+v,2)]);
        if(n<.4)put(u+1,y,v-sign,'cobble');
      }
    }else if(kind==='pillars'){
      for(const u of [-8,-4,0,4,8])for(const v of [-5,5]){
        const n=roll(u,v);
        column(u+(n>.79?1:0),v,3+Math.floor(n*4),n<.48?'slate':'basalt',n>.28?'granite':'cobble',n<.81?luminous[mod(u+v+Math.abs(u)/4,2)]:null,true);
      }
      for(const v of [-3,3])put(0,y-1,v,luminous[mod(v+turn,2)]);
    }else if(layout===1){
      for(const [u,v] of [[-6,-6],[-6,6],[6,-6],[6,6]])column(u,v,6,'basalt','slate',luminous[u*v<0?0:1],true);
      for(let i=-3;i<=3;i++){
        put(i,y,0,'basalt');put(0,y,i,'basalt');
        if(Math.abs(i)<3){put(i,y+1,0,i?luminous[0]:'basalt');put(0,y+1,i,i?luminous[1]:'basalt');}
      }
      put(0,y+2,0,'calcite');
    }else if(layout===2){
      for(const t of [-5,5]){
        for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++)if(Math.abs(u)+Math.abs(v)<4)
          put(t+u,y,v,Math.abs(u)+Math.abs(v)===2?'slate':'granite');
        column(t,0,4,'basalt','granite',luminous[t<0?0:1],true);
        for(const v of [-5,-3,3,5])put(t,y-1,v,luminous[t<0?0:1]);
      }
    }else{
      const ring=variant===1?[[-7,-5],[-7,5],[7,-5],[7,5],[-3,-7],[3,7]]:[[-7,0],[7,0],[-5,-5],[5,5],[0,-7],[0,7]];
      for(const [u,v] of ring)column(u,v,3+Math.floor(roll(u,v)*4),'basalt','cobble',luminous[mod(u+v+turn,2)],true);
      for(let u=-2;u<=2;u++)for(let v=-2;v<=2;v++){
        if(Math.abs(u)+Math.abs(v)>3)continue;
        put(u,y,v,'slate');
        if(Math.abs(u)+Math.abs(v)<=2)put(u,y+1,v,Math.abs(u)+Math.abs(v)===1?luminous[mod(u+v+turn,2)]:'basalt');
      }
      put(0,y+2,0,'granite');
      for(const u of [-3,3])for(const v of [-5,5])put(u,y-1,v,luminous[mod(u+v,2)]);
    }
    for(const exit of exits){
      const [su,sv]=exit.side;
      for(let i=0;i<exit.steps.length;i++){
        const {u,v,y:s}=exit.steps[i],last=i===exit.steps.length-1;
        for(let w=-1;w<=1;w++){
          const a=u+w*sv,b=v-w*su;
          if(!last||w!==0)put(a,s-1,b,'slate');
          for(let h=s;h<=s+2;h++)put(a,h,b,null);
        }
      }
    }
    if(kind==='ritual')stampRitual(site,(u,h,v,type)=>put(u,y+h,v,type));
    if(kind==='pillars')stampArray(site,(u,h,v,type)=>put(u,y+h,v,type));
    if(kind==='vault'){
      stampArchive(site,(u,h,v,type)=>put(u,y+h,v,type));
      stampArchiveVault(site,(u,h,v,type)=>put(u,y+h,v,type));
    }
  }
  function chunk(cx,cz,p){
    if(p==='legacy')return [];
    const cache=cacheFor(p).chunks,k=tile(cx,cz);if(cache.has(k))return cache.get(k);
    const ox=cx*16,oz=cz*16;
    const gx=Math.floor(ox/CAVE_HALL_CELL),gz=Math.floor(oz/CAVE_HALL_CELL);
    const bin=new Map(),emit=(x,y,z,type)=>bin.set([x,y,z].join(','),{x,y,z,type});
    for(let a=gx-1;a<=gx+1;a++)for(let b=gz-1;b<=gz+1;b++){
      const s=site(a,b,p);if(!s)continue;
      const reach=Math.max(s.rx,s.rz)+18;
      if(s.x<ox-reach||s.x>ox+15+reach||s.z<oz-reach||s.z>oz+15+reach)continue;
      stamp(s,cx,cz,p,emit);
    }
    const result=[...bin.values()];cache.set(k,result);if(cache.size>480)cache.delete(cache.keys().next().value);
    return result;
  }
  return {site,chunk};
}
