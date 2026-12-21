// Original eight-sided tire; geometry is centered on the X axle.
export const RIG_TIRE_MESH='@rig_tire_octagon';
export function octagonTireMesh(uvTile){
  const data=[],n=8,xy=i=>{const a=(i+.5)*2*Math.PI/n;return [Math.cos(a)/Math.cos(Math.PI/n),Math.sin(a)/Math.cos(Math.PI/n)];};
  const rubber=uvTile('deep_rock'),metal=uvTile('rig_wheel_hub');
  const uv=(tile,u,v)=>[tile[0]+(tile[2]-tile[0])*u,tile[1]+(tile[3]-tile[1])*v];
  const point=(x,r,i)=>[x,...xy(i).map(n=>n*r)];
  const emit=(p,t,shade)=>data.push(...p,...t,shade);
  function band(a,ra,b,rb,tex,shade,front=false){
    for(let i=0;i<n;i++){
      const p=[point(a,ra,i),point(b,rb,i),point(b,rb,i+1),point(a,ra,i+1)];
      const t=front?p.map(q=>uv(tex,.5+q[2]*.46,.5+q[1]*.46)):[uv(tex,.05,.1),uv(tex,.95,.1),uv(tex,.95,.9),uv(tex,.05,.9)];
      const order=[0,2,1,0,3,2];
      for(const k of order)emit(p[k],t[k],shade*(.86+.14*Math.max(0,Math.cos((i+.5)*Math.PI/4))));
    }
  }
  band(-.39,1,.39,1,rubber,.52);
  band(-.50,.82,-.39,1,rubber,.78);
  band(.39,1,.50,.82,rubber,.78);
  band(-.51,.58,-.50,.82,rubber,.38,true);
  band(.50,.82,.51,.58,rubber,.38,true);
  for(const side of [-1,1]){
    const x=.53*side;
    for(let i=0;i<n;i++){
      const tri=[[x,0,0],point(x,.59,i),point(x,.59,i+1)];
      for(const k of side<0?[0,2,1]:[0,1,2]){
        const q=tri[k];emit(q,uv(metal,.5+q[2]*.80,.5+q[1]*.80),.94);
      }
    }
  }
  return data;
}
