const N=12,STEP=1/60;
export function makeVisualRope(){
 const nodes=new Float64Array((N+1)*3),past=nodes.slice(),draw=new Float32Array(nodes.length);
 let id=null,rest=0,carry=0;
 function pin(a,b){nodes[0]=a[0];nodes[1]=a[1];nodes[2]=a[2];nodes[N*3]=b[0];nodes[N*3+1]=b[1];nodes[N*3+2]=b[2];}
 function advance(token,a,b,len,dt,solid,ox=0,oz=0){
  const distance=Math.hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]);
  const target=Math.max(distance,Math.min(distance+.72,len+.27))/N;
  if(id!==token){
   id=token;rest=target;carry=0;
   for(let i=0;i<=N;i++)for(let k=0;k<3;k++)nodes[i*3+k]=a[k]+(b[k]-a[k])*i/N;
   past.set(nodes);
  }
  const blocked=(x,y,z)=>solid(Math.floor(x),Math.floor(y),Math.floor(z));
  const contact=(i,x,y,z)=>{
   if(!blocked(nodes[i],nodes[i+1],nodes[i+2]))return;
   nodes[i]=x;nodes[i+1]=y;nodes[i+2]=z;
   for(let k=0;k<3;k++)past[i+k]=nodes[i+k];
  };
  carry=Math.min(3*STEP,carry+Math.max(0,dt));
  while(carry>=STEP){
   carry-=STEP;rest+=(target-rest)*.27;pin(a,b);
   for(let i=3;i<N*3;i+=3){
    const x=nodes[i],y=nodes[i+1],z=nodes[i+2];
    nodes[i]+=(x-past[i])*.84;nodes[i+1]+=(y-past[i+1])*.84-8*STEP*STEP;nodes[i+2]+=(z-past[i+2])*.84;
    past[i]=x;past[i+1]=y;past[i+2]=z;contact(i,x,y,z);
   }
   for(let iter=0;iter<5;iter++)for(let i=0;i<N*3;i+=3){
    const j=i+3,x=nodes[i],y=nodes[i+1],z=nodes[i+2],u=nodes[j],v=nodes[j+1],w=nodes[j+2];
    const dx=u-x,dy=v-y,dz=w-z,n=Math.hypot(dx,dy,dz);
    if(n<=rest||!n)continue;
    const f=(n-rest)/n*(i===0||j===N*3?1:.5);
    if(i){nodes[i]+=dx*f;nodes[i+1]+=dy*f;nodes[i+2]+=dz*f;contact(i,x,y,z);}
    if(j!==N*3){nodes[j]-=dx*f;nodes[j+1]-=dy*f;nodes[j+2]-=dz*f;contact(j,u,v,w);}
   }
  }
  pin(a,b);
  for(let i=0;i<=N*3;i+=3){draw[i]=nodes[i]-ox;draw[i+1]=nodes[i+1];draw[i+2]=nodes[i+2]-oz;}
  return draw;
 }
 return {advance,clear(){id=null;carry=0;}};
}

