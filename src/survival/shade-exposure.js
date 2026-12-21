// Gameplay samples the same spatial shade and trail used by the renderer.
export function createShadeExposure(){
  const graceSeconds=5;
  let inside=false,latched=false,exposed=false,elapsed=0,edge=0,charge=0,carry=0;
  return {
    step(dt,shade,sneaking){
      if(!Number.isFinite(dt)||dt<=0)return 0;
      inside=shade>=(inside?.52:.66);
      carry=Math.max(0,carry-dt);
      if(carry<1e-9)carry=0;
      if(!inside){
        if(latched)carry=3;
        latched=false;charge=0;elapsed=0;
      }else if(!latched){
        charge=sneaking?charge+dt:0;
        if(carry>0||charge+1e-9>=3){latched=true;carry=0;elapsed=0;}
      }
      const protectedNow=latched||carry>0;
      exposed=inside&&!protectedNow;
      edge=exposed?1:Math.max(0,edge-dt*3);
      if(!exposed||sneaking)return 0;
      const count=t=>Math.max(0,1+Math.floor(t-graceSeconds+1e-9));
      const before=count(elapsed);elapsed+=dt;
      return count(elapsed)-before;
    },
    reset(){inside=latched=exposed=false;elapsed=edge=charge=carry=0;},
    get hidden(){return latched||carry>0;},
    get carry(){return carry;},
    get exposed(){return exposed;},
    get edge(){return edge;},
    get grace(){return exposed?Math.max(0,graceSeconds-elapsed-1e-9):0;},
  };
}
