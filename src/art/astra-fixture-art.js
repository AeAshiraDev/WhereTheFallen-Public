// 16 px woodland stock. Plant strips are painted at their intended world height,
// bottom-aligned for icons. paintNativePlant crops the empty rows without resizing.
// All source stamps are authored at 1:1; '.' is an unpainted cell.
const stamps=new Map();
const palette=s=>s.trim().split(/\s+/).map(c=>'#'+c);
function plant(id,colors,x,pattern){
  const rows=pattern.split('/');
  stamps.set(id,{rows,colors:palette(colors),x,y:16-rows.length});
}
const grass='213839 335843 528448 85ae4a c3d764';
const reed='223f40 375f48 598357 87aa57 b4cd6c 8f4934 d8823f f6be64';
const frost='364456 566d7e 82a3ad b3d3d5 ecf4dc';
plant('short_grass',grass,1,
  '.....4....3/..4..3...32/..32.32..2..4/4..2.22.21.32/.32121111.21/..110010110');
plant('tall_tuft',grass,1,
  '......4/....4.3.....4/...32.3....32/...2..32..32/4..2..22..2..3/.3.21.22.21.32/.3211.1212.22/..2112121121/...11021111/...0100100');
plant('dry_grass','593938 85513a b27c43 dca959 f1d48a',1,
  '...44....4/....3...43..4/4...32..3..32/.32..2.23.22/..23.2121.1.34/...112110121/....100001');
plant('dead_shrub','412c31 704332 a3673e d69053 f1ba6f',1,
  '......3..4/..3...2..2...4/..23..2.22.332/3..123122..1/.222..11.12/...1110111/.....100/.....10');
plant('pale_moss','2b4144 466260 668578 96ae91 d2d9ae',2,
  '.......44/..44..43/..33..32..44/..22.321.433/43.2121.322/3221111121/.21010101/...00010');
plant('frost_tuft',frost,1,
  '....44...4/.44..33.43.44/..33.22.32.32/4.2222111221/.1100100100');
plant('fern','163c39 216052 3a8c62 63b26b b3d778',1,
  '.......4/......43..34/..44..32.32/..332.2.32..43/4...21221..32/.332.21.3321/..22121211..32/43..1211..221/.3221111111/...1000100');
plant('reeds','263f39 4e6845 7b9647 b9bb59 e8d17a 966040 c6964c fbe096',1,
  '.......7/..7...76/..65..65..7/..65..3...65/..3..43...65/4.2..33..32.4/32.2.22.32.32/.212.22.21.21/..1212111111/...10100110');
plant('wetland_rush',reed,1,
  '...77/...65.....7/...65....76/.4.55....65/.3..2....55..4/.32.2..4.2..32/..2.2..3.2.32/..212.32.2.2/3..212211121/.2211121101/..11001010');
plant('autumn_shrub','472938 763332 a74a31 cf692e eba43d f5c16a',1,
  '......54/....5443..54/....4332.443/..54.321.32/..433.2121.543/543222111.4332/3322110112211/.1211110011/...0101000/.....001');
plant('wildflower',grass+' b93967 ef6891 ffacab fff1aa',1,
  '.......77/..7...786.....7/.786...56...786/..56.3.1..34.56/3..1..22132..1/.221211111.21/..1100101010');
plant('creampetals',grass+' b75e36 f6ac4e ffe8a3 fff9dc',1,
  '..87....88/.8677..867..78/..57.43.57.867/43.1.32.1...57/.212121112.21/...100101110');
plant('amber_blossom',grass+' a93f2b df6728 ffaa30 ffe28b',1,
  '.........87/........876/..87....566./.876...3.1..87/.566.432.1.8766/3.21..2121..56/.221121111.21/...110010110');
plant('blue_bells','183f40 326856 509264 87b475 b1c877 3d4396 6167c2 8cacf7 d6e6ff',1,
  '......222/...2221.77/...1.2.786/...77.1.55..22/..786.1....77/..55..1.32.786/4..32.121..55/.3221111.21/..110010110');
