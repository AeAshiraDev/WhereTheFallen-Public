// Native 16px architecture. Stamps are authored in mesh UV space, including
// unused transparent texels. Dots leave the underlying material untouched.
const finishes = {
  oak:     ['#40272a','#713732','#9d5334','#cf8243','#f4b85e','#ffd98c'],
  poplar:  ['#453339','#855644','#b8845a','#e2b677','#ffe4a7','#8fb89b'],
  pine:    ['#261f2a','#4b2f2f','#704134','#985c3c','#cd9053','#efbf6a'],
  iron:    ['#111924','#203241','#395362','#608089','#a9c8cb','#75ebdf'],
  outpost: ['#101922','#192a35','#304654','#48636b','#789193','#efba68'],
  frost:   ['#152434','#253a4a','#415d68','#649197','#b8dfd6','#ffcc80'],
  amber:   ['#1b1926','#36303c','#52515a','#78767a','#afb4b0','#f4bb63'],
  echo:    ['#18182f','#302645','#503f71','#7761a3','#bba7da','#87faf6']
};
const brass = ['#37232a','#915238','#de923e','#ffd277','#fff0bc'];
const glass = ['#0e2132','#1a4455','#2e7281','#61b1b7','#c2f6e4'];
const fire = ['#742e2b','#cf572b','#ff9533','#ffd65c','#fff6b2','#fffce7'];
const spirit = ['#28274d','#4c4b9f','#448ed2','#61e5ef','#b7ffed','#f4ffff'];

function brush(ctx, mirror) {
  return (color,x,y,w=1,h=1)=>{
    ctx.fillStyle=color;
    ctx.fillRect(mirror?16-x-w:x,y,w,h);
  };
}
function stamp(r,palette,x,y,rows){
  rows.forEach((row,j)=>{
    for(let i=0;i<row.length;i++) if(row[i]!=='.')r(palette[row[i]],x+i,y+j);
  });
}

// Stiles and rails run across the half-block seam. Only reverse the art,
// never the mesh or hinge orientation. Two native halves make a 16x32 door.
function door(r,key,top){
  const f=finishes[key], [line,dark,base,lit,rim,accent]=f;
  const steel=key==='iron'||key==='outpost';
  r(line,0,0,16,16);
  r(base,1,0,14,16);
  r(lit,1,0,1,16); r(dark,14,0,1,16);
  r(dark,3,0,10,16);
  for(const x of [4,7,10]){
    r(base,x,0,2,16);
    r(lit,x,0,1,16);
  }
  if(!steel){
    for(const [x,y,h] of [[4,6,3],[5,2,3],[10,1,6],[7,10,3],[2,9,4],[12,7,2]])r(x%2?lit:base,x,y,1,h);
    r(dark,2,5,1,2); r(lit,13,10,1,3);
  }
  function rail(y){
    r(line,1,y,14,3);
    r(base,2,y,12,2); r(lit,2,y,11); r(rim,3,y,4);
    r(dark,2,y+1); r(dark,13,y+1);
  }
  rail(top?0:13);
  if(top)rail(13);

  if(key==='oak'){
    // Cask oak: slatted lookout and a load-bearing diagonal timber.
    if(top){
      r(line,3,4,10,7); r(lit,3,11,10); r(dark,4,5,8,5);
      r(glass[1],4,5,8,4); r(glass[2],4,5,8,2);
      for(let i=0;i<3;i++)r(glass[3],5+i,7-i,2);
      for(const x of [5,8,11]){r(line,x,5,1,5);r(finishes.iron[3],x,5,1,2);}
      r(rim,4,11,4);
    }else{
      for(let i=0;i<10;i++){
        const y=10-i;
        r(line,i+3,y,1,3);r(base,i+3,y,1,2);r(i%4===0?rim:lit,i+3,y);
      }
      r(brass[0],4,10);r(brass[0],11,3);
    }
  }else if(key==='poplar'){
    // Chapel window with a cold-green diamond repeated in the lower panel.
    r(line,3,top?3:2,10,10);r(dark,4,top?4:3,8,8);
    if(top){
      stamp(r,glass,4,4,['01233210','12344321','23033032','30200203','30200203','23022032','12200221','01111110']);
      stamp(r,f,5,5,['..44..','.5..5.','5.44.5','5.33.5','.5..5.','..55..']);
    }else{
      r(base,4,3,8,8); r(lit,4,3,8); r(lit,4,3,1,8);
      stamp(r,f,4,3,['...11...','..1551..','.154451.','15433451','15433451','.154451.','..1551..','...11...']);
    }
    r(rim,3,12,10);
  }else if(key==='pine'){
    if(top){
      stamp(r,f,3,3,['...4554...','..540045..','.54000045.','4500050054','4500050054','.54000045.','..540045..','...4554...']);
      r(glass[2],6,5,2,2);r(glass[4],7,5);r(glass[1],6,7,2,2);
    }else{
      r(dark,4,1,8,12);
      stamp(r,f,3,2,['....55....','...5443...','..544333..','...0330...','..443332..','.44333322.','..003300..','.44333322.','4333333222','....44....','....22....']);
    }
  }else {
    r(line,3,top?3:2,10,10);r(base,4,top?4:3,8,8);r(lit,3,12,10);
    if(top){
      stamp(r,glass,4,4,key==='iron'?
        ['00000000','01111110','12344332','23433221','33222111','21111110','00000000','........']:
        ['..0110..','.023320.','02344320','23443211','34322111','03211100','.011100.','..0000..']);
      if(key==='iron')for(let x=4;x<12;x+=2)r(accent,x,11);
      else for(const x of [4,11])for(const y of [4,11])r(accent,x,y);
    }else if(key==='iron'){
      for(const y of [4,7,10]){r(line,4,y,8,2);r(lit,4,y,8);r(rim,4,y,3);}
    }else{
      stamp(r,f,4,3,['00000000','04500530','00555500','00055000','00055000','00500500','05000050','00000000']);
    }
    for(const x of [1,13])for(const y of [1,12]){r(dark,x,y,2,2);r(rim,x,y);}
  }

  const hinge=top?3:10;
  const iron=finishes.iron;
  stamp(r,iron,0,hinge,['44430','23000','110..']);
  r(accent,1,hinge+1);
  if(top){
    stamp(r,brass,10,12,['.000.','03420','01210','.00..']);
    r(brass[3],9,13,3);
  }
}

