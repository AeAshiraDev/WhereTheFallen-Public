import {collectHull,hullBounds,inHullEnvelope,vehicleCore} from '../world/vehicle-layout.js?v=overworld1024';
const key=(x,y,z)=>[x,y,z].join(',');
const hostCan=(actor,host)=>actor&&actor===host;

// The host owns this registry. Names only look up a connected member. The host maps the connection
// to the browser's verified, world-scoped public key.
export function createCoreAccess({host,read,cores,saved=[],pointOnly=false,onChange=()=>{}}){
  const claims=new Map(), identities=new Map();let revision=0;
  const credential=s=>typeof s==='string'&&/^04[a-f0-9]{128}$/.test(s);
  const identity=id=>id===host.id?'host':identities.get(id)??id;
  const savedClaims=new Map(Array.isArray(saved)?saved.filter(r=>Array.isArray(r)&&r.length===5&&credential(r[3])).map(r=>[key(r[0],r[1],r[2]),r]):[]);
  const persist=()=>onChange([...claims.values()].filter(c=>credential(c.owner)).map(c=>[...c.origin,c.owner,c.name]));
  function makeClaim(origin,owner,name){
    const claim={origin,owner,name,editors:new Map(),rev:-1,hull:null,bounds:null};
    claims.set(key(...origin),claim);return claim;
  }
  for(const [x,y,z,id] of cores)if(vehicleCore(id)){
    const record=savedClaims.get(key(x,y,z));
    makeClaim([x,y,z],record?.[3]??'host',typeof record?.[4]==='string'?record[4].slice(0,32):host.name);
  }
  function shape(c){
    if(c.rev===revision)return c;
    c.rev=revision;
    const {hull}=collectHull(c.origin,read,64);
    c.hull=hull.length?hull:[c.origin];c.bounds=hullBounds(c.hull);
    return c;
  }
  function hits(c,x,y,z){
    if(pointOnly)return c.origin[0]===x&&c.origin[1]===y&&c.origin[2]===z;
    const [a,b,d,e,f,g]=shape(c).bounds;
    return x>=a&&x<e&&y>=b&&y<f&&z>=d&&z<g&&inHullEnvelope(c.hull,x,y,z);
  }
  return {
    bind(id,token){
      if(id===host.id||identities.has(id)||!credential(token))return false;
      identities.set(id,token);
      let migrated=false;
      for(const c of claims.values()){
        if(c.owner===id){c.owner=token;migrated=true;}
        if(c.editors.has(id)){c.editors.set(token,c.editors.get(id));c.editors.delete(id);}
      }
      if(migrated)persist();return true;
    },
    release(id){identities.delete(id);},
    get(x,y,z){return claims.get(key(x,y,z));},
    owned(id){const owner=identity(id);return [...claims.values()].filter(c=>c.owner===owner).map(c=>c.origin.slice());},
    mayDrive(id,origin){const c=claims.get(key(...origin)),self=identity(id);return id===host.id||Boolean(c&&(c.owner===self||c.editors.has(self)));},
    move(origin,target){const c=claims.get(key(...origin));if(c){claims.delete(key(...origin));c.origin=target.slice();claims.set(key(...target),c);revision++;persist();}},
    claimed(x,y,z){return [...claims.values()].some(c=>hits(c,x,y,z));},
    can(actor,x,y,z,next=undefined){
      if(hostCan(actor,host.id))return true;
      actor=identity(actor);
      const own=claims.get(key(x,y,z));
      // Removing one's own Core releases its territory, even at an overlapping boundary.
      if(own&&next===null)return own.owner===actor;
      if(own&&next!==undefined&&next!==read(x,y,z))return false;
      for(const c of claims.values())if(c.owner!==actor&&!c.editors.has(actor)&&hits(c,x,y,z))return false;
      return true;
    },
    change(actor,who,x,y,z,before,after,geometryChanged){
      const k=key(x,y,z);
      let created=false;
      if(vehicleCore(before)&&!vehicleCore(after)){if(claims.delete(k))persist();}
      if(vehicleCore(after)&&!claims.has(k)){makeClaim([x,y,z],identity(actor),who);persist();created=true;}
      if(geometryChanged)revision++;
      return created;
    },
    manage(actor,origin,verb,name,players){
      const c=claims.get(key(...origin));
      if(!c)return 'That block is not a claimed Core.';
      const admin=hostCan(actor,host.id),self=identity(actor);
      if(verb==='list'){
        if(c.owner!==self&&!admin&&!c.editors.has(self))return 'Protected Core owned by '+c.name+'.';
        return 'Core owner: '+c.name+(c.owner===self?' (you)':'')+' | Editors: '+([...c.editors.values()].join(', ')||'none');
      }
      if(c.owner!==self&&!admin)return 'Only the Core owner or host can change access.';
      const lower=name.toLocaleLowerCase();
      if(verb==='remove'){
        let removed=0;
        for(const [id,n] of c.editors)if(n.toLocaleLowerCase()===lower){c.editors.delete(id);removed++;}
        return removed?'Access removed for '+name+'.':name+" is not on this Core's editor list.";
      }
      const found=players.filter(p=>p.name.toLocaleLowerCase()===lower);
      if(!found.length)return 'That player must be connected to this room.';
      if(found.length!==1)return 'More than one player has that name. Ask them to use distinct names.';
      const p=found[0],id=identity(p.id);if(id===c.owner)return p.name+' already owns this Core.';
      c.editors.set(id,p.name);return 'Core access granted to '+p.name+'.';
    }
  };
}
