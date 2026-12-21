// Labels describe game data links relative to the room host, not voice links.
export function routeCode(raw){
 if(raw==='TURN relay')return 'turn';
 if(raw==='Direct LAN / Virtual LAN (host pair)')return 'lan';
 if(raw==='Direct P2P (reflexive pair)')return 'p2p';
 return null;
}
export const routeName=code=>({lan:'LAN',p2p:'P2P',turn:'TURN'})[code]??'?';
export function readRoomRoutes(rows,host,capacity){
 if(!Array.isArray(rows)||rows.length>Math.min(11,capacity-1))return null;
 const out=new Map();
 for(const row of rows){
   if(!Array.isArray(row)||row.length!==2) return null;
   const [id,route]=row;
   if(typeof id!=='string'||!(/^[a-f0-9]{12}$/).test(id)||id===host||out.has(id)||!['lan','p2p','turn',null].includes(route))return null;
   out.set(id,route);
 }
 return out;
}
export function summarizeRoomRoutes(routes,{host=false,complete=true}={}){
 const values=[...routes.values()];
 if(!values.length)return host?'Waiting for friends':'Checking room route…';
 const counts={lan:0,p2p:0,turn:0,unknown:0};
 for(const v of values)if(v==='lan'||v==='p2p'||v==='turn')counts[v]++;else counts.unknown++;
 if(!complete) {
   return routeName(values.find(Boolean));
 }
 return Object.entries(counts).filter(([,n])=>n).map(([code,n])=>routeName(code)+' '+n).join(' / ');
}

