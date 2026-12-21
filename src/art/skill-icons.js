// Original 16x16 pixel sprites. The canvas stays native resolution when zooming.
export function skillIcon(kind,color){
  const c=document.createElement('canvas');c.width=c.height=16;c.className='skill-icon';c.setAttribute('aria-hidden','true');
  const g=c.getContext('2d'),ink='#121b29',rim='#fff1cf',metal='#85b3c4',wood='#ae7254',shadow='#4c3651',leaf='#398a63',gold='#f9b657';
  const box=(x,y,w,h,col)=>{g.fillStyle=col;g.fillRect(x,y,w,h);};
  const dot=(x,y,col)=>box(x,y,1,1,col);
  const line=(x,y,x2,y2,col,w=1)=>{
    const dx=Math.abs(x2-x),sx=x<x2?1:-1,dy=-Math.abs(y2-y),sy=y<y2?1:-1;
    for(let e=dx+dy;;){box(x,y,w,w,col);if(x===x2&&y===y2)break;const d=2*e;if(d>=dy){e+=dy;x+=sx;}if(d<=dx){e+=dx;y+=sy;}}
  };
  const shape=(rows,palette)=>rows.forEach((r,y)=>[...r].forEach((v,x)=>{if(palette[v])dot(x,y,palette[v]);}));
  const glint=(x,y)=>{box(x-1,y,3,1,color);box(x,y-1,1,3,color);dot(x,y,rim);};
  const gem=(x,y)=>{line(x,y+2,x+2,y,color,2);line(x+2,y,x+4,y+2,color,2);line(x,y+2,x+2,y+4,shadow,2);line(x+2,y+4,x+4,y+2,metal,2);dot(x+2,y+1,rim);};
  const heart=()=>shape(['................','................','................','...KK....KK.....','..KRRK..KRRK....','.KRHHRKKRRRRK...','.KRHRRRRRRRRK...','.KRRRRRRRRRSK...','..KRRRRRRRSK....','...KRRRRRSK.....','....KRRRSK......','.....KRSK.......','......KK........'],{K:ink,R:'#eb788b',H:'#ffe7d3',S:'#a04a6d'});
  switch(kind){
    case 'crop':line(8,13,8,4,wood,2);box(4,5,4,3,leaf);box(9,4,4,3,color);box(4,12,9,2,shadow);dot(12,4,rim);break;
    case 'basket':box(3,8,10,6,wood);box(4,10,8,1,gold);box(4,12,8,1,shadow);box(4,5,3,3,'#c95772');box(8,4,4,4,'#ea7893');dot(10,4,rim);break;
    case 'hoe':line(4,13,10,4,ink,3);line(4,13,10,4,wood,1);line(9,4,14,5,metal,2);dot(13,5,rim);break;
    case 'seed':box(5,7,5,6,ink);box(6,7,3,5,wood);box(7,7,2,2,gold);line(8,7,12,4,leaf,2);dot(12,4,rim);break;
    case 'clock':box(4,3,8,10,ink);box(3,5,10,6,ink);box(5,4,6,8,color);line(8,6,8,9,ink);line(8,9,10,9,ink);dot(6,5,rim);break;
    case 'sprout_loop':line(8,12,8,5,wood,2);box(5,6,3,2,leaf);box(9,4,4,2,color);line(3,12,3,6,metal);line(3,12,12,12,metal);line(12,12,12,8,metal);dot(2,7,rim);break;
    case 'furrows':for(const x of [3,7,11]){line(x,12,x+2,8,wood,2);box(x+1,5,2,4,leaf);dot(x+2,5,rim);}break;
    case 'pouch':box(4,6,8,8,shadow);box(5,7,6,6,wood);box(6,4,4,3,gold);line(5,7,11,7,rim);dot(8,10,color);break;
    case 'everberry':box(5,6,6,6,'#db698d');box(6,4,4,2,leaf);dot(6,7,rim);glint(12,4);line(3,12,11,13,color);break;
    case 'axe':line(3,13,11,5,ink,3);line(4,13,11,6,wood,2);box(8,3,6,6,ink);box(9,4,4,4,color);line(13,4,13,8,rim);line(10,7,12,8,metal);break;
    case 'sapling':line(8,13,7,5,wood,2);line(3,6,7,8,leaf,2);line(8,8,12,4,color,2);dot(4,6,rim);dot(12,4,rim);box(4,13,8,1,shadow);break;
    case 'tree':box(7,8,3,7,wood);box(3,5,10,5,ink);box(4,4,9,5,leaf);box(6,2,5,4,color);box(4,6,4,2,color);dot(7,3,rim);break;
    case 'log':box(3,4,9,10,ink);box(4,5,7,8,wood);box(4,10,7,3,shadow);box(4,5,7,3,gold);line(5,9,5,12,rim);dot(7,6,rim);break;
    case 'sickle':line(4,13,9,7,wood,2);line(8,7,11,5,ink,2);line(11,5,10,2,ink,2);line(10,2,6,2,ink,2);line(10,5,9,2,color);line(6,3,9,3,rim);break;
    case 'pick':line(3,13,11,5,ink,3);line(4,13,11,6,wood,2);line(2,4,7,3,ink,2);line(7,3,12,6,ink,2);line(12,6,13,9,ink,2);line(3,4,7,4,rim);line(7,4,12,6,color,2);line(12,7,13,9,metal);break;
    case 'shield':shape(['................','................','.......KK.......','....KKKHHKKK....','...KHMMMMMMHK...','...KHMSMMSMHK...','...KHMSHHSMHK...','...KHMMMMMMHK...','...KMMHMHMMMK...','....KHMMMSMK....','....KHMMSMMK....','.....KHSSMK.....','......KHMK......','.......KK.......'],{K:ink,H:rim,M:color,S:shadow});break;
    case 'gem':gem(4,3);gem(7,7);glint(12,4);break;
    case 'vein':line(2,11,6,8,ink,3);line(6,8,10,9,ink,3);line(10,9,13,5,ink,2);line(2,11,6,8,wood,2);gem(1,8);gem(6,5);gem(10,2);break;
    case 'helm':box(4,4,8,8,ink);box(5,5,6,6,wood);box(6,6,4,4,ink);line(2,8,13,8,color,2);line(8,2,8,13,color,2);box(7,7,3,3,rim);dot(5,5,gold);dot(10,10,gold);break;
    case 'lock':box(4,2,7,7,ink);box(5,3,5,6,metal);box(6,4,3,5,ink);box(2,7,12,7,ink);box(3,8,10,5,gold);box(3,8,10,1,rim);box(7,9,2,3,shadow);glint(13,4);break;
    case 'wing':for(let i=0;i<4;i++){line(4+i,10-i,12,3+i*2,ink,2);line(4+i,10-i,12,3+i*2,i===0?rim:color);}line(2,12,8,8,metal,2);glint(3,5);break;
    case 'boot':shape(['................','....KKKKKK......','...KMMMMMMK.....','...KHHMMMMK.....','...KMMMMSMK.....','...KMMMMMMK.....','...KMMMSMMK.....','...KMMMMMMKK....','...KMSMMMMHHKK..','...KMMMMMMMMMMK.','..KKHHHHHHHHHHK.','..KSSSSSSSSSSSK.','...KKKKKKKKKKK..'],{K:ink,M:color,H:rim,S:shadow});break;
    case 'leaf':line(3,13,12,3,wood);line(4,10,7,5,ink,3);line(7,5,12,3,color,3);line(7,8,12,5,leaf,2);line(4,11,10,5,rim);break;
    case 'hand':for(let i=0;i<4;i++){box(4+i*2,3+Math.abs(i-1),2,8,ink);box(4+i*2,4+Math.abs(i-1),1,5,color);}box(3,8,9,5,ink);box(4,8,7,4,color);box(5,10,5,1,shadow);box(6,13,4,1,metal);break;
    case 'bench':box(2,6,12,8,ink);box(3,7,10,2,wood);box(4,9,2,4,wood);box(10,9,2,4,wood);box(2,5,12,2,gold);line(5,4,8,2,metal,2);box(7,3,3,2,rim);break;
    case 'parts':box(1,8,8,6,ink);box(2,9,6,4,wood);box(7,4,8,7,ink);box(8,5,6,5,gold);box(8,5,6,1,rim);line(3,12,7,12,rim);glint(4,4);break;
    case 'copy':box(2,6,8,8,ink);box(3,7,6,6,metal);box(6,2,8,9,ink);box(7,3,6,7,color);box(8,4,4,1,rim);box(8,6,3,1,shadow);box(8,8,3,1,shadow);break;
    case 'fire':shape(['................','........K.......','.......KHK......','.......KHK......','....K..KRHK.....','...KRKKRRHK.....','...KRRRRRHK.....','..KRRRRRRRHKK...','..KSRRHHRRRRK...','..KSRHRHHRRSK...','...KSHHHHRRK....','...KSSSSSRK.....','....KKKKKK......'],{K:ink,S:'#d45763',R:gold,H:rim});break;
    case 'coal':gem(3,5);box(6,7,4,4,ink);dot(6,8,metal);dot(9,10,wood);glint(11,4);break;
    case 'ingot':line(2,10,6,5,ink,3);line(6,5,11,5,ink,3);line(11,5,13,9,ink,2);box(3,9,11,4,ink);box(4,8,8,2,color);box(6,6,5,2,rim);box(3,10,10,2,metal);glint(3,4);break;
    case 'furnace':box(2,2,12,12,ink);box(3,3,10,10,metal);box(4,4,8,3,shadow);box(4,8,8,4,ink);for(let i=0;i<3;i++){box(5+i*2,9,1,2,color);dot(5+i*2,11,gold);}box(3,3,10,1,rim);break;
    case 'sword':line(3,13,12,4,ink,3);line(6,10,12,4,metal,2);line(7,9,12,3,rim);line(3,8,7,12,ink,2);line(4,9,7,12,gold);line(3,13,5,11,wood);dot(13,3,rim);break;
    case 'anvil':box(2,4,12,2,ink);box(3,5,10,2,metal);box(5,7,6,3,ink);box(6,7,4,3,shadow);box(3,11,10,2,ink);box(4,11,8,1,metal);box(4,5,8,1,rim);break;
    case 'crescent':line(2,11,5,11,ink,2);line(5,11,10,8,ink,2);line(10,8,12,4,ink,2);line(12,4,12,2,ink,2);line(2,11,6,11,color);line(6,11,10,8,color,2);line(10,8,12,4,rim,2);line(12,4,12,2,rim);glint(5,5);break;
    case 'thorn':line(3,13,12,4,leaf,2);for(let i=0;i<3;i++){line(5+i*2,11-i*2,4+i*2,7-i*2,color);line(5+i*2,11-i*2,9+i*2,11-i*2,metal);}glint(12,3);break;
    case 'heart':heart();glint(12,11);break;
    case 'chain':for(const [x,y] of [[2,8],[6,5],[10,2]]){box(x,y,5,6,ink);box(x+1,y+1,3,4,color);box(x+2,y+2,1,2,shadow);dot(x+1,y+1,rim);}break;
    default:glint(7,7);glint(12,3);glint(3,11);break;
  }
  return c;
}
