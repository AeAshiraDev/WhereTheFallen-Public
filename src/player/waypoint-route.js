import {WORLD_CEILING} from '../world/world-height.js?v=overworld1024-flat200-mountainranges2-frontier1';
// A bounded, time-sliced search on real walkable voxel surfaces.
const DIRS=[[1,0],[-1,0],[0,1],[0,-1]];
const key=({x,y,z})=>x+'/'+y+'/'+z;
const cell=p=>({x:Math.floor(p.x),y:Math.floor(p.y+.01),z:Math.floor(p.z)});
const measure=(p,q)=>Math.abs(p.x-q.x)+Math.abs(p.z-q.z)+.5*Math.abs(p.y-q.y);
class Heap{
  data=[];
  push(n){const a=this.data;let i=a.length;a.push(n);while(i){const p=(i-1)>>1;if(a[p].f<=n.f)break;a[i]=a[p];i=p;}a[i]=n;}
  pop(){const a=this.data,n=a[0],last=a.pop();if(!a.length)return n;let i=0;while(i*2+1<a.length){let j=i*2+1;if(j+1<a.length&&a[j+1].f<a[j].f)j++;if(last.f<=a[j].f)break;a[i]=a[j];i=j;}a[i]=last;return n;}
}
export function makeRouteSearch({loaded,clear,support,top,canClimb=()=>false,maxY=WORLD_CEILING},from,mark,{maxNodes=20000,radius=96}={}){
  const start=cell(from),foot=(x,y,z)=>y>0&&y<maxY&&support(x,y-1,z)&&clear(x,y,z)&&clear(x,y+1,z);
  if(!loaded(start.x,start.z))return null;
  const step=[0,1,-1,-2].find(d=>foot(start.x,start.y+d,start.z));
  if(step===undefined)return null;
  start.y+=step;
  const targetLoaded=loaded(mark.x,mark.z);
  const base=Number.isInteger(mark.y)?mark.y:targetLoaded?top(mark.x,mark.z)+1:start.y;
  const goals=[];
  if(targetLoaded){
    // Pin coordinates can represent either an air cell or the solid block
    // clicked by the player. Prefer standing on that exact column.
    const exact=foot(mark.x,base,mark.z)?base:foot(mark.x,base+1,mark.z)?base+1:null;
    for(const dy of [0,1,-1,2,-2,3,-3])
      for(const [dx,dz] of [[0,0],...DIRS,[1,1],[1,-1],[-1,1],[-1,-1]]){
        const x=mark.x+dx,y=base+dy,z=mark.z+dz;
        if(!loaded(x,z)||!foot(x,y,z))continue;
        const cardinal=Math.abs(dx)+Math.abs(dz)===1;
        const rank=!dx&&!dz&&y===exact?0:cardinal&&(y===base||y===base+1)?1:2;
        goals.push({x,y,z,rank});
      }
  }
  if(targetLoaded&&!goals.length)return null;
  const targets=goals.length?goals:[{x:mark.x,y:base,z:mark.z}];
  const pending=new Heap(),scores=new Map(),goalRanks=new Map(goals.map(p=>[key(p),p.rank]));
  const preferred=goals.filter(p=>p.rank===0);
  const scoreTargets=preferred.length?preferred:targets;
  const h=p=>{let best=Infinity;for(const q of scoreTargets){
    const d=Math.abs(p.x-q.x)+Math.abs(p.z-q.z)+.25*Math.abs(p.y-q.y);
    if(d<best)best=d;
  }return best;};
  const root={...start,g:0,f:h(start),prev:null,k:key(start)};
  pending.push(root);scores.set(root.k,0);
  let frontier=null,count=0,fallback=null,fallbackRank=Infinity,fallbackLimit=Infinity;
  const route=(n,status)=>{const path=[];for(let p=n;p;p=p.prev)path.push({x:p.x,y:p.y,z:p.z});return {status,path:path.reverse()};};
  return function advance(limit=140,ms=1.4){
    const end=performance.now()+ms;
    for(let work=0;pending.data.length&&count<maxNodes&&work<limit;work++){
      if(work&&!(work%16)&&performance.now()>end)break;
      const n=pending.pop();if(scores.get(n.k)!==n.g)continue;
      count++;
      const rank=goalRanks.get(n.k);
      if(rank===0)return route(n,'ready');
      if(rank!=null&&rank<fallbackRank){
        fallback=n;fallbackRank=rank;fallbackLimit=Math.min(fallbackLimit,count+384);
      }
      if(fallback&&count>=fallbackLimit)return route(fallback,'ready');
      for(const [dx,dz] of DIRS){
        const x=n.x+dx,z=n.z+dz;
        if(!loaded(x,z)||Math.max(Math.abs(x-start.x),Math.abs(z-start.z))>radius){
          if(!targetLoaded&&n.g>1&&h(n)<root.f-4&&(!frontier||h(n)+n.g*.12<h(frontier)+frontier.g*.12))frontier=n;
          continue;
        }
        for(const d of [0,1,-1,2,3]){
          const y=n.y+d,lip=Math.max(y,n.y)+1;
          if(!foot(x,y,z)||d!==0&&(!clear(n.x,lip,n.z)||!clear(x,lip,z)))continue;
          if(d>1&&(!support(x,n.y+d-2,z)||!canClimb(n,{x,y,z})))continue;
          const g=n.g+1+Math.abs(d)*.25+(d>1?.9:0),node={x,y,z,g,prev:n};
          node.k=key(node);
          if(g>=(scores.get(node.k)??Infinity))continue;
          scores.set(node.k,g);node.f=g+h(node);pending.push(node);
        }
      }
    }
    if(!pending.data.length||count>=maxNodes)return fallback?route(fallback,'ready'):frontier?route(frontier,'partial'):{status:count>=maxNodes?'limit':'blocked',path:[]};
    return null;
  };
}