plant('pink_petals','364638 537143 87a052 c55e81 ec90a8 fbbeca ffe1c4',1,
  '..65...65..55/.543..543.643/.211211121112');
plant('sunflower','203f38 345b39 649343 93b548 c1d567 763524 4a2827 bd5420 eb9223 ffd343 ffed80',1,
  '.....a9..9/....a99899/..aa9555589/...98566559a/..9986655899/...89555898/....899898/..43..21...43/..332.21..332/...221212221/.....12111/......11/......10');
plant('shelf_mushroom','422d47 764366 a55973 d67486 f4a8a0 ffdebb ad7867 eab482',1,
  '..4433/.453233..44/3222110.4532/...76...21100/...60....76');
// UV layout of the bamboo mesh: crown is (0,0,6,8), pole (6,0,4,16),
// and the cross-section (7,1,2,2). All shaft texels must stay opaque.
plant('bamboo','243d35 416636 6f913c 9cb848 d1d566 e0b45a',0,
  '....431321/...4321441/..432.1331/4.32..1321/3221..2442/.21.431001/..12321321/...11.1321/......1321..44/......1321.432/......244232/......1001/..43..1321/...3221321/.....11321/......1321');
plant('cactus','173c38 2b5e46 498552 81ae5b e4d57c d33c60 ff8678',2,
  '......65/.....355/....3221/....23110/....23140.43/.43.23110.21/.21.42110.21/.21.23110221/.2222311110/.01123110/...023110/....23140/....23110/....22110/....11000');
plant('sea_kelp','123c3d 1a5c4b 317d50 5ea252 9bc569',1,
  '......231/......231...43/..43...2133321/..333..22211/...2232111/.....1221/......22143/......21332/43...2221/.3322321/..12221/....221.344/....212332/.....2211/.....123/......231');
plant('torch','47292e 87402a c26a32 f19e30 ffd457 fff1ad 50362f a96337 d4974e',5,
  '...3/..43/.3542/.4553/.2341/.8887/..76/..86/..76/..66');
plant('berry_sprout',grass,3,'......43/..43.432/.432211/...110/....10');
plant('berry_bush','1b3937 2e5840 518646 7fab4e b3d665 e7cb73',1,
  '......43/..43.432.43/..332221432/43.21511211.43/32211122112232/.125221105211/..1111122111/...10101110');
plant('berry_ripe','173335 2d5441 508347 80a44b b7ca59 842b48 bf3453 ed5262 ffa67a',1,
  '.......44/....433287/..43221265.43/.4387211128732/.226511221651/43211122211123/..21218711321/..1122652211/...11121110/...1011101/....01010/.....00');
const stonePalettes={
  field:'313941 4b5658 697575 8d9991 bdc4a5',
  ochre:'573537 86503b ae7248 db995a eec981',
  frost:'314759 486682 67889d 99bcc7 dce9dc'
};
for(const [type,p] of Object.entries(stonePalettes)){
  plant(type+'_pebbles',p,1,'...4443/..4333332/.332222222..43/1221111110.3222/.11000000..110');
}
const buds={
  forestry_sapling:'1e413c 3b673e 629642 a3ca54 d8ec88',
  forestry_sapling_red:'522736 833338 c34632 e7783a f8b45b',
  forestry_sapling_orange:'663531 a54926 db6922 f39833 ffcd64',
  forestry_sapling_yellow:'69502b 99702c d3a729 f1d044 fde888',
  forestry_sapling_cherry:'64364f a14f72 d97e95 f4b0ad ffe1bf',
  forestry_sapling_pale:'30434f 496761 729888 aac0a0 e0e8c5',
  forestry_sapling_pine:'172f36 235247 397654 68a064 a9cf76'
};
for(const [id,p] of Object.entries(buds)){
  const shape=id.endsWith('_pine')?'......43/.....332/....23210/.....21/....32221/...3211110/..332120221/.21001611000/.....76/....6755'
    :id.endsWith('_cherry')?'....44.43/...4323321/..33221110/43.1101.43/3221.76.3221/.1115761100/....576/.....76/.....75/....6555'
    :/_(red|yellow|orange)$/.test(id)?'......4/.....43/.....322.43/..43.211432/..332.6111/.2211576.32/...1116011/.....76/.....75/....6555'
    :'.....43/....4322/....3211..43/..43.10.4332/.3322.61211/.21115761/...1176/.....76/.....75/....6555';
  plant(id,p+' 402731 76472e bf7a44',2,shape);
}

