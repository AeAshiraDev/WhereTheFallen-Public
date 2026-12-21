// The normal points out of the gate's front; right is as seen on approach.
export const PORTAL_FRAME='portal_frame';
export const portalColors=[
  ['white','White','ขาว','#eee9dd'],['silver','Silver','เงิน','#a7acb7'],
  ['gray','Gray','เทา','#595e69'],['black','Black','ดำ','#282a34'],
  ['red','Red','แดง','#d53f42'],['orange','Orange','ส้ม','#ef873b'],
  ['yellow','Yellow','เหลือง','#ebcb48'],['lime','Lime','เขียวอ่อน','#a7d14c'],
  ['green','Green','เขียว','#469760'],['cyan','Cyan','ฟ้าอมเขียว','#36b8b2'],
  ['sky','Sky','ฟ้า','#65aef0'],['blue','Blue','น้ำเงิน','#4560cc'],
  ['violet','Violet','ม่วง','#8656c3'],['magenta','Magenta','บานเย็น','#bc4ba1'],
  ['pink','Pink','ชมพู','#ed91b5'],['brown','Brown','น้ำตาล','#936446']
];
const names=new Map(portalColors.map((c,i)=>['portal_rune_'+c[0],i]));
export const isPortalRune=id=>names.has(id);
export const portalNormals=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0]];
const GRID=16,coord=x=>Math.floor(x/GRID),bucket=(x,z)=>coord(x)+','+coord(z);
const idOf=(x,y,z,d)=>[x,y,z,d].join(',');
const offset=(p,u,v,n=0)=>[p.x+p.rx*u+p.nx*n,p.y+v,p.z+p.rz*u+p.nz*n];
export function validPortalRecord(row){
  return Array.isArray(row)&&row.length===7&&row.every(Number.isSafeInteger)&&
    Math.abs(row[0])<=999990&&row[1]>=1&&row[1]+row[5]+1<=1024&&Math.abs(row[2])<=999990&&
    row[3]>=0&&row[3]<4&&[3,5,7,9].includes(row[4])&&row[5]>=3&&row[5]<=9&&row[6]>=0&&row[6]<4096;
}
export function validPortalRows(rows){
  if(!Array.isArray(rows)||!rows.every(validPortalRecord))return false;
  return new Set(rows.map(r=>idOf(...r))).size===rows.length;
}
export function portalGeometry(row){
  const [x,y,z,d,width,height,code]=row,[nx,,nz]=portalNormals[d];
  const rx=nz,rz=-nx;
  return {x,y,z,d,width,height,code,nx,nz,rx,rz,id:idOf(x,y,z,d),cx:x+.5,cz:z+.5,row};
}
export function portalCells(p){
  const frame=[],opening=[],half=(p.width+1)/2;
  for(let v=0;v<=p.height+1;v++)for(let u=-half;u<=half;u++){
    (v===0||v===p.height+1||Math.abs(u)===half?frame:opening).push(offset(p,u,v));
  }
  return {frame,opening};
}
function marks(p,read,side){
  return [-1,0,1].map(u=>names.get(read(...offset(p,u*side,0,side))));
}
function markedSide(p,read){
  for(const side of [1,-1]){
    const c=marks(p,read,side);
    if(c.every(Number.isInteger))return {side,code:c[0]*256+c[1]*16+c[2]};
  }
  return null;
}
export const portalCode=(p,read)=>markedSide(p,read)?.code??null;
export function validateGate(p,read){
  const {frame,opening}=portalCells(p);
  return frame.every(cell=>read(...cell)===PORTAL_FRAME)&&opening.every(cell=>!read(...cell))&&portalCode(p,read)===p.code;
}
export function findPortal(x,y,z,face,read){
  if(!portalNormals[face])return null;
  for(const width of [3,5,7,9]){
    const p=portalGeometry([x,y,z,face,width,3,0]),half=(width+1)/2;
    if(read(...offset(p,-half,1))!==PORTAL_FRAME||read(...offset(p,half,1))!==PORTAL_FRAME)continue;
    if(Array.from({length:width+2},(_,i)=>i-half).some(u=>read(...offset(p,u,0))!==PORTAL_FRAME))continue;
    for(let h=3;h<=9;h++){
      const row=[x,y,z,face,width,h,0];if(!validPortalRecord(row))continue;
      const mark=markedSide(portalGeometry(row),read);if(!mark)return null;
      if(mark.side<0)row[3]=(face+2)%4;
      row[6]=mark.code;
      const q=portalGeometry(row);
      if(validateGate(q,read))return q;
    }
  }
  return null;
}
export function describePortalCode(code,thai=false){
  return [code>>8,(code>>4)&15,code&15].map(i=>portalColors[i][thai?2:1]).join(' → ');
}
export const portalSide=(p,x,z)=>(x-p.cx)*p.nx+(z-p.cz)*p.nz;
export const portalAcross=(p,x,z)=>(x-p.cx)*p.rx+(z-p.cz)*p.rz;
export function portalVector(a,b,v){
  const u=v[0]*a.rx+v[2]*a.rz,n=v[0]*a.nx+v[2]*a.nz;
  return [-u*b.rx-n*b.nx,v[1],-u*b.rz-n*b.nz];
}
export function portalPoint(a,b,pos){
  const q=portalVector(a,b,[pos[0]-a.cx,pos[1]-(a.y+1),pos[2]-a.cz]);
  return [q[0]+b.cx,q[1]+b.y+1,q[2]+b.cz];
}
export function crossing(a,b,from,to,radius,height,gap=.065){
  const d0=portalSide(a,from[0],from[2]),d1=portalSide(a,to[0],to[2]);
  if(Math.abs(d0-d1)<1e-7||d0*d1>0)return null;
  const side=Math.sign(d0)||-Math.sign(d1),t=d0/(d0-d1);
  const at=from.map((x,i)=>x+(to[i]-x)*t),x=portalAcross(a,at[0],at[2]);
  const h=at[1]-a.y-1;
  if(Math.abs(x)+radius>Math.min(a.width,b.width)/2||h<-.04||h+height>Math.min(a.height,b.height)+.001)return null;
  const exit=portalPoint(a,b,to);
  exit[0]+=b.nx*side*gap;exit[2]+=b.nz*side*gap;
  return {exit,at:portalPoint(a,b,at),side,t};
}

