// Placed block IDs preserve orientation and the location of each cabinet's
// horizontal origin. Legacy row IDs still load; each height is independent.
import {RIG_PARTS,RIG_WHEEL,RIG_SIDE_WHEEL,WHEEL_VARIANTS,wheelConfig,rigFacing,orientRigPart} from '../world/vehicle-layout.js?v=overworld1024';
const lateral=[[1,0],[0,1],[-1,0],[0,-1]];
const stationItems=['crafting_table','furnace'];
const data=new Map([['chest',{item:'chest',dir:0,col:0,row:0,isolated:false}]]);
const chestID=(dir,col,row,isolated=false)=>'chest_dir_'+dir+'_'+(isolated?'solo':col+'_'+row);
export const stationDirection=yaw=>((Math.round(yaw/(Math.PI/2))%4)+4)%4;
export const STATION_PARTS=[];
for(let dir=0;dir<4;dir++){
  for(const item of stationItems){
    const id=item+'_dir_'+dir;STATION_PARTS.push([id,item]);data.set(id,{item,dir});
  }
  for(let row=0;row<2;row++)for(let col=0;col<3;col++){
    const id=chestID(dir,col,row);STATION_PARTS.push([id,'chest']);data.set(id,{item:'chest',dir,col,row,isolated:false});
  }
  const id=chestID(dir,0,0,true);STATION_PARTS.push([id,'chest']);data.set(id,{item:'chest',dir,col:0,row:0,isolated:true});
}
for(const item of RIG_PARTS)for(let dir=1;dir<4;dir++){
  const id=orientRigPart(item,dir);STATION_PARTS.push([id,item]);data.set(id,{item,dir});
}
for(const id of WHEEL_VARIANTS){const item=wheelConfig(id).mount==='side'?RIG_SIDE_WHEEL:RIG_WHEEL;STATION_PARTS.push([id,item]);data.set(id,{item,dir:rigFacing(id)});}
export const stationInfo=id=>data.get(id);
export const stationItem=id=>data.get(id)?.item??id;
export const isChest=id=>stationItem(id)==='chest';
export const orientedStation=(item,yaw)=>stationItems.includes(item)?item+'_dir_'+stationDirection(yaw):item;
export const CABINET_TILES=['front','back','top'].flatMap(face=>Array.from({length:4},(_,i)=>'cabinet_row_'+face+'_'+i)).concat('chest_interior_dark','cabinet_row_front_5','cabinet_row_front_6');
// Reuse the single chest's cedar, lock and reinforced trim. Continue
// the wood over joined edges, removing only the inset rails at shared seams.
export function themeCabinetTile(name,g,base){
  const match=/^cabinet_row_(front|back|top)_([0-7])$/.exec(name);
  if(!match||!base)return false;
  const [,face,n]=match,mask=Number(n);
  g.imageSmoothingEnabled=false;
  g.drawImage(base,0,0,16,16);
  if(face==='top'){
    if(mask&1)g.drawImage(base,0,4,16,1,0,0,16,2);
    if(mask&2)g.drawImage(base,0,4,16,1,0,14,16,2);
  }else{
    if(mask&1)g.drawImage(base,4,0,1,16,0,0,4,16);
    if(mask&2)g.drawImage(base,4,0,1,16,12,0,4,16);
  }
  if(face==='front'&&(mask&3)!==3&&(mask&3)!==0){
    // Remove the single-chest lock. For a double, place one half on
    // each side of the shared seam. Triple endcaps stay plain.
    g.drawImage(base,4,4,1,6,5,4,6,6);
    if(mask===1)g.drawImage(base,8,4,3,6,0,4,3,6);
    if(mask===2)g.drawImage(base,5,4,3,6,13,4,3,6);
  }
  return true;
}
export function drawCabinetTile(name,g){
  const n=CABINET_TILES.indexOf(name);if(n<0)return false;
  const mask=n&3,top=n>=8,front=n<4;
  const rect=(color,x,y,w,h)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  const bands=['#533420','#965633','#b67643','#ac6a3c','#734328','#a66035','#cb8856','#b87745'];
  if(name==='chest_interior_dark'){
    rect('#241d1a',0,0,16,16);rect('#221b19',0,0,16,1);rect('#231c19',0,15,16,1);
    return true;
  }
  if(top){
    // U runs front to back; V runs along the connected row in reverse image order.
    for(let x=0;x<16;x++)rect(bands[x%bands.length],x,0,1,16);
    for(const x of [1,14]){rect('#252933',x,0,2,16);rect('#515966',x,0,1,16);}
    for(const [bit,y] of [[1,0],[2,14]])if(!(mask&bit)){rect('#252933',0,y,16,2);rect('#64606a',2,y+(y===0?1:0),12,1);}
    return true;
  }
  for(let y=0;y<16;y++)rect(bands[(y+2)%bands.length],0,y,16,1);
  rect('#3a2520',0,1,16,1);rect('#332321',0,4,16,1);rect('#d08b53',0,5,16,1);rect('#38261f',0,13,16,2);
  for(const [bit,x] of [[1,0],[2,14]])if(!(mask&bit)){rect('#242a35',x,0,2,16);rect('#65717b',x+(x===0?1:0),2,1,11);}
  if(front){rect('#4d3526',6,4,4,5);rect('#a5723f',6,4,4,3);rect('#f0d39a',7,4,2,1);}
  return true;
}
const key=p=>p.join(',');
const at=(p,dx,dy,dz)=>[p[0]+dx,p[1]+dy,p[2]+dz];
const neighbors=(p,dir)=>{
  const [dx,dz]=lateral[dir];return [at(p,-dx,0,-dz),at(p,dx,0,dz)];
};
function origin(p,id){
  const [dx,dz]=lateral[id.dir];return at(p,-dx*id.col,0,-dz*id.col);
}
function joins(p,id,q,other){
  return id?.item==='chest'&&other?.item==='chest'&&!id.isolated&&!other.isolated&&id.dir===other.dir
    &&key(origin(p,id))===key(origin(q,other));
}
export function chestJoinMask(x,y,z,id,read){
  const p=[x,y,z],state=data.get(id);
  if(!state||state.isolated)return 0;
  return neighbors(p,state.dir).reduce((mask,q,i)=>mask|(joins(p,state,q,data.get(read(...q)))?1<<i:0),0);
}
export function chestMembers(x,y,z,read){
  const p=[x,y,z],id=data.get(read(...p));if(id?.item!=='chest')return [];
  const found=[p],seen=new Set([key(p)]);
  for(let i=0;i<found.length;i++){
    const cell=found[i];
    for(const [n,q] of neighbors(cell,id.dir).entries()){
      const k=key(q);if(seen.has(k))continue;
      seen.add(k);
      if(joins(p,id,q,data.get(read(...q))))found.push(q);
    }
  }
  const [dx,dz]=lateral[id.dir];
  return found.sort((a,b)=>b[1]-a[1]||(a[0]-b[0])*dx+(a[2]-b[2])*dz);
}
export function chestArtMask(x,y,z,id,read){
  const mask=chestJoinMask(x,y,z,id,read);
  return (mask===1||mask===2)&&chestMembers(x,y,z,read).length>2?mask|4:mask;
}
export function chestJoinFace(id,p,q){
  const facing=data.get(id);if(facing?.item!=='chest'||facing.isolated||!p||!q)return false;
  return neighbors(p,facing.dir).some(n=>key(n)===key(q));
}
export function chestPlacement(x,y,z,yaw,isolated,read,against=null){
  const p=[x,y,z], facing=against?data.get(read(...against)):null;
  const [lx,lz]=lateral[facing?.dir??0];
  const aligned=against&&against[1]===y&&Math.abs((against[0]-x)*lx+(against[2]-z)*lz)===1&&Math.abs(against[0]-x)+Math.abs(against[2]-z)===1;
  const dir=!isolated&&aligned&&facing?.item==='chest'&&!facing.isolated?facing.dir:stationDirection(yaw);
  const solo=[[...p,chestID(dir,0,0,isolated)]];
  if(isolated)return solo;
  const [dx,dz]=lateral[dir],col=q=>q[0]*dx+q[2]*dz;
  const found=new Map([[key(p),p]]);
  for(const q of neighbors(p,dir)){
    const state=data.get(read(...q));
    if(state?.item!=='chest'||state.isolated||state.dir!==dir||found.has(key(q)))continue;
    const group=chestMembers(...q,read);
    const union=[...found.values(),...group];
    const cols=union.map(col);
    if(Math.max(...cols)-Math.min(...cols)>=3)continue;
    for(const cell of group)found.set(key(cell),cell);
  }
  const cells=[...found.values()],left=Math.min(...cells.map(col));
  return cells.map(q=>[...q,chestID(dir,col(q)-left,0)]).filter(row=>read(row[0],row[1],row[2])!==row[3]);
}
