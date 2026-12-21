// Shared top vertices are read from the four cells meeting at a corner.
// Taller vertical columns are not averaged into the surface beneath them.
export function lavaCornerHeight(x,y,z,surface){
  let sum=0,n=0;
  for(let a=-1;a<=0;a++)for(let b=-1;b<=0;b++){
    const height=surface(x+a,y,z+b);
    if(height>0&&height<.999){sum+=height;n++;}
  }
  return n?sum/n:null;
}