export function makeWaypointRoute(grid){
  let mark=null,path=[],index=0,status='',search=null,origin=null,next=0,version=0;
  const clearPath=()=>{path=[];index=0;search=null;version++;};
  return {
    get mark(){return mark;}, get path(){return path;},get index(){return index;},get status(){return status;},get version(){return version;},
    set(pin){mark=pin;clearPath();status=pin?'searching':'';next=0;},
    edit(x,y,z){
      if(!mark||status==='arrived')return;
      if((search||!path.length)&&origin&&Math.max(Math.abs(x-origin.x),Math.abs(z-origin.z))>96)return;
      if(search||!path.length||path.slice(index).some(p=>Math.abs(p.x-x)+Math.abs(p.z-z)<=1&&Math.abs(p.y-y)<=2)){
        clearPath();status='searching';next=performance.now()+160;
      }
    },
    update(p,time){
      if(!mark||status==='arrived')return;
      if(path.length){
        let nearest=index,best=Infinity;
        for(let i=index;i<Math.min(index+16,path.length);i++){
          const q=path[i],d=Math.hypot(p.x-q.x-.5,(p.y-q.y)*1.4,p.z-q.z-.5);
          if(d<best){best=d;nearest=i;}
        }
        if(nearest!==index){index=nearest;version++;}
        const last=path.at(-1);
        if(status==='ready'&&Math.hypot(p.x-last.x-.5,p.z-last.z-.5)<.58&&Math.abs(p.y-last.y)<.75){clearPath();status='arrived';return;}
        if(best>(p.grounded===false?5:2.65)||status==='partial'&&(grid.loaded(mark.x,mark.z)||index>=path.length-3&&time>=next)){
          clearPath();status='searching';next=0;
        }else return;
      }
      // Don't starve a time-sliced search when sprinting. Replan after its
      // result if necessary; unblock immediately on movement after a failure.
      if(origin&&!search&&measure(cell(p),origin)>2)next=0;
      if(!search&&time>=next&&p.grounded!==false){
        origin=cell(p);search=makeRouteSearch(grid,p,mark);next=time+2400;
        status=search?'searching':grid.loaded(mark.x,mark.z)?'blocked':'distant';
      }
      const result=search?.();
      if(result){
        search=null;status=result.status;path=result.path;index=0;version++;
        if(origin&&measure(cell(p),origin)>2&&!path.length)next=0;
      }
    }
  };
}
