export const ORE_SENSE_RADIUS=5;
const r2=ORE_SENSE_RADIUS**2;
const near=(p,x,y,z)=>(p[0]+.5-x)**2+(p[1]+.5-y)**2+(p[2]+.5-z)**2<=r2+1e-8;
export function createOreSense(isOre,lookup){
  let cells=[],sample='',last=-Infinity,version=0;
  let history=[];
  return {
    update(x,y,z,time,scope){
      const ax=Math.floor(x),ay=Math.floor(y),az=Math.floor(z),key=[ax,ay,az,scope].join(',');
      if(key!==sample||time<last||time-last>=.24){
        cells=[];
        for(let a=ax-5;a<=ax+5;a++)for(let b=ay-5;b<=ay+5;b++)for(let c=az-5;c<=az+5;c++){
          // Include cells that can enter the sphere before the anchor changes.
          const dx=Math.max(0,Math.abs(a-ax)-.5),dy=Math.max(0,Math.abs(b-ay)-.5),dz=Math.max(0,Math.abs(c-az)-.5);
          if(dx*dx+dy*dy+dz*dz>r2||!isOre(lookup(a,b,c)))continue;
          cells.push([a,b,c]);
        }
        sample=key;last=time;
      }
      const visible=cells.filter(p=>near(p,x,y,z));
      if(visible.length!==history.length||visible.some((p,i)=>p.some((v,j)=>history[i]?.[j]!==v))){
        history=visible;version++;
      }
      return history;
    },
    get version(){return version;}
  };
}
const EDGES=[[0,1],[1,3],[3,2],[2,0],[4,5],[5,7],[7,6],[6,4],[0,4],[1,5],[2,6],[3,7]];
export function oreWireVertices(points,ox,oz){
  const buf=new Float32Array(points.length*72);
  let i=0;
  for(const [x,y,z] of points)for(const edge of EDGES)for(const c of edge){
    buf[i++]=x-ox+(c&1?1.012:-.012);
    buf[i++]=y+(c&4?1.012:-.012);
    buf[i++]=z-oz+(c&2?1.012:-.012);
  }
  return buf;
}
