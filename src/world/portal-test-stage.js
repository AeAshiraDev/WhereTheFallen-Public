import {portalGeometry,portalCells,portalColors,validPortalRows,PORTAL_FRAME} from './portals.js?v=pair1';
const colors=[[0,0,3],[3,0,3],[9,6,8],[12,14,7]].map(([a,b,c])=>a*256+b*16+c);
const offsets=[[240,-96,1],[-320,160,2],[416,256,3],[-496,-224,0]];
const plates=['sandstone','slate','limestone','cobble'];
export function choosePortalTestCodes(used,count){
  const taken=new Set(used),result=[];
  for(const code of colors)if(!taken.has(code)&&result.length<count){taken.add(code);result.push(code);}
  for(let code=0;code<4096&&result.length<count;code++)if(!taken.has(code))result.push(code);
  return result.length===count?result:null;
}
export function portalTestSites(x,z,count,random=null){
  let destinations=offsets.slice(0,count);
  if(random&&count===1){
    const angle=random()*Math.PI*2,distance=1025+random()*3070;
    destinations=[[Math.round(distance*Math.cos(angle)),Math.round(distance*Math.sin(angle)),Math.floor(random()*4)]];
  }
  return [{x,z,xr:count===1?4:13,z0:-4,z1:count===1?9:16},...destinations.map(([dx,dz,d])=>(
    {x:x+dx,z:z+dz,d,xr:5,z0:-5,z1:5}
  ))];
}
export function portalTestPlan(sites,codes){
  if(!sites||sites.length!==codes.length+1||![1,4].includes(codes.length)||sites.some(s=>!Number.isInteger(s.y)))return null;
  const [start,...ends]=sites,changes=new Map(),required=new Map(),gates=[];
  const put=(points,x,y,z)=>points.set([x,y,z].join(','),[x,y,z]);
  const set=(x,y,z,id)=>{put(required,x,y,z);changes.set([x,y,z].join(','),[x,y,z,id]);};
  const floor=(s,i)=>{
    for(let z=s.z+s.z0;z<=s.z+s.z1;z++)for(let x=s.x-s.xr;x<=s.x+s.xr;x++){
      const rim=x===s.x-s.xr||x===s.x+s.xr||z===s.z+s.z0||z===s.z+s.z1;
      set(x,s.y,z,rim?'slate':i<0?'cobble':plates[i]);
      for(let dy=1;dy<=2;dy++)put(required,x,s.y+dy,z);
    }
  };
  floor(start,-1);ends.forEach(floor);
  const gate=(x,y,z,d,width,height,code)=>{
    const g=portalGeometry([x,y,z,d,width,height,code]);
    for(const p of portalCells(g).frame)set(...p,PORTAL_FRAME);
    for(const p of portalCells(g).opening)put(required,...p);
    for(const [i,c] of [[-1,code>>8],[0,(code>>4)&15],[1,code&15]]){
      set(x+g.nx+g.rx*i,y,z+g.nz+g.rz*i,'portal_rune_'+portalColors[c][0]);
    }
    gates.push(g.row);
  };
  for(const [i,code] of codes.entries()){
    const end=ends[i],sx=start.x+(codes.length===1?0:-9+i*6);
    gate(sx,start.y,start.z,0,3,4,code);
    gate(end.x,end.y,end.z,end.d,3,4,code);
  }
  if(!validPortalRows(gates))return null;
  const feet=[start.x+.5,start.y+1.003,start.z+(codes.length===1?5.5:14.5)];
  return {gates,feet,changes:[...changes.values()],required:[...required.values()]};
}
export function canPlacePortalTest(plan,read){
  return !!plan&&plan.required.every(p=>!read(...p));
}

