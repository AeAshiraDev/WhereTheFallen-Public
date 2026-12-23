import {EXTRA_WOODS,BUILDING_ONLY_WOODS} from './wood-families.js?v=1';
// Every finish has a fixed art palette, grain/panel pattern and hardware profile.
export const FINISHES=Object.freeze([
  {key:'oak',material:'oak_planks',name:'Oak',shadow:'#443125',mid:'#9b7048',light:'#bb8f59',edge:'#e1b677',accent:'#ebbf76'},
  {key:'poplar',material:'poplar_planks',name:'Poplar',shadow:'#665035',mid:'#bca277',light:'#dec697',edge:'#f1ddaf',accent:'#819a75'},
  {key:'pine',material:'pine_planks',name:'Pine',shadow:'#302822',mid:'#674e39',light:'#977652',edge:'#bf9b6f',accent:'#b8a667'},
  ...[...EXTRA_WOODS,...BUILDING_ONLY_WOODS].map(([key,name,shadow,mid,light,edge,accent])=>({key,material:key+'_planks',name,shadow,mid,light,edge,accent})),
  {key:'iron',material:'iron_ingot',name:'Iron',shadow:'#303c3e',mid:'#536969',light:'#869c94',edge:'#c6d2bc',accent:'#a2bfac'},
]);
const byKey=new Map(FINISHES.map(f=>[f.key,f]));
export const materialTile=(finish,surface)=>'fixture_'+finish+'_'+surface;
export const finishTiles=FINISHES.flatMap(({key})=>['frame','door_top','door_bottom','door_top_back','door_bottom_back','window','lantern'].map(surface=>materialTile(key,surface)));
export function drawMaterialTile(name,g){
 const [,key,surface]=/^fixture_(.+?)_(frame|door_top|door_bottom|door_top_back|door_bottom_back|window|lantern)$/.exec(name)??[];
 const f=byKey.get(key);if(!f)return false;
 const {shadow:s,mid:m,light:l,edge:e,accent:a}=f;
 const r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h);};
 const bevel=(x,y,w,h,c=m)=>{r(s,x,y,w,h);r(c,x+1,y+1,w-2,h-2);r(e,x+1,y,w-2,1);};
 if(surface==='frame'){
   r(m,0,0,16,16);r(s,0,13,16,3);r(l,0,0,16,4);r(e,0,1,16,1);
   if(key==='iron'){r(s,1,8,14,1);r(e,1,7,2,2);r(e,13,7,2,2);r(l,4,6,7,1);}
   else for(const [x,y,w] of [[1,6,5],[9,5,5],[4,10,7],[12,11,3]]){
     r(l,x,y,w,1);r(s,x+1,y+1,w-2,1);
   }
   return true;
 }
 if(surface.startsWith('door_')){
   const top=surface.startsWith('door_top'),back=surface.endsWith('_back'),hinge=back?13:2;
   r(s,0,0,16,16);r(m,1,0,14,16);r(l,1,0,1,16);r(s,14,0,1,16);
   for(const [x,y,h] of [[4,3,5],[8,7,4],[11,2,3],[12,10,5]])r(l,x,y,1,h);
   if(key==='oak'||(key!=='poplar'&&key!=='pine'&&key!=='iron')){
     for(let x=3;x<14;x+=3){r(s,x,0,1,16);r(l,x+1,0,1,16);}
     bevel(1,top?2:10,14,3,l);
     if(!top)for(let i=0;i<8;i++){r(s,3+i,4+i,3,2);r(l,3+i,3+i,3,1);}
   }else if(key==='poplar'){
     bevel(2,top?2:3,12,11,l);
     if(top){
       r(s,3,4,10,8);r('#314f57',4,5,8,6);r('#8dbaba',4,5,4,1);r(a,5,7,2,1);
       r(l,7,4,1,8);r(l,3,8,10,1);
     }else{bevel(4,5,8,7,m);r(a,4,9,8,1);}
   }else if(key==='pine'){
     for(let i=0;i<6;i++){r(l,2+i,4+i,3,1);r(l,11-i,4+i,3,1);r(s,2+i,6+i,3,1);r(s,11-i,6+i,3,1);}
     bevel(2,top?0:12,12,4,l);
     if(top){r('#273e41',5,2,6,3);r(a,6,2,4,1);}
   }else{
     bevel(2,1,12,14,m);r(l,2,2,12,2);r(s,2,12,12,2);
     for(const x of [3,12])for(const y of [3,11])r(e,x,y,1,1);
     if(top){r(s,4,5,8,5);r('#294856',5,6,6,3);r(a,5,6,4,1);}
     else{for(let y=5;y<=9;y+=2){r(s,4,y,8,1);r(l,4,y+1,8,1);}}
   }
   r(s,hinge,top?8:10,1,3);r(a,hinge,top?8:10,1,2);
   if(top){const x=back?3:10;r(s,x,12,3,3);r(e,x,12,2,1);}
   return true;
 }
 if(surface==='window'){
   r(s,0,0,16,16);r(m,1,1,14,14);r(e,1,1,14,1);r(a,1,14,14,1);
   g.clearRect(3,3,10,10);
   for(let i=0;i<4;i++)r(i===0?'#b0d8da':'#779eaa',4+i,9-i,2,1);
   if(key==='oak')r(m,7,3,2,10);
   if(key==='poplar')r(l,3,7,10,1);
   if(key==='pine')for(let i=0;i<4;i++){r(m,3+i,3+i,1,1);r(m,12-i,3+i,1,1);}
   if(key==='iron'){r(a,7,3,1,10);r(m,3,7,10,1);}
   return true;
 }
 if(surface==='lantern'){
   const tall=key==='pine',wide=key==='iron',rim=key==='poplar';
   const x=wide?2:tall?5:4,w=16-2*x;
   r(s,x,tall?1:4,w,11);r(l,x,13,w,2);
   r('#c87539',x+1,6,w-2,7);r('#eda852',x+2,6,w-4,6);
   r('#ffcb73',7,6,2,6);r('#fff0a7',7,7,1,4);
   r(e,x,4,w,1);r(m,x,5,w,1);r(a,rim?4:7,rim?2:1,rim?8:2,2);
   return true;
 }
 return false;
}
