import {landmarkColumn} from '../world/sky-ruins.js?v=overworld1024';
// Build a few exposed intervals per visible column, not a second live
// voxel world. Both representations go through landmarkColumn.
const dirs=[[-1,0,.76],[1,0,.89],[0,-1,.82],[0,1,.94]];
const fallback={grass:[.34,.51,.26],snow_block:[.84,.88,.90],slate:[.31,.38,.42],dirt:[.49,.37,.25],oak_planks:[.51,.36,.23],witchglass_amber:[1,.65,.29]};
export function* emitVistaRuins(patch,paint,rect){
  const {x,z,size,skyRuins,editColumns}=patch;
  if(!skyRuins)return;
  for(const site of skyRuins.area(x,z,size)){
    const step=patch.landmarkPitch??(size===16?1:site.kind==='tower'?2:4);
    const pad=site.kind==='island'?2:0;
    const x0=Math.max(x,Math.floor((site.x-site.rx-pad)/step)*step),z0=Math.max(z,Math.floor((site.z-site.rz-pad)/step)*step);
    const x1=Math.min(x+size,Math.ceil((site.x+site.rx+pad+1)/step)*step),z1=Math.min(z+size,Math.ceil((site.z+site.rz+pad+1)/step)*step);
    const samples=new Map(),palette=new Map();
    const sample=(x,z)=>{
      const key=x+','+z;if(samples.has(key))return samples.get(key);
      const a=x+Math.floor(step/2),b=z+Math.floor(step/2);
      let columns=landmarkColumn(site,a,b);
      const edits=editColumns?.get(a+','+b);
      if(edits?.length)for(const y of edits)columns=columns.flatMap(([lo,hi,id])=>y<lo||y>hi?[[lo,hi,id]]:
        [...(lo<y?[[lo,y-1,id]]:[]),...(y<hi?[[y+1,hi,id]]:[])]);
      samples.set(key,columns);return columns;
    };
    const color=(id,face)=>{
      const key=id+'/'+face;
      if(!palette.has(key))palette.set(key,paint(id,face,undefined,fallback[id]??[.48,.50,.49]));
      return palette.get(key);
    };
    let count=0;
    for(let v=z0;v<z1;v+=step)for(let u=x0;u<x1;u+=step){
      if(++count%12===0)yield;
      const spans=sample(u,v);if(!spans.length)continue;
      const a=u-x,b=v-z,c=a+step,d=b+step;
      for(let j=0;j<spans.length;j++){
        const [low,high,id]=spans[j],t=high+1;
        if(j===spans.length-1)rect([a,t,b],[a,t,d],[c,t,d],[c,t,b],color(id,'top'),1,3);
        else if(spans[j+1][0]>t)rect([a,t,b],[a,t,d],[c,t,d],[c,t,b],color(id,'top'),1);
        if((spans[j-1]?.[1]??-Infinity)<low-1)rect([a,low,b],[a,low,d],[c,low,d],[c,low,b],color(id,'side'),.58);
        for(const [dx,dz,shade] of dirs){
          const nu=u+dx*step,nv=v+dz*step;
          const boundary=nu<x||nv<z||nu>=x+size||nv>=z+size;
          const neighbours=boundary?[]:sample(nu,nv),line=dx<0?a:dx>0?c:dz<0?b:d;
          const wall=(y,h)=>{
            if(h<=y)return;
            if(dx)rect([line,y,b],[line,h,b],[line,h,d],[line,y,d],color(id,'side'),shade);
            else rect([a,y,line],[a,h,line],[c,h,line],[c,y,line],color(id,'side'),shade);
          };
          let from=low;
          for(const [lo,hi] of neighbours){
            if(lo>=t)break;
            if(hi<from)continue;
            if(lo>from)wall(from,lo);
            from=Math.max(from,hi+1);
          }
          wall(from,t);
        }
      }
    }
  }
}