export function makePortalIndex(read){
  const records=new Map(),byArea=new Map(),watched=new Map(),pairs=new Map();
  function eachBucket(p,fn){
    const r=(p.width+1)/2+1;
    for(let x=coord(p.x-r);x<=coord(p.x+r);x++)for(let z=coord(p.z-r);z<=coord(p.z+r);z++)fn(x+','+z);
  }
  const addTo=(map,k,p)=>{let set=map.get(k);if(!set)map.set(k,set=new Set());set.add(p);};
  const removeFrom=(map,k,p)=>{const set=map.get(k);if(set?.delete(p)&&!set.size)map.delete(k);};
  function remove(p){
    records.delete(p.id);eachBucket(p,k=>removeFrom(byArea,k,p));
    for(const k of p.watch)removeFrom(watched,k,p);
    removeFrom(pairs,p.code,p);
  }
  function add(p){
    records.set(p.id,p);eachBucket(p,k=>addTo(byArea,k,p));
    const {frame,opening}=portalCells(p);
    p.watch=[...frame,...opening,...[1,-1].flatMap(s=>[-1,0,1].map(i=>offset(p,i,0,s)))].map(c=>c.join(','));
    for(const k of p.watch)addTo(watched,k,p);
    addTo(pairs,p.code,p);p.checked=false;return p;
  }
  function register(p){
    const old=records.get(p.id)??records.get(idOf(p.x,p.y,p.z,(p.d+2)%4));
    if(old?.row.every((v,i)=>v===p.row[i])||old&&old.code===p.code&&old.width===p.width&&old.height===p.height&&usable(old))return old;
    const occupied=[...(pairs.get(p.code)??[])].filter(q=>q!==old);
    if(occupied.length>=2){
      const broken=occupied.find(q=>!usable(q));
      if(!broken)return null;
      // Repair keeps a slot until the player explicitly activates a replacement.
      remove(broken);
    }
    if(old)remove(old);return add(p);
  }
  function usable(p){
    if(!p.checked){p.ok=validateGate(p,read);p.checked=true;}
    return p.ok;
  }
  function next(p){
    if(!usable(p))return null;
    const pair=pairs.get(p.code);if(pair?.size!==2||!pair.has(p))return null;
    for(const q of pair)if(q!==p&&usable(q))return q;
    return null;
  }
  return {
    register,next,usable,
    get size(){return records.size;},
    rows:()=>[...records.values()].map(p=>p.row),
    load(rows,orient=false){
      records.clear();byArea.clear();watched.clear();pairs.clear();
      // The first two registrations per code survive a legacy ring migration.
      if(validPortalRows(rows))for(const r of rows){
        let p=portalGeometry(r);
        const mark=orient?markedSide(p,read):null;
        if(mark?.side===-1&&mark.code===p.code){const row=[...r];row[3]=(p.d+2)%4;p=portalGeometry(row);}
        if((pairs.get(p.code)?.size??0)<2&&!records.has(p.id)&&!records.has(idOf(p.x,p.y,p.z,(p.d+2)%4)))add(p);
      }
    },
    edited(x,y,z){
      for(const p of watched.get([x,y,z].join(','))??[]){
        p.checked=false;
      }
    },
    nearby(x,z,r){
      const set=new Set();
      for(let i=coord(x-r);i<=coord(x+r);i++)for(let j=coord(z-r);j<=coord(z+r);j++)
        for(const p of byArea.get(i+','+j)??[])
          if(Math.abs(p.x-x)<=r+(p.width+1)/2&&Math.abs(p.z-z)<=r+(p.width+1)/2)set.add(p);
      return set;
    }
  };
}

