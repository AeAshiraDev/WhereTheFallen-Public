import {makeShape,SEA_LEVEL,SHAPE_MIN_Y,SHAPE_MAX_Y} from './overworld-shape.js?v=3';

export const WIDE_REGIONS='wide-regions-v1';
const SIZE=704,HALF=SIZE/2;
const mix=(a,b,w)=>a+(b-a)*w;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x));
const smooth=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t);};
export function makeWideRegions(seed=0){
  const base=makeShape(seed);
  const hash=(x,z,s)=>{
    let n=Math.imul(x^seed,0x85ebca6b)^Math.imul(z,0xc2b2ae35)^s;
    n=Math.imul(n^(n>>>15),0x2c1b3c6d);
    return ((n^(n>>>16))>>>0)/2147483648-1;
  };
  const n=(x,z,s)=>{
    const a=Math.floor(x),b=Math.floor(z),u=smooth(0,1,x-a),v=smooth(0,1,z-b);
    return mix(mix(hash(a,b,s),hash(a+1,b,s),u),mix(hash(a,b+1,s),hash(a+1,b+1,s),u),v);
  };
  const turn=(hash(0,0,173)*2+2)|0, neighbors=[[1,0],[0,1],[-1,0],[0,-1]];
  const kinds=['desert','canyon','ocean','plains'];
  const far=['wild','wild','wild','forest','desert','plains','ocean','canyon','mountain','wild'];
  function cell(i,j){
    const nearby=neighbors.findIndex(([x,z])=>i===x&&j===z);
    const [u,v]=neighbors[turn],summit=i===u-v&&j===v+u;
    const kind=!i&&!j?'plains':nearby>=0?kinds[(nearby+turn)%4]:summit?'mountain':
      far[Math.min(far.length-1,Math.floor((hash(i,j,197)+1)*far.length*.5))];
    const cx=i*SIZE+7+(!i&&!j?0:Math.round(hash(i,j,242)*28));
    const cz=j*SIZE+(!i&&!j?0:Math.round(hash(i,j,983)*28));
    return {kind,cx,cz,angle:hash(i,j,597)*Math.PI/3,phase:hash(i,j,723)*Math.PI};
  }
  const cells=new Map();
  const siteAt=(i,j)=>{
    const key=i+','+j;
    let site=cells.get(key);
    if(!site){site=cell(i,j);if(cells.size>=192)cells.delete(cells.keys().next().value);cells.set(key,site);}
    return site;
  };
  const shape=(x,z)=>{
    const s=base(x*.66,z*.66);
    s.snowline=Math.max(201,s.snowline+23);
    const i=Math.floor((x-7+HALF)/SIZE),j=Math.floor((z+HALF)/SIZE);
    const {kind,cx,cz,angle,phase}=siteAt(i,j);
    const clearing=n(x/94,z/94,4056);
    const sparse=clamp(.31+clearing*.94,.02,1);
    if(kind==='wild'||kind==='forest')return {...s,wide:true,treeFactor:kind==='forest'?Math.max(.45,sparse):sparse};
    const a=x-cx+n(x*.006,z*.006,817)*34;
    const b=z-cz+n(x*.006,z*.006,934)*34;
    const u=a*Math.cos(angle)+b*Math.sin(angle),v=-a*Math.sin(angle)+b*Math.cos(angle);
    const d=Math.hypot(u/1.14,v/.98);
    // Preserve an uninterrupted inner biome, but break its silhouette with
    // meandering inlets and dry fingers. A zero seam envelope makes mixing
    // continuous even when a warped finger reaches the next macrocell.
    const contour=(n(x*.0075,z*.0075,377)*86+n(x*.016,z*.016,678)*24+n(x*.029,z*.029,128)*9)*smooth(95,170,d);
    const edge=HALF-Math.max(Math.abs(x-(i*SIZE+7)),Math.abs(z-j*SIZE));
    const weight=(1-smooth(152,262,d+contour))*smooth(0,65,edge);
    if(weight<=0)return {...s,wide:true,treeFactor:sparse};
    const rough=n(x*.010,z*.010,504),detail=n(x*.032,z*.032,163);
    let h,t,w,c,snowline=s.snowline;
    if(kind==='plains'){
      const center=!i&&!j?61:63+Math.round(hash(i,j,699)*5);
      h=center+rough*1.6+detail*.55;t=.13;w=-.12;c=.35;
    }else if(kind==='desert'){
      const dunes=.72*Math.sin(a*.072+b*.024+phase+rough*2.1)+.28*Math.sin(a*.141-b*.072);
      h=65+rough*5.5+dunes*3.8+detail*.75;t=.68;w=-.68;c=.43;
    }else if(kind==='ocean'){
      const shelf=smooth(138,226,d);
      h=12+rough*3+detail*1.4+shelf*31;t=.11;w=.10;c=-.77+shelf*.45;
    }else if(kind==='mountain'){
      const rx=(x-cx)*Math.cos(angle)+(z-cz)*Math.sin(angle);
      const rz=-(x-cx)*Math.sin(angle)+(z-cz)*Math.cos(angle);
      const roughRidge=n(x*.018,z*.018,799);
      const spur=(ox,oz,span,thickness,height,lean)=>{
        const u=rx-ox,v=rz-oz-u*lean;
        const along=Math.abs(u)/span,cross=Math.abs(v)/thickness;
        return height*Math.exp(-1.45*along**1.6-2.2*cross**1.45);
      };
      const spine=spur(0,0,172,99,277,.18),peak2=spur(78,-54,134,81,256,-.42),
            peak3=spur(-100,30,103,67,238,.42);
      h=80+Math.max(spine,peak2,peak3)+rough*8+roughRidge*6+detail*1.5;
      snowline=223+n(x*.004,z*.004,821)*14+rough*5;t=-.24;w=.03;c=.55;
    }else{
      const across=(x-cx)*Math.cos(angle)+(z-cz)*Math.sin(angle);
      const along=-(x-cx)*Math.sin(angle)+(z-cz)*Math.cos(angle);
      const line=across-32*Math.sin(along*.011+phase)-10*Math.sin(along*.024);
      const width=15+rough*4;
      const cut=1-smooth(width,width+22+rough*5,Math.abs(line));
      const bank=106+rough*5+detail*2;
      const floor=59+n(x*.004,z*.004,77)*3+detail*1.1;
      h=mix(bank,floor,cut);t=.58;w=-.55;c=.52;
    }
    const height=clamp(Math.round(mix(s.height,h,weight)),SHAPE_MIN_Y,Math.max(SHAPE_MAX_Y,390));
    const waterY=height<SEA_LEVEL?SEA_LEVEL:null;
    return {...s,wide:true,region:weight>=.52?kind:null,regionWeight:weight,height,waterY,
      temperature:mix(s.temperature,t,weight), humidity:mix(s.humidity,w,weight),
      continentalness:mix(s.continentalness,c,weight), snowline:Math.round(mix(s.snowline,snowline,weight)), river:s.river*(1-weight),
      channel:waterY!==null&&s.channel&&weight<.40,mushroomIsland:s.mushroomIsland&&weight<.36,
      treeFactor:kind==='mountain'?sparse*(1-smooth(130,170,height)):sparse*(1-smooth(.16,.68,weight))};
  };
  const [u,v]=neighbors[turn];
  return {shape,landmarks:()=>[[0,0],...neighbors,[u-v,v+u]].map(([x,z])=>{const {kind,cx,cz}=siteAt(x,z);return {kind,x:cx,z:cz};})};
}