function frame(r,key){
  const [line,dark,base,lit,rim,accent]=finishes[key];
  // The side of a door uses columns 7 and 8; its end samples rows 7 and 8.
  r(base,0,0,16,16);
  for(const i of [1,6,12]){
    r(dark,i,0,1,16);r(lit,i+1,0,1,16);
  }
  for(const [x,y,w] of [[3,2,2],[8,3,3],[9,11,2],[3,12,3],[7,8,3]])r(lit,x,y,w);
  for(const y of [0,13]){
    r(line,0,y,16,3);r(lit,0,y,16);r(dark,0,y+1,16);
    for(const x of [2,7,13]){r(rim,x,y);r(accent,x,y+1);}
  }
}
function window(r,key){
  const [line,dark,base,lit,rim,accent]=finishes[key];
  for(const y of [0,13]){r(line,0,y,16,3);r(base,1,y+1,14);r(lit,1,y,14);}
  for(const x of [0,13]){r(line,x,1,3,14);r(base,x+1,1,1,14);r(lit,x,1,1,13);}
  for(const x of [1,14])for(const y of [1,14])r(accent,x,y);
  r(rim,2,0,6);r(rim,0,2,1,3);
  for(let i=0;i<4;i++)r(glass[i===0?4:3],4+i,9-i,2);
  if(key==='oak'){r(dark,7,3,2,10);r(lit,7,3,1,10);}
  if(key==='poplar')r(lit,3,7,10);
  if(key==='pine')for(let i=0;i<4;i++){r(lit,3+i,3+i);r(lit,12-i,3+i);}
  if(key==='iron'){r(lit,7,3,1,10);r(lit,3,7,10);r(accent,7,7);}
}
function nativeWindow(r,key){
  if(key==='pane'){
    for(const x of [0,11])for(const y of [0,11])r(glass[3],x,y);
    for(let i=0;i<4;i++)r(glass[i===0||i===3?4:3],2+i,6-i,2);
    for(let i=0;i<2;i++)r(glass[i+2],8+i,9-i,2);
  }else{
    const [line,dark,base,lit,rim,accent]=finishes[key];
    r(base,0,0,16,16);
    for(const y of [0,5,10,14]){r(lit,0,y,16);r(dark,0,y+1,16);r(rim,2,y,3);}
    r(lit,0,2,1,12);r(line,1,2,1,12);
    for(const x of [1,14])for(const y of [0,14])r(accent,x,y);
    r(rim,0,3);r(accent,0,12);r(dark,5,8,7);r(lit,6,7,6);
  }
}

