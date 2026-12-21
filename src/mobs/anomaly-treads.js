// Stairback treads are axis-aligned in the world: the encounter snaps to the grid and never turns.
export const stairYaw=yaw=>((Math.round(yaw/(Math.PI/2))%4)+4)%4*Math.PI/2;
export function stairWorldBounds(m,local){
 const w=((Math.round(m.yaw/(Math.PI/2))%4)+4)%4,c=[1,0,-1,0][w],s=[0,1,0,-1][w];
 const [x,y,z,X,Y,Z]=local;
 const a=x*c-z*s,b=X*c-Z*s,d=x*s+z*c,e=X*s+Z*c;
 return [m.x+Math.min(a,b),m.y+y,m.z+Math.min(d,e),m.x+Math.max(a,b),m.y+Y,m.z+Math.max(d,e)];
}
export function stairFeetHit(p,box,r=0.14,tolerance=.075){
 return p.x+r>box[0]&&p.x-r<box[3]&&p.z+r>box[2]&&p.z-r<box[5]&&Math.abs(p.y-box[4])<tolerance;
}
export function stairCollides(p,box,r,height){
 const eps=.002;
 return p.x+r>box[0]+eps&&p.x-r<box[3]-eps&&p.z+r>box[2]+eps&&p.z-r<box[5]-eps&&p.y+height>box[1]+eps&&p.y<box[4]-eps;
}