const equipment=new Set([
  'chest_front','chest_back','chest_side','chest_top',
  'crafting_table','crafting_table_front','crafting_table_side',
  'furnace_top','furnace_side','furnace_front',
  'camp_bunk_side','camp_bunk_top','camp_bunk_head_top','camp_bunk_foot_top',
  'camp_bunk_head_side','camp_bunk_foot_side','camp_bunk_head_end','camp_bunk_foot_end',
  'field_pebble_surface','ochre_pebble_surface','frost_pebble_surface'
]);
// Same stained cedar, cold iron and honey brass throughout the workshop.
const wood=palette('40272a 663334 834031 9d5334 b76537 cf8243 f4b85e');
const iron=palette('171f30 2a3641 43555d 718588 b0bcaa e1dab2');
const brass=palette('713929 b05b29 e99538 f3ba56 ffe285');
const quilt=palette('17343e 285358 347473 4e9087 77ada0 b6c8ad');
const linen=palette('7d6956 b99871 e1c297 f6e2ba fff1ce');
function stamp(draw,x,y,rows,colors){
  for(let j=0;j<rows.length;j++){
    const row=rows[j];
    for(let i=0;i<row.length;){
      const c=row[i];
      let end=i+1;
      while(row[end]===c)end++;
      if(c!=='.')draw(colors[parseInt(c,16)],x+i,y+j,end-i);
      i=end;
    }
  }
}
function cedar(r){
  r(wood[2],0,0,16,16);
  for(const [y,w] of [[0,6],[7,4],[12,3]]){
    r(wood[4],0,y,16,w);r(wood[5],0,y,16);
    r(wood[3],0,y+w-1,16);
  }
  r(wood[5],3,2,4);r(wood[3],9,3,4);r(wood[4],6,5,4);
  r(wood[3],0,9,6);r(wood[5],8,8,5);r(wood[4],5,10,5);
  r(wood[5],2,13,4);r(wood[3],11,13,3);
  r(wood[0],0,6,16);r(wood[0],0,15,16);
}
function chest(name,r){
  // In-world lid samples x/y=1..14; the body samples x=1..14, y=1..13.
  cedar(r);
  const lid=name==='chest_top';
  if(lid){
    r(wood[5],1,1,14);r(wood[6],4,1,8);r(wood[1],1,14,14);
    r(wood[4],4,5,8);r(wood[3],4,6,8);r(wood[2],4,10,8);
    r(wood[5],4,11,8);r(wood[4],4,12,8);r(wood[6],6,2,4);
  }else{
    r(wood[6],1,1,14);r(wood[1],1,13,14);r(wood[4],6,12,5);
    r(wood[5],4,7,8);r(wood[6],4,7,2);
  }
  for(const x of [1,12]){
    r(iron[0],x,0,3,16);r(iron[2],x,1,2,lid?14:13);
    r(iron[3],x,1,1,4);r(iron[3],x,8,1,4);
    r(iron[4],x,1,2);r(iron[1],x,5,2);r(iron[1],x,lid?14:13,2);
    if(!lid)r(iron[0],x,6,3);
    for(const y of [3,lid?12:11]){r(brass[0],x+1,y,1,2);r(brass[3],x+1,y);}
  }
  if(name==='chest_front'){
    r(wood[0],5,4,6,6);
    stamp(r,6,4,['3443','4221','3332','3442','2221'],brass);
    r(iron[0],7,6,2);r(iron[0],8,7);r(brass[1],7,7);
  }else if(name==='chest_back'){
    for(const x of [4,10]){r(iron[0],x,4,2,5);r(iron[3],x,4,1,4);r(brass[3],x,5);}
  }else if(name==='chest_side'){
    r(iron[0],5,8,6,2);r(iron[0],5,10,1,2);r(iron[0],10,10,1,2);r(iron[0],6,11,4,2);
    r(brass[3],5,8);r(brass[3],10,8);r(iron[3],6,10,4);
  }
}
function table(name,r){
  cedar(r);
  if(name==='crafting_table'){
    r(wood[1],0,0,16,16);r(wood[5],0,0,16);r(wood[4],0,1,16);
    r(wood[5],0,0,1,16);r(wood[3],14,1,1,14);r(wood[3],1,14,13);
    r(quilt[0],2,2,12,12);r(quilt[1],3,3,10,10);
    for(const n of [5,9]){r(quilt[2],n,3,1,10);r(quilt[2],3,n,10);}
    // Carpenter's square with two engraved notches and a diagonal auger.
    r(brass[3],3,3,1,8);r(brass[3],3,3,8);r(brass[4],3,3,3);
    r(brass[1],6,3);r(brass[1],3,6);
    for(let i=0;i<6;i++){r(iron[0],5+i,11-i,2,2);r(wood[6],5+i,11-i,2);}
    r(iron[2],8,5,3);r(iron[4],9,5,2);r(iron[3],10,6,2);r(iron[4],11,7,1,2);
    for(const x of [1,14])for(const y of [1,14])r(brass[4],x,y);
    return;
  }
  r(wood[6],0,0,16);r(wood[4],0,1,16);r(wood[0],0,2,16);
  r(wood[1],1,3,14,13);r(wood[0],1,13,14,3);r(wood[4],2,12,12);
  for(const x of [0,13]){
    r(wood[2],x,3,3,13);r(wood[4],x,3,2,11);r(wood[5],x,4,1,8);
    r(iron[1],x,13,3,3);r(iron[3],x,13,2);r(brass[3],x+1,14);
  }
  if(name==='crafting_table_front'){
    r(wood[0],3,3,10,6);r(wood[4],4,4,8,4);r(wood[5],4,4,8);
    r(wood[1],6,5,4,2);r(brass[3],6,5,4);r(brass[4],6,5,2);
    r(iron[0],4,9,8,3);r(iron[3],5,10,1,2);r(iron[2],6,10,1,2);
    r(brass[2],9,9,1,3);r(linen[2],10,10,1,2);
  }else{
    r(iron[0],3,5,10,2);r(wood[4],3,6,10);
    r(brass[3],5,4,1,6);r(iron[3],4,9,3,2);r(iron[4],4,9,1,2);
    r(wood[5],9,4,1,7);r(iron[3],8,4,4,2);r(iron[5],8,4,2);r(iron[2],11,6);
  }
}
function stove(name,r){
  r(iron[1],0,0,16,16);r(iron[2],1,1,14,13);
  r(iron[4],0,0,16);r(iron[3],0,1,1,13);r(iron[0],0,14,16,2);
  r(iron[3],1,1,5);r(iron[3],1,2,2);r(iron[1],12,12,3,2);
  if(name==='furnace_top'){
    r(iron[2],1,14,14);r(iron[1],3,2,10,12);r(iron[0],2,3,12,10);
    for(const x of [4,7,10]){r(iron[2],x,3,2,10);r(iron[3],x,4,1,7);}
    for(const y of [2,12]){r(iron[1],3,y,10,2);r(iron[3],3,y,10);}
  }else if(name==='furnace_front'){
    // The warm ember bed sits behind a cold, stepped metal arch.
    r(iron[3],4,2,8,2);r(iron[3],2,4,12,8);r(iron[0],4,3,8,9);r(iron[0],3,5,10,7);
    r(iron[4],6,2,4);r(iron[4],2,4,2);r(iron[1],13,5,1,6);
    r('#301f2a',4,6,8,5);r('#301f2a',5,5,6);
    stamp(r,4,7,['.....1..','..1.12.0','01311221','12342331'],brass);
    r(iron[0],2,11,12);r(iron[3],2,12,12);r(iron[4],3,12,4);
    r(iron[0],5,13,6);
  }else{
    for(const y of [4,7,10]){r(iron[1],3,y-1,10,2);r(iron[0],4,y,8);r(iron[3],3,y+1,10);}
  }
  for(const x of [1,14])for(const y of [1,13])r(brass[2],x,y);
}