// Width and lit height are taken from the six cage meshes' native crops.
// Keep the central two columns and extra shoulders on 6px lights precisely
// aligned with the engine's existing selective glow mask.
const cages={amber:[8,6],echo:[8,6],oak:[8,7],poplar:[10,5],pine:[6,9],iron:[10,5]};
function lamp(r,key,part){
  const [wide,h]=cages[key], glassWidth=wide-(key==='pine'?2:4);
  const [line,dark,base,lit,rim,accent]=finishes[key], flame=key==='echo'?spirit:fire;
  if(part==='plate'){
    r(line,0,0,wide,wide); r(base,1,1,wide-2,wide-2);
    r(lit,1,1,wide-2);r(lit,1,2,1,wide-4);r(dark,2,wide-2,wide-4);
    const c=wide/2;
    r(line,c-1,1,2,wide-2);r(line,1,c-1,wide-2,2);
    r(dark,c-1,c-1,2,2);r(rim,c-1,c-1);r(accent,c,c-1);
    for(const x of [1,wide-2])for(const y of [1,wide-2])r(accent,x,y);
    if(wide>=8)for(const x of [2,wide-3])for(const y of [2,wide-3])r(lit,x,y);
  }else if(part==='rails'){
    r(base,0,0,1,h);r(dark,0,0);r(rim,0,1);r(accent,0,h-2);r(line,0,h-1);
    r(line,0,10,wide,3);r(lit,0,10,wide);r(base,1,11,wide-2);
    r(rim,2,11,wide-4);r(dark,wide/2-1,11,2);
    for(const x of [1,wide-2])r(accent,x,11);
    r(lit,11,0,5,3);r(rim,11,0,5);r(accent,11,1);r(base,11,2,5);
    r(base,11,4,2,5);r(lit,11,4,1,5);r(accent,11,5);r(dark,12,8);
  }else if(part==='light'){
    r(flame[0],0,0,glassWidth,h);r(flame[1],0,1,glassWidth,h-2);
    r(dark,0,0,glassWidth);r(line,0,h-1,glassWidth);
    const x=glassWidth/2-1;
    r(flame[2],x,1,2,h-2);r(flame[3],x,2,2,h-4);r(flame[4],x+1,2,1,h-4);
    r(flame[5],x,Math.floor(h/2));r(flame[3],x,1);
    if(glassWidth===6){r(flame[3],x-1,3);r(flame[2],x+2,2);}
  }else if(part==='core'){
    const echo=key==='echo',y=echo?2:1;
    r(line,0,0,16,16); r(flame[0],2,y,12,16-2*y);r(flame[1],3,y+1,10,14-2*y);
    r(flame[2],5,y+1,6,14-2*y);
    stamp(r,flame,4,3,['....3...','...34...','..3343..','.234433.','23455432','.345543.','.234432.','..2332..','...22...']);
    for(const x of [0,14]){r(base,x,0,2,16);r(rim,x,2,1,5);r(accent,x,12);}
    for(const v of [0,15])r(lit,1,v,14);
  }else{
    // The inventory masks differ from the placed cages, including a
    // deliberately separate bail on the oak/iron and a notched pine rim.
    const pine=key==='pine',iron=key==='iron',amber=key==='amber',echo=key==='echo';
    const x=iron?2:pine?5:4,w=16-2*x;
    if(amber||echo){
      r(dark,7,amber?0:2,2,2);r(rim,7,amber?0:2,1,2);
      if(amber){r(dark,4,2,8,2);r(lit,3,3,10,2);r(accent,5,3,6);}
      r(line,3,13,10,2);r(accent,4,13,8);
    }else if(key==='poplar'){r(base,4,2,8,2);r(rim,4,2,8);}
    else {r(dark,7,1,2,2);r(accent,7,1,1,2);}
    if(pine){r(dark,5,1,6,3);r(lit,6,2,4);}
    r(line,x,4,w,pine?8:11);r(lit,x,4,w);r(accent,x+2,4,w-4);
    r(dark,x,5,w);r(base,x,6,1,6);r(flame[0],x+1,6,w-2,7);
    r(flame[1],x+1,7,w-2,5);r(flame[2],x+2,6,w-4,6);
    stamp(r,flame,7,6,['23','34','45','54','43','32']);
    r(line,x,13,w,2);r(lit,x,13,w);r(accent,x+1,13,w-2);
  }
}

