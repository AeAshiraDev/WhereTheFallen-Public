import {EXTRA_WOODS} from './wood-families.js?v=1';
// Lantern meshes and 16px atlas art share dimensions in model pixels.
// A two-pixel bevel is two texels, not a whole tile squeezed into a thin face.
const defs={
 ...Object.fromEntries(EXTRA_WOODS.map(([key,,s,m,l,e,a])=>[key,{dims:[4,12,14,2,9,5],colors:[s,m,l,e,a]}])),
 amber: {dims:[4,12,13,2,8,5], colors:['#262e32','#435256','#667c79','#95aea6','#d3a566'], flame:['#604039','#b26742','#efab58','#ffda84','#fff2b4']},
 echo:  {dims:[4,12,13,2,8,5], colors:['#27263a','#423d5c','#625a7f','#9187af','#83b9c7'], flame:['#393756','#57588f','#78a9c2','#9ee5de','#d9fff0']},
 oak:   {dims:[4,12,14,2,9,5], colors:['#443123','#795136','#a5774e','#d7a56a','#ebbf76']},
 poplar:{dims:[3,13,12,2,7,5], colors:['#524331','#997e57','#c2a77e','#ebd6ad','#8fa689']},
 pine:  {dims:[5,11,16,2,11,5],colors:['#342921','#604532','#88664a','#b68c62','#c3ab68']},
 iron:  {dims:[3,13,13,3,8,5], colors:['#283237','#46595d','#6e8584','#a5bcb4','#9fcfba']},
};
const names=(key)=>['plate','rails','light'].map(part=>'lantern_'+key+'_'+part);
export const LANTERN_FACE_TILES=Object.keys(defs).flatMap(names);
export const LANTERN_LIGHT_TILES=Object.keys(defs).map(key=>names(key)[2]);
const designs=new Map();
const closedEnds=['top','bottom'];
for(const [key,{dims}] of Object.entries(defs)){
  const [lo,hi,height,base,roof,bar]=dims,wide=hi-lo,top=roof+2,bridge=height-1;
  const inset=key==='pine'?1:2;
  const [plate,rails,light]=names(key);
  const plateFace=(w,d)=>[(wide-w)>>1,(wide-d)>>1,w,d];
  const block=(x,y,z,u,v,w,kind,skip)=>{
    const dx=u-x,dy=v-y,dz=w-z;
    const span=(columns)=>kind==='light'?[0,0,columns,dy]:kind==='rail'?[0,0,columns,dy]:
      kind==='rim'?[0,10+3-dy,columns,dy]:[11,0,columns,dy];
    const sides=kind==='light'?light:rails;
    const flat=kind==='rim'?plate:rails;
    const topUV=kind==='rim'?plateFace(dz,dx):[11,4,dz,dx];
    return {bounds:[x,y,z,u,v,w].map(a=>a/16),tile:{all:sides,top:flat,bottom:flat},
      uvPixels:{front:span(dx),back:span(dx),left:span(dz),right:span(dz),top:topUV,bottom:topUV},skip};
  };
  const boxes=[
    block(lo,0,lo,hi,base,hi,'rim'),
    block(lo+inset,base,lo+inset,hi-inset,roof,hi-inset,'light',closedEnds),
    block(lo,roof,lo,hi,top,hi,'rim'),
  ];
  // Narrow corner hardware leaves actual air between frame and glass.
  // The pine has a slender cage; its 1px posts do not interrupt the glass.
  for(const x of [lo,hi-1])for(const z of [lo,hi-1])boxes.push(block(x,base,z,x+1,roof,z+1,'rail',closedEnds));
  const left=8-Math.floor(bar/2),right=left+bar;
  // The handle has a real gap. Keep the broad faces exposed when viewed at wrist height.
  for(const x of [left,right-1])boxes.push(block(x,top,7,x+1,bridge,9,'handle',closedEnds));
  boxes.push(block(left,bridge,7,right,height,9,'handle'));
  const mesh={dir:0,bounds:[lo/16,0,lo/16,hi/16,height/16,hi/16],boxes,gripY:(bridge+.5)/16-.5};
  designs.set(key+'_lantern',mesh);
}
export const lanternMesh=id=>designs.get(id)??null;

// WebGL atlas rects have their origin at bottom-left; atlas artwork and
// Blockbench are top-left. Use this for both terrain and held mesh builders.
export function lanternFaceUV(coords,pixels){
  if(!pixels)return coords;
  const [u0,v0,u1,v1]=coords,[x,y,w,h]=pixels,du=(u1-u0)/16,dv=(v1-v0)/16;
  return [u0+x*du,v1-(y+h)*dv,u0+(x+w)*du,v1-y*dv];
}

export function drawLanternFace(name,g,glow=false){
  const match=/^lantern_(.+)_(plate|rails|light)$/.exec(name);
  if(!match||!Object.hasOwn(defs,match[1]))return false;
  const [,key,kind]=match,{dims,colors,flame=defs.amber.flame}=defs[key];
  if(glow&&kind!=='light')return false;
  const [lo,hi,,base,roof]=dims,wide=hi-lo,height=roof-base,inset=key==='pine'?1:2,glass=wide-inset*2;
  const [shadow,mid,lit,edge,accent]=colors;
  const p=(color,x,y,w=1,h=1)=>{g.fillStyle=color;g.fillRect(x,y,w,h);};
  if(kind==='plate'){
    p(shadow,0,0,wide,wide);p(mid,1,1,wide-2,wide-2);
    p(lit,1,1,wide-2);p(lit,1,2,1,wide-4);
    p(shadow,2,wide-2,wide-4);
    p(accent,1,1);p(accent,wide-2,wide-2);
    if(wide>=8){
      const x=wide/2-2;
      p(lit,x,2,4);p(shadow,x,3,4,wide-6);p(mid,x+1,4,2,wide-8||1);
    }
  }else if(kind==='rails'){
    p(mid,0,0,1,height);p(lit,0,0);p(shadow,0,height-1);
    p(mid,0,10,wide,3);p(shadow,0,12,wide);p(lit,1,11,wide-2);
    for(const x of [1,wide-2])p(accent,x,11);
    p(lit,11,0,5,3);p(edge,11,0,5);p(mid,11,2,5);p(lit,11,4,2,5);
  }else{
    const [shade,low,body,bright,hot]=flame;
    const cx=glass/2-1;
    if(!glow){p(shade,0,0,glass,height);p(low,0,1,glass,height-2);}
    p(body,cx,1,2,height-2);p(bright,cx,2,2,height-4);
    p(hot,cx+1,2,1,Math.max(1,height-5));
    if(glass>=6){p(body,cx-1,3,1,height-4);p(body,cx+2,2,1,height-4);p(bright,cx-1,3);}
    if(!glow){p(lit,0,0,glass);p(shadow,0,height-1,glass);}
  }
  return true;
}
