export const CAVERN_LAB='cavern-lab-v1';
// Two warped contour families make sinuous routes. A much broader field
// inflates parts of those routes into rooms, with separate floor and ceiling.
export function organicGallery(x,z,top,seed,noise){
  if(top<46)return null;
  const n=(u,v,s,k)=>noise(u,v,s,seed^k);
  const u=x+(n(x,z,106,11821)-.5)*79+(n(x,z,31,4815)-.5)*22;
  const v=z+(n(x,z,113,6391)-.5)*76+(n(x,z,34,1129)-.5)*20;
  const a=Math.abs(n(u,v,64,21489)-.50);
  const b=Math.abs(n(u,v,82,79681)-.52);
  const pocket=n(u,v,78,47362),width=.085+Math.max(0,pocket-.42)*.30;
  const room=Math.max(0,1-Math.min(a,b*1.17)/width);
  if(room<=0)return null;
  const mass=Math.max(0,n(u,v,46,39967)-.39)*2.15;
  const mid=31+15*(n(x,z,89,2381)-.5)+7*(n(u,v,28,7141)-.5);
  const lower=2.4+room*(4.5+mass*5)+n(x,z,9,9438)*2;
  const upper=2.8+room*(7.5+mass*17)+n(x,z,13,4441)*2.5;
  const low=Math.max(10,Math.floor(mid-lower));
  const high=Math.min(top-5,Math.ceil(mid+upper));
  return high-low>=3?[low,high]:null;
}

// V3 blends several cave forms across a smooth regional field. Keep the old
// function unchanged so previous versions continue to generate the same saves.
export const CAVERN_VARIETY='cavern-lab-v3';
export function variedGallery(x,z,top,seed,noise){
  if(top<46)return null;
  const n=(u,v,s,k)=>noise(u,v,s,seed^k);
  const region=n(x,z,173,28417);
  const erosion=n(x,z,42,7069);
  const u=x+(n(x,z,92,11821)-.5)*104+(n(x,z,27,4815)-.5)*24;
  const v=z+(n(x,z,109,6391)-.5)*99+(n(x,z,31,1129)-.5)*28;
  // A persistent, meandering tube; the second family fades in and out, so
  // corridors can branch or terminate instead of always forming a mesh.
  const a=Math.abs(n(u,v,67,21489)-(.48+(erosion-.5)*.12));
  const b=Math.abs(n(u,v,91,79681)-.52);
  const branches=Math.max(0,Math.min(1,(region-.26)/.39));
  const tunnel=1-a/(.068+.064*erosion+.022*region);
  const branch=1-b/(.058+.060*erosion)-.84*(1-branches);
  // Patchy pockets inflate into chambers independently of tube crossings.
  const roomNoise=n(u,v,54,47362),roomBroad=n(x,z,102,39967);
  const pocket=(.59*roomNoise+.41*roomBroad-(.66-.15*region))*3.5;
  const core=Math.max(tunnel,branch,pocket);
  if(core<=0)return null;
  const shape=Math.min(1.24,core);
  const swell=Math.max(0,Math.min(1.16,pocket*1.5));
  const mid=32+20*(n(x,z,86,2381)-.5)+8*(n(u,v,28,7141)-.5);
  const lower=2+shape*(2.8+3*erosion)+swell*(3.5+5*region);
  const upper=2+shape*(3.8+5.2*region)+swell*(8+12*erosion)+n(x,z,13,4441)*2;
  const low=Math.max(10,Math.floor(mid-lower));
  const high=Math.min(top-5,Math.ceil(mid+upper));
  return high-low>=3?[low,high]:null;
}