function cabinet(r,mask){
  const [line,dark,base,lit,rim]=finishes.oak;
  const steel=finishes.iron;
  r(line,0,0,16,16);
  for(const y of [1,4,7,10,13]){
    r(dark,0,y,16,3);r(base,0,y,16,2);r(lit,0,y,16);
    r(rim,y%2===0?4:9,y,3);r(dark,y%2===0?10:2,y+1,2);
  }
  r(line,0,6,16);r(dark,0,14,16);
  // A single outer rim for a bank of cabinets. Crops range from 14 to
  // 16 pixels, centered with floor(), so row 1 and 13 must read at 13px.
  for(const [bit,x] of [[1,0],[2,mask===1?13:14]]){
    if(mask&bit)continue;
    r(steel[0],x,0,2,16); r(steel[2],x,1,2,13);
    const u=x===0?1:x;
    r(steel[3],u,1,1,13);r(steel[0],x,6,2);
    for(const y of [2,12]){r(steel[1],u,y+1);r(brass[3],u,y);}
  }
  stamp(r,brass,5,4,['.0000.','.3112.','034430','031120','030020','.2120.','.0000.']);
}
function bunk(r,part){
  const cloth=['#172f39','#203f46','#285358','#347473','#52928a','#77ada0','#f3ba64','#ffdf92'];
  const linen=['#796455','#bd9976','#e4cda3','#fff1c8'];
  if(part==='wood'){
    const [line,dark,base,lit,rim]=finishes.oak;
    r(base,0,0,16,16);
    for(const y of [0,3,7,11,14]){
      r(lit,0,y,16);r(dark,0,y+1,16);r(rim,3,y,4);r(base,10,y,3);
    }
    r(rim,1,0);r(rim,12,0);r(lit,7,6,1,3);r(line,8,8);
  }else if(part==='edges'){
    for(const y of [0,4,8]){
      r(cloth[1],0,y,15,4);r(cloth[4],0,y,15);r(cloth[3],0,y+1,15,2);
      for(const x of [1,13]){r(cloth[2],x,y+1,1,2);r(cloth[6],x,y+1);}
      r(cloth[2],5,y+2,4);
    }
    r(linen[2],3,9,9,2);r(linen[3],4,9,6);
    r(linen[2],0,1,4);r(linen[2],11,1,4);
  }else{
    const head=part==='head',legacy=part==='legacy';
    r(cloth[0],0,0,14,15);r(cloth[3],1,0,12,15);r(cloth[4],1,0,1,15);
    r(cloth[2],11,0,2,15);r(cloth[5],2,0,1,15);r(cloth[4],11,0,1,15);
    if(head||legacy){
      r(cloth[1],1,0,12);r(cloth[1],2,1,10,5);
      stamp(r,linen,2,1,['1223333321','2333333332','2333333322','1122222211']);
      r(cloth[5],1,6,12);r(cloth[2],2,7,10);
    }
    if(!head){
      r(cloth[2],1,12,12);r(cloth[4],1,13,12);r(cloth[0],0,14,14);
      for(let x=2;x<13;x+=3)r(cloth[6],x,13);
    }
    if(legacy){
      stamp(r,cloth,4,8,['..77..','.6336.','..66..']);
    }else{
      // Upper and lower halves join along the widest row of the sunburst.
      const motif=['...66...','...77...','..6446..','.643346.','66477466'];
      stamp(r,cloth,3,head?10:0,head?motif:[...motif].reverse());
      for(const x of [4,9])r(cloth[5],x,head?9:5);
      if(!head)stamp(r,cloth,4,7,['..44..','.4664.','..44..']);
    }
  }
}

export function drawAstraArchitecture(name,ctx){
  const doorName=/^(?:fixture_(oak|pine|poplar|iron)|outpost)_door_(top|bottom)(_back)?$/.exec(name);
  if(doorName){
    door(brush(ctx,!!doorName[3]),doorName[1]??'outpost',doorName[2]==='top');
    return true;
  }
  const r=brush(ctx,false);
  let m=/^fixture_(oak|pine|poplar|iron)_(frame|window|lantern)$/.exec(name);
  if(m){
    if(m[2]==='frame')frame(r,m[1]);
    else if(m[2]==='window')window(r,m[1]);
    else lamp(r,m[1],'icon');
  }
  else if((m=/^lantern_(oak|pine|poplar|iron|amber|echo)_(plate|rails|light)$/.exec(name)))lamp(r,m[1],m[2]);
  else if((m=/^(amber|echo)_lantern_(core|icon)$/.exec(name)))lamp(r,m[1],m[2]);
  else if((m=/^window_native_(oak|pine|poplar|iron|frost|pane)$/.exec(name)))nativeWindow(r,m[1]);
  else if((m=/^bunk_native_(head|foot|legacy|wood|edges)$/.exec(name)))bunk(r,m[1]);
  else if((m=/^cabinet_front_([0-3])$/.exec(name)))cabinet(r,+m[1]);
  else return false;
  return true;
}

