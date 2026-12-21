// The vault addition is seed-stable. Open doors and recovered caches are ordinary world edits.
export const WARD='archive_ward', SEAL='archive_seal', CACHE='archive_cache', MOSAIC='echo_mosaic';
export const VAULT_BLOCKS=Object.freeze({[WARD]:'Threefold Ward',[SEAL]:'Threefold Seal',[CACHE]:'Survey Reliquary'});
export const VAULT_TITLE='Where Shadows Stop';
export const VAULT_HINT='The three ribbed pillars in this hall surround a ward. Let the roaming dark cross the ward, then use it with an Echo Lantern.';
export const VAULT_AFTERGLOW=9;
export function vaultPlan(site){
  if(site?.kind!=='vault')return null;
  const {x,y,z,dx,dz}=site;
  const at=(u,h,v)=>[x+u*dx-v*dz,y+h,z+u*dz+v*dx];
  return {site,at,archive:at(0,0,0),ward:at(5,0,1),seal:at(6,-1,2),cache:at(9,-2,2)};
}
export function stampArchiveVault(site,put){
  if(!vaultPlan(site))return;
  // Clear a small approach between the archive and the three pillars; routes out stay intact.
  for(let u=3;u<=7;u++)for(let v=0;v<=3;v++){
    put(u,-1,v,'slate');
    for(let h=0;h<=2;h++)put(u,h,v,null);
  }
  for(const [u,v] of [[4,-1],[7,0],[5,4]]){
    put(u,-1,v,'basalt');put(u,0,v,'basalt');put(u,1,v,'calcite');put(u,2,v,'slate');
  }
  put(5,0,1,WARD);
  put(6,-2,2,'slate');put(6,-1,2,SEAL);
  put(7,-3,2,'slate');put(7,-2,2,null);put(7,-1,2,null);
  for(let u=8;u<=10;u++)for(let v=1;v<=3;v++){
    put(u,-3,v,Math.abs(v-2)===1?'slate':'calcite');
    put(u,-2,v,null);put(u,-1,v,null);put(u,0,v,'basalt');
    put(u,-2,0,'basalt');put(u,-1,0,'basalt');put(u,-2,4,'basalt');put(u,-1,4,'basalt');
  }
  for(let v=1;v<=3;v++)for(const h of [-2,-1])put(11,h,v,'basalt');
  put(7,-2,1,'basalt');put(7,-2,3,'basalt');put(8,-3,3,'witchglass_ice');
  put(9,-2,2,CACHE);put(10,-2,2,'witchglass_rose');
}
export function vaultAt(siteAt,cell,profile,x,y,z,type){
  if(type!==WARD&&type!==CACHE)return null;
  const p=vaultPlan(siteAt(Math.floor(x/cell),Math.floor(z/cell),profile));
  if(!p)return null;
  const [a,b,c]=type===WARD?p.ward:p.cache;
  return a===x&&b===y&&c===z?p:null;
}
export function vaultStage(p,read){
  if(read(...p.cache)!==CACHE)return 2;
  return read(...p.seal)===SEAL?0:1;
}
export function useArchiveVault(p,type,{read,decoded,lamp,charged,edit,award}){
  if(!p)return null;
  const stage=vaultStage(p,read);
  if(type===WARD){
    if(stage===2)return 'recovered';
    if(stage===1)return 'open';
    if(!decoded)return 'unread';
    if(!lamp)return 'lamp';
    if(!charged())return 'waiting';
    return edit(...p.seal,null)?'opened':'waiting';
  }
  if(stage===2)return 'recovered';
  if(!decoded||stage===0)return 'closed';
  if(!award())return 'full';
  edit(...p.cache,'slate');
  return 'reward';
}
// Color is painted into the base tile; only the reward uses an emissive mask.
export function drawVaultTile(id,g,glow=false){
  if(id!==MOSAIC&&!Object.hasOwn(VAULT_BLOCKS,id))return false;
  const px=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
  if(!glow){
    px(0,0,16,16,'#161723');px(1,1,14,14,'#514556');px(2,2,12,12,'#27232f');
    for(let i=0;i<58;i++)px(2+i*17%12,2+(i*7+Math.floor(i/12)*3)%12,1,1,i%3?'#372e3d':'#302737');
    for(const x of [2,13])for(const y of [2,13])px(x,y,1,1,'#b08b74');
  }
  if(id===MOSAIC){
    for(let y=2;y<14;y++){
      const n=5-Math.min(5,Math.abs(y-7)),l=7-n,r=8+n;
      px(l,y,1,1,glow?'#b35f9f':'#ff9dd2');px(r,y,1,1,glow?'#bd8b60':'#ffd9ad');
    }
    px(7,6,2,4,glow?'#c8839a':'#fff1ce');px(6,7,4,2,glow?'#c8839a':'#fff1ce');
  }else if(id===WARD){
    for(const x of [4,7,10]){px(x,5,2,7,'#725b78');px(x,4,2,1,'#ae8c95');px(x,11,2,1,'#af8273');}
    px(3,12,10,1,'#8a6e6c');
  }else if(id===CACHE){
    px(2,5,12,1,'#b38e71');px(3,7,10,5,'#624258');px(5,8,6,3,'#36253c');px(7,7,2,5,'#cf8f89');
  }else{
    for(let y=3;y<13;y++)px(y%4<2?7:8,y,1,1,'#937287');
  }
  return true;
}
