// Omit only complete, coincident contacts. The adjacent block keeps its face.
// Empty space, a partial overlap, and non-aligned glass still keep the edge.
export const GLASS_FULL=[0,0,0,1,1,1];
export function glassContactFace(a,delta,b){
  if(!b)return false;
  const axis=delta.findIndex(n=>n!==0),out=delta[axis]>0,edge=out?1:0;
  if(Math.abs(a[axis+3*Number(out)]-edge)>1e-6||Math.abs(b[axis+3*Number(!out)]-(1-edge))>1e-6)return false;
  return [0,1,2].every(i=>i===axis||(b[i]<=a[i]+1e-6&&b[i+3]>=a[i+3]-1e-6));
}
