// Don't remove the entire distant landscape on a single camera sample at a
// hillside, ravine, or cave mouth. Underwater fog still switches immediately.
export function createVistaVisibility(){
  let identity,shown=null,below=0;
  return {update(world,enabled,underwater,depth,dt){
    if(world!==identity){identity=world;shown=null;below=0;}
    if(!enabled||underwater){shown=null;below=0;return false;}
    if(shown===null)shown=depth<=5;
    if(shown){
      if(depth>10){
        below+=Math.min(.05,Math.max(0,dt));
        if(below>=.18){shown=false;below=0;}
      }else below=0;
    }else if(depth<=4)shown=true;
    return shown;
  }};
}