function bunk(name,r){
  const head=name.includes('_head_'),end=name.endsWith('_end');
  const legacy=name==='camp_bunk_top'||name==='camp_bunk_side';
  cedar(r);
  if(name.endsWith('_top')){
    // The first row is the headboard. Repeat the seam colors at the two-cell join.
    r(quilt[0],1,0,14,16);r(quilt[2],2,0,12,16);
    r(quilt[4],2,0,1,16);r(quilt[1],13,0,1,16);
    if(head||legacy){
      r(quilt[1],2,0,12,6);r(linen[0],3,1,10,5);
      r(linen[3],3,1,10,4);r(linen[4],4,1,8);r(linen[2],4,4,8);
      r(linen[1],12,2,1,3);r(quilt[4],2,6,12);r(quilt[3],4,7,6);
    }
    const y=head||legacy?9:3;
    stamp(r,5,y,['..33..','.3..3.','3.44.3','.3..3.','..33..'],brass);
    for(const x of [3,12]){r(quilt[4],x,y+2);r(quilt[3],x,y+3);}
    if(!head){r(quilt[4],2,13,12);r(quilt[1],2,14,12);r(brass[2],3,15,10);}
  }else{
    r(wood[0],0,0,16,16);r(quilt[2],0,0,16,7);r(quilt[4],0,0,16);r(quilt[1],0,6,16);
    if(head){
      const x=end?1:0,w=end?14:6;r(linen[3],x,0,w,4);r(linen[1],x,4,w);
      r(linen[4],x+1,0,w-2);
    }else{
      r(quilt[3],0,2,16);for(const x of [2,6,10,14])r(brass[3],x,4);
    }
    r(wood[4],0,7,16,4);r(wood[5],0,7,16);r(wood[1],0,11,16);
    r(wood[3],5,10,6);r(wood[5],9,8,5);
    for(const x of end||legacy?[1,13]:head?[1]:[13]){
      r(wood[3],x,9,2,7);r(wood[5],x,9,1,6);r(brass[4],x+1,9);
    }
  }
}
function pebbleSurface(name,r){
  // Real pebble UVs are the central 2..7 × 1..6 rectangle.
  const p=palette(stonePalettes[name.split('_')[0]]);
  r(p[2],0,0,16,16);r(p[3],0,1,6,2);r(p[1],10,3,6,2);
  r(p[1],0,12,7,3);r(p[3],9,11,7,2);
  stamp(r,4,5,['2333332','3443222','3332211','2222111','2211110','1111000'],p);
}
export function drawAstraFixture(name,ctx){
  const art=stamps.get(name);
  if(!art&&!equipment.has(name))return false;
  ctx.clearRect(0,0,16,16);
  const r=(color,x,y,w=1,h=1)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h);};
  if(art)stamp(r,art.x,art.y,art.rows,art.colors);
  else if(name.startsWith('chest_'))chest(name,r);
  else if(name.startsWith('crafting_table'))table(name,r);
  else if(name.startsWith('camp_bunk_'))bunk(name,r);
  else if(name.startsWith('furnace_'))stove(name,r);
  else pebbleSurface(name,r);
  return true;
}
