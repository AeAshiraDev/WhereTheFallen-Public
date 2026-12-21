// Small connected branches on the same 16x16 grid as block textures.
export const CRACK_GRID=16;
const paths=[
  [[4,11],[6,9],[8,8],[10,5],[12,4]],
  [[8,8],[11,9],[13,11]],
  [[6,9],[6,6],[4,4]],
  [[10,5],[10,2]],
  [[11,9],[10,12],[11,14]],
  [[4,11],[2,12],[1,14]],
  [[6,6],[3,7],[1,6]],
  [[12,4],[14,4],[15,2]]
];
const pixels=new Set();
const stages=paths.map(points=>{
  for(let j=1;j<points.length;j++){
    let [x,y]=points[j-1], [u,v]=points[j],dx=Math.abs(u-x),dy=-Math.abs(v-y);
    const sx=x<u?1:-1,sy=y<v?1:-1;let err=dx+dy;
    for(;;){
      pixels.add(y*CRACK_GRID+x);
      if(x===u&&y===v)break;
      const twice=2*err;if(twice>=dy){err+=dy;x+=sx;}if(twice<=dx){err+=dx;y+=sy;}
    }
  }
  const rows=[];
  for(let y=0;y<CRACK_GRID;y++)for(let x=0;x<CRACK_GRID;){
    if(!pixels.has(y*CRACK_GRID+x)){x++;continue;}
    const a=x++;while(x<CRACK_GRID&&pixels.has(y*CRACK_GRID+x))x++;
    rows.push([a,y,x,y+1]);
  }
  return rows;
});
export function miningCrackRows(progress){
  return stages[Math.max(0,Math.min(stages.length-1,Math.ceil(progress*stages.length)-1))];
}
export function showsMiningCracks(material,bounds,decorative=false){
  return !!material&&!decorative&&!material.plant&&!material.rock&&!material.cutout&&!material.fluid&&
    !material.transparent&&!material.partial&&(!bounds||bounds.every((n,i)=>n===Number(i>=3)));
}
