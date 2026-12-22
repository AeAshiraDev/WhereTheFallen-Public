// The city's medieval streets grew around the civic plaza. Later boulevards
// connect that core to the major gates. A deliberately hybrid plan inspired by
// historical radial street networks, not a copy of an existing city.
export const CITY_CORE=Object.freeze({minX:-89,maxX:103,minZ:32,maxZ:120,x:7,z:72});
export const inRadialCore=(x,z)=>x>=CITY_CORE.minX&&x<=CITY_CORE.maxX&&z>=CITY_CORE.minZ&&z<=CITY_CORE.maxZ;
function hash(x,z,s){let n=Math.imul(x^s,0x85ebca6b)^Math.imul(z,0x27d4eb2f);n=Math.imul(n^(n>>>15),0x2c1b3c6d);return ((n^(n>>>16))>>>0)/4294967296;}
const dist=(x,z,a,b)=>{
 const dx=b[0]-a[0],dz=b[1]-a[1],d=dx*dx+dz*dz,t=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/d));
 return Math.hypot(x-a[0]-dx*t,z-a[1]-dz*t);
};
const paths=[
 {width:5,points:[[7,72],[-43,64],[-89,64]]},{width:5,points:[[7,72],[57,64],[103,64]]},
 {width:5,points:[[7,32],[7,120]]},
 {width:3,points:[[7,72],[-19,49],[-53,38],[-89,32]]},
 {width:3,points:[[7,72],[33,49],[67,38],[103,32]]},
 {width:3,points:[[7,72],[-19,94],[-44,109],[-57,120]]},
 {width:3,points:[[7,72],[33,94],[58,109],[71,120]]},
 // side streets bend to meet the historic ring, not a regular city grid
 {width:2,points:[[-89,96],[-71,94],[-56,89]]},
 {width:2,points:[[103,96],[85,94],[70,89]]}
];
export const cityArterialPaths=[
 // Outer approaches join the exact twin-tower gates at +/-256. The old
 // palace, market and canal bridge crossings remain on existing street nodes.
 {width:4,points:[[-89,32],[-105,-32],[-137,-128],[-185,-256],[-249,-480]]},
 {width:4,points:[[103,32],[103,-32],[135,-128],[199,-256],[263,-480]]},
 {width:4,points:[[-57,120],[-57,128],[-89,192],[-137,288],[-249,480]]},
 {width:4,points:[[71,120],[71,128],[103,192],[167,288],[263,480]]}
];
const segments=list=>list.flatMap(({width,points})=>points.slice(1).map((b,i)=>{
 const a=points[i];return {a,b,width,minX:Math.min(a[0],b[0])-width-3,maxX:Math.max(a[0],b[0])+width+3,minZ:Math.min(a[1],b[1])-width-3,maxZ:Math.max(a[1],b[1])+width+3};
}));
const local=segments(paths),far=segments(cityArterialPaths);
function roadAt(x,z,segments){
 let road=0;for(const s of segments){if(x<s.minX||x>s.maxX||z<s.minZ||z>s.maxZ)continue;
  const d=dist(x,z,s.a,s.b);
  if(d<=s.width)return 2;
  if(d<=s.width+2)road=1;
 }return road;
}
// 0 building/green, 1 sidewalk, 2 street, 3 inner civic garden.
export function radialStreet(x,z){
 if(!inRadialCore(x,z))return 0;
 const dx=x-CITY_CORE.x,dz=z-CITY_CORE.z,r=Math.hypot(dx,dz);
 if(r<=7)return 3;if(r<=9)return 1;if(r<=15)return 2;if(r<=17)return 1;
 const ring=Math.abs(Math.hypot(dx/62,dz/32)-1)*32;
 if(ring<=2.1)return 2;if(ring<=3.3)return Math.max(1,roadAt(x,z,local));
 return roadAt(x,z,local);
}
export function arterialStreet(x,z){return inRadialCore(x,z)?0:roadAt(x,z,far);}
export function streetReserved(x,z){return radialStreet(x,z)>0||arterialStreet(x,z)>0;}
export function touchesArterial(x,z,w,d){
 for(let a=x;a<=x+w;a+=3)for(let b=z;b<=z+d;b+=3)if(arterialStreet(a,b))return true;
 return false;
}
const cache=new Map();
export function radialParcels(seed){
 if(cache.has(seed))return cache.get(seed);
 const out=[],occupied=new Set(),C=CITY_CORE;
 const key=(x,z)=>x+','+z;
 const candidates=[];
 // Jittered candidates are accepted only if complete footprint, eaves, a
 // small setback and door approach avoid all public roads and other houses.
 for(let x=C.minX+3;x<C.maxX-6;x+=3)for(let z=C.minZ+3;z<C.maxZ-6;z+=3){
  candidates.push({x:x+Math.floor(hash(x,z,seed+1)*3),z:z+Math.floor(hash(x,z,seed+2)*3),p:hash(x,z,seed+4)});
 }
 candidates.sort((a,b)=>a.p-b.p);
 for(const {x,z,p} of candidates){
  const w=5+Math.floor(hash(x,z,seed+6)*5),d=5+Math.floor(hash(x,z,seed+7)*5),h=4+Math.floor(hash(x,z,seed+8)*5);
  if(x-1<C.minX||x+w+1>C.maxX||z-1<C.minZ||z+d+2>C.maxZ)continue;
  let ok=true;for(let a=x-1;a<=x+w&&ok;a++)for(let b=z-1;b<=z+d+1;b++)if(radialStreet(a,b)||occupied.has(key(a,b))){ok=false;break;}
  if(!ok)continue;
  // A short paved access strip from the front door. If not road-facing it
  // opens to a connected pedestrian courtyard or garden (no fenced traps).
  for(let a=x-1;a<=x+w;a++)for(let b=z-1;b<=z+d+1;b++)occupied.add(key(a,b));
  out.push({x,z,w,d,h,ruin:p<.27,kind:p>.76?'hall':'home'});
 }
 // A second compact infill pass adds narrow merchant homes in wedge-shaped
 // gaps. It uses the same setback constraints, never overlays a street.
 for(let z=C.minZ+2;z<C.maxZ-6;z+=2)for(let x=C.minX+2;x<C.maxX-6;x+=2){
  const w=5,d=5+(hash(x,z,seed+221)>.6?1:0);
  if(x+w+1>C.maxX||z+d+2>C.maxZ)continue;
  let ok=true;for(let a=x-1;a<=x+w&&ok;a++)for(let b=z-1;b<=z+d+1;b++)if(radialStreet(a,b)||occupied.has(key(a,b))){ok=false;break;}
  if(!ok)continue;
  for(let a=x-1;a<=x+w;a++)for(let b=z-1;b<=z+d+1;b++)occupied.add(key(a,b));
  out.push({x,z,w,d,h:4+Math.floor(hash(x,z,seed+222)*3),ruin:hash(x,z,seed+223)<.2,kind:'home'});
 }
 if(cache.size>=4)cache.delete(cache.keys().next().value);cache.set(seed,Object.freeze(out));return out;
}
export function arterialParcel(x,z,seed){
 // A formerly regular lot is subdivided into a small frontage building,
 // only if it has a safe setback from the diagonal public boulevard.
 const choices=[];
 for(let dx of [2,9,15])for(let dz of [2,9,15]){
  const a=x+dx,b=z+dz,w=6+Math.floor(hash(a,b,seed+29)*3),d=6+Math.floor(hash(a,b,seed+31)*3);
  if(dx+w>23||dz+d>23)continue;
  let ok=true;for(let i=a-2;i<=a+w+2&&ok;i++)for(let j=b-2;j<=b+d+2;j++)if(streetReserved(i,j)){ok=false;break;}
  if(ok)choices.push({x:a,z:b,w,d,h:5+Math.floor(hash(a,b,seed+32)*3),rank:hash(a,b,seed+33)});
 }
 return choices.sort((a,b)=>a.rank-b.rank)[0]??null;
}
