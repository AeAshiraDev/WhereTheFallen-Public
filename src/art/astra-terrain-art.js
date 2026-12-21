// Where the Fallen • material atlas. Authored clusters wrap across tile edges.
// Ink 0..4 = cavity / shade / field / light / glint. "." skips; "-" cuts out.
// Patterns are shared where the material has the same grain, not across biomes.
const swatch = ink => ink.split(' ').map(hex=>'#'+hex);
const sheets = new Map();
function tile(id, colors, draw) {
  const ink = swatch(colors), image = Array(256).fill(ink[2]);
  const put = (x,y,c,p=ink) => { image[(x&15)+16*(y&15)] = c==='-' ? null : p[c]; };
  const stamp = (x,y,rows,p=ink) => {
    rows.split('/').forEach((row,j)=>{
      for(let i=0;i<row.length;i++) if(row[i]!=='.') put(x+i,y+j,row[i],p);
    });
  };
  draw({put,stamp,ink,image});
  sheets.set(id,image);
}

// Earth clods: shadow immediately under the overhang, pebbles in their own hue.
const earth = '463133 674536 84593f 9b704d b58a64';
function loam({stamp}) {
  stamp(-3,0,'1333322/123344321/112333211/.11110');
  stamp(6,-2,'..331/3333211/33221001/2111');
  stamp(8,3,'.344/333331/1222111/.1110');
  stamp(2,5,'..333/133322/112211/.110');
  stamp(-3,7,'..331/2333211/122210/011');
  stamp(6,8,'..332/.332211/32110/21');
  stamp(11,11,'..3433/1333321/012211/.01');
  stamp(2,12,'..33/.331/21101');
  stamp(7,13,'111/01');
}
function dirt(t) {
  loam(t);
  const grit=swatch('49363a 766052 af9780');
  t.stamp(6,4,'21/00',grit);t.stamp(11,10,'211/.00',grit);
  t.stamp(0,12,'11/0',grit);
}
tile('dirt',earth,dirt);
tile('mud','302b32 414039 555347 6a6454 908577',t=>{
  loam(t);
  t.stamp(-2,5,'..3311/41111000/.10001');
  t.stamp(6,11,'..44431/31111100/.10001');
  t.stamp(6,1,'33111/.100');
});
tile('podzol','392a27 55362b 765032 916541 c18852',t=>{
  loam(t);
  const needles=swatch('43342f 8f6431 c98c44 daa14f 6b7641');
  t.stamp(1,3,'23..4/.2214/..101',needles);t.stamp(13,7,'..12/.21/10',needles);
  t.stamp(5,9,'...1/444/04..1/...22/..10',needles);t.stamp(10,14,'113/00.22',needles);
});
tile('mycelium','3c3548 55485f 756480 9981a1 bba0b6',t=>{
  loam(t);
  t.stamp(-2,5,'...4/..4/3333..34/..3433/...3/...33');
  t.stamp(7,-1,'..3/..34/...3/...3334/..4/33');
  t.stamp(10,10,'....4/.333/4.33/....334');
});
tile('tilled_soil','38272a 513629 664631 865939 aa774b',({put,stamp})=>{
  for(let x=0;x<16;x++)for(let y=0;y<16;y++)put(x,y,[0,3,2,1][y&3]);
  stamp(1,0,'..11/3443/.33');stamp(6,4,'1...1/34443/.223');
  stamp(12,8,'111/34433/.33');stamp(4,12,'..1/4433/.32');
  stamp(12,2,'110');stamp(2,6,'311');stamp(7,10,'110');stamp(1,14,'11');
});

const turf='354f35 4f713d 658841 80a14d a3b85e';
function grass(t){
  t.stamp(-2,1,'...3.33/.333331/331211/.110');
  t.stamp(6,-1,'..31/331333/21111/..10');
  t.stamp(11,2,'3.43/333/.111');
  t.stamp(5,4,'.3.33/333332/21110/.1');
  t.stamp(1,6,'43.3/.332/110');
  t.stamp(10,7,'..33.33/3343322/11111/.01');
  t.stamp(-2,10,'..3.33/133332/1101');
  t.stamp(5,10,'3.43/3322/110');
  t.stamp(8,13,'.33.3/34433/2111');
  t.stamp(2,14,'33/11');
}
tile('grass_block_top',turf,grass);
tile('moss_block','263f36 38563c 517043 75914d a8b763',t=>{
  grass(t);
  t.stamp(1,3,'..44/34433/33311/2101');
  t.stamp(8,7,'.34/34333/332/11');
  t.stamp(13,13,'343/3331/.11');
  t.stamp(5,11,'.1/010/100');
});
// The overlay and side share the original alpha footprint down to each blade.
for(const id of ['grass_block_side','grass_block_side_overlay']){
  tile(id,earth,t=>{
    const mask=id.endsWith('_overlay'),greens=swatch(turf);
    if(mask)t.image.fill(null);else dirt(t);
    const ridge=[4,3,3,5,5,4,4,3,3,2,3,4,4,5,3,4];
    const tops=['3343323343332343','2332233332123322','1221221220122221','100231122.013320','0..1100....010.0','...00........0..'];
    for(let x=0;x<16;x++){
      const edge=ridge[x];
      if(!mask)t.put(x,edge+1,0);
      for(let y=0;y<=edge;y++){
        const c=tops[y][x];
        t.put(x,y,y===edge?0:c==='.'?1:c,greens);
      }
    }
  });
}

function wind({stamp}){
  stamp(-2,1,'...333/333333333/2222111/.11');
  stamp(8,4,'...333/34433333/22111');
  stamp(2,7,'..3333/3333322/.1111');
  stamp(10,10,'.....333/..333333/33222/111');
  stamp(4,13,'...33/34333/211');
  stamp(12,0,'11');stamp(2,4,'43');stamp(8,10,'11');
}
tile('sand','b09572 c7ad81 d9c18e e5d09f f8e5bb',wind);
tile('red_sand','8a4435 a95738 c87446 d88a55 ebaa6b',t=>{
  wind(t);t.stamp(10,13,'110/11');t.stamp(5,5,'001/11');t.stamp(13,6,'344/31');
});
tile('snow_block','9aafb9 afc8d5 cddfe5 e1edf0 fcf9eb',t=>{
  wind(t);t.stamp(3,2,'..3444/333344/3333');t.stamp(13,9,'...344/33333/333');
});
function shingle({stamp}){
  stamp(-1,-1,'.333/.44331/332221/11211/.101');
  stamp(6,1,'.3433/33221/1210/.00');
  stamp(11,3,'.33/3431/121/.00');
  stamp(3,5,'.3433/3333321/1222211/.1110');
  stamp(-2,6,'341/3211/110');
  stamp(9,9,'.333/344331/332221/11210/.00');
  stamp(3,11,'343/3211/110');stamp(14,12,'43/31/00');
  stamp(7,14,'33/10');stamp(12,-1,'31/10');
}
tile('gravel','424044 555559 747472 91918b b0ab9b',shingle);
tile('granite','633c40 86544e 9f6d60 b98872 dab39a',t=>{
  shingle(t);
  const mica=swatch('53363e 745057 b9836c f0d1b5');
  t.stamp(4,2,'.10/11',mica);t.stamp(12,2,'333/13',mica);t.stamp(6,9,'110/01',mica);
  t.stamp(13,13,'31/33',mica);t.stamp(0,8,'10/01',mica);
});

// Cleavage planes carry through both ore types, so a vein sits inside the rock.
const rock='454951 565e64 687377 778387 939d98';
function bedrock({stamp}){
  stamp(-3,-1,'..333333/33333222/322211/111');
  stamp(6,1,'...343/..333332/3332221/211111/100');
  stamp(0,5,'...333/333332/2211/11');
  stamp(11,5,'..11/1110/01');
  stamp(7,8,'.333333/33333222/22221111/1110');
  stamp(-1,10,'..3433/.33322/33211/110');
  stamp(10,13,'...33/333332/111');
  stamp(5,14,'11/0');
}
tile('stone',rock,bedrock);
tile('coal_ore',rock,t=>{
  bedrock(t);
  const jet=swatch('161a25 242832 303641 434c54 6c7681');
  t.stamp(1,1,'..433/332211/210001/11000/.000',jet);
  t.stamp(9,5,'...34/.33221/321111/10001/000',jet);
  t.stamp(3,10,'..43/33221/21101/1000',jet);
  t.stamp(12,13,'32/10',jet);t.stamp(14,1,'31/0',jet);
});
tile('iron_ore',rock,t=>{
  bedrock(t);
  const ore=swatch('51393a 895038 c17b47 e79d5a ffdb90');
  // Glints coincide with all six points in the stock iron emissive mask.
  t.stamp(2,1,'..3421/.33421/022211/1100',ore);
  t.stamp(10,7,'..331/.2421/13411/0210/00',ore);
  t.stamp(2,10,'...32/..34221/023431/11210/.00',ore);
  t.stamp(1,6,'32/10',ore);t.stamp(9,3,'32/11',ore);
});
function seam({stamp}){
  stamp(-3,0,'.111100/033333321/332222111');
  stamp(5,-1,'..33333/333322222/21111111/10000');
  stamp(2,4,'1111/0000111/4433300/3333333');
  stamp(10,4,'1111100/0011333/333333');
  stamp(7,8,'...33333/333222221/111111000/0000333');
  stamp(-4,10,'.....3333/3333332211/2211111000/1100003333');
  stamp(6,14,'111/01');
}
tile('deep_rock','20242f 303741 424d56 586169 737e80',seam);
tile('cobblestone','31373c 485053 657076 7e8b89 99a49b',({stamp})=>{
  // Uneven dry-laid fieldstone, deliberately no continuous mortar rows.
  stamp(0,0,
    '2210044333210222/1100322222100122/0003222222110011/4430211111003400/'+
    '3221000000332223/2221044330022222/2110322222011122/1003222222100001/'+
    '0043222110044330/3211111003222223/2210000022222112/1104343302111100/'+
    '0033222210000033/4322222210340322/3211111003222222/2210000342222222');
});
tile('blackstone','14181e 1c212b 2a303a 383e48 51565e',t=>{
  bedrock(t);
  t.stamp(0,2,'111/00011/...00');t.stamp(12,9,'..1/.10/001/1');
  t.stamp(3,11,'..43/331/11');
});
tile('obsidian','100f1e 1c1930 28213c 43305b 805285',({stamp})=>{
  stamp(0,0,
    '1102331100012333/1123310001223331/0234100022333100/2341001222311001/'+
    '3310012221100023/1100122110000233/0001111000012331/0011332000122411/'+
    '0133321112224100/2333211113311001/2321100133100012/2110001331000122/'+
    '1000013421001222/0000133211122221/0002332111223311/0012311002234110');
});
tile('vent_chimney','191d25 2d3038 414249 9d563b ff9849',t=>{
  seam(t);
  t.stamp(1,2,'11111/00031/11000');
  t.stamp(10,5,'1000/3400/01');t.stamp(0,12,'00341/000');
  t.stamp(7,8,'.1/10/0');
});
tile('magma_block','2d212a 473035 75322c cc4820 ff9e30',({stamp})=>{
  stamp(0,0,
    '0002311111123000/1023110000112301/1232100000012311/1321000000002331/'+
    '2331000011111233/3113222211123422/2001234433323100/1000123211123100/'+
    '0000123100002310/0000132100012331/0002321000013211/1223310000232100/'+
    '3331221111332100/2110123333212333/1000123211111232/0001231100011230');
});
tile('lava','bb301b e74419 fa6814 ff9e1c ffe56a',({stamp})=>{
  stamp(0,0,
    '2111233343322222/2112233443321112/2223333332211112/3333332222110223/'+
    '4332222111101234/3322111000122333/3211011122233333/2211122333443322/'+
    '2222333344332222/2333333333221112/3333322222111123/4332211122112234/'+
    '3322110123333333/3211111233332223/2211123333321112/2111223333211112');
});
function polyps(t) {
  for(const [x,y] of [[-2,-2],[6,0],[1,5],[10,7],[4,12]]){
    t.stamp(x,y,'.3443/430033/301103/221122/.1100');
  }
  t.stamp(8,7,'43/10');t.stamp(10,14,'33/01');
  t.stamp(15,4,'34/11');
}
tile('reef_coral_pink','57293a 873b56 b9546a e58281 ffb499',polyps);
tile('reef_coral_teal','143b43 215a5a 368e81 5cc5a1 b4e5c1',t=>{
  polyps(t);t.stamp(5,4,'...3/..34/13');t.stamp(11,11,'..4/33/3');
});
tile('mushroom_cap','612e3b 94434a bb5c52 d37962 f2ceb0',t=>{
  loam(t);t.stamp(1,2,'.444/4444/.443');t.stamp(10,5,'44/43');
  t.stamp(6,10,'.44/444/44');t.stamp(14,13,'444/443');
});
tile('mushroom_stem','66516a 967e89 b7a19e d8c2b1 f4dfc2',({stamp})=>{
  stamp(0,0,'31.33.1..43.1.33/31.33.11.33.1.3/3.33..11.33.1.3/3.33...1..3.11');
  stamp(0,4,'..31.3.1....11/..11.3...31..1/..11.3..331..1/..1..3..31..1.3');
  stamp(0,8,'.31.43..31..1.33/.31.33..1..11.33/.31.33..1..11.3/.31..3..1..1..3');
  stamp(0,12,'.11..3.1..31...3/311..3.1..31...3/31..33.1..31...3/31..3..1.33.1..3');
});

// Heartwood is warmer than the live bark. Each specimen has a characteristic
// scar, so the ends still read differently with tinted lighting.
const timber = {
  oak:      ['392b29 533a2b 745136 92633b b1804e','46312a 765031 a47745 c6955a e2b571'],
  poplar:   ['554638 776144 957e58 b8a26e d7bc83','5b4735 907049 b58f5d dbb97d efd79a'],
  pine:     ['29272a 3e332e 574438 705746 956f4e','362927 654436 8c6043 ab7951 d89b64'],
  birch:    ['363238 665c56 b5aa96 dccfb8 f2e6cf','534744 997659 c3a475 d8ba8b f5daac'],
  cherry:   ['382534 562e40 794258 955d69 bd7a84','462936 8b5050 b9766a de9b80 fac695'],
  pale_oak: ['364240 4c615e 70827a 8d9e91 b9c6ae','384947 728175 9aab8f bbc4a3 e2e2bf'],
  acacia:   ['393139 524545 705853 896a5d b7825e','46302c 975136 bf6c41 df905c f5b679'],
  jungle:   ['2c3229 464c36 636744 838153 a19964','33362c 78613e a67e4b cfa061 e1c285'],
  dark_oak: ['261c26 392429 4e312c 704633 865937','2a1e23 56332a 744634 97613d b78051'],
  mangrove: ['37232d 572f35 763f38 9c5341 c47a56','3a2530 724139 a45a44 c67856 e7a670'],
};
function bark(t,id){
  const {stamp}=t;
  if(id==='birch'){
    stamp(0,0,
      '3223332333233233/3223332332222333/3333433321112333/2211233333002232/'+
      '1100023333322221/2233323333333322/2332333334423232/3332333212233233/'+
      '3322333210033333/3332333322232112/3433333333322002/3333312233333223/'+
      '2221000132233233/2333322222333333/3334333333333443/3223332333233233');
    return;
  }
  if(['poplar','pale_oak','pine'].includes(id)){
    stamp(0,0,
      '2313220133211321/2313220132211321/2313211232211321/2303211322311221/'+
      '2303211323310221/2312211323210231/3211211323210231/3211230323210231/'+
      '3311230323111331/3211230132111321/3211220132231321/3213221132231321/'+
      '2313221133211321/2313221133211321/2313220133211321/2313220133211321');
  }else if(['mangrove','dark_oak','jungle'].includes(id)){
    stamp(0,0,
      '2321113223102231/3210013322102231/3210233221102331/3102322211113321/'+
      '3102321101233211/3113211002332102/1133210123221002/1232110233210133/'+
      '2321002332210132/3211123322101321/3210232221101321/3101322211013321/'+
      '3113322210133221/3113221101332211/3211322102321113/2311322112321113');
  }else{
    stamp(0,0,
      '3221033211232122/3221033211232112/3221033211322112/3221133210322113/'+
      '3211132210322113/3211132210332103/2111232110332103/2112322111322103/'+
      '3213321011322102/3213321013221102/3213221013221133/3213211133221033/'+
      '3221101332211032/3221103322111322/3221033221122322/3221033211232122');
  }
  const scars={
    oak:[3,4,'..3/.344/33113/31001/21001/3211/.31'],
    poplar:[8,10,'13/341/102/01'],
    pine:[2,8,'..1/.31/301/01/0/1'],
    pale_oak:[9,1,'.44/4422/2100/322/3'],
    cherry:[8,7,'..33/.344/3311/21001/3211/.33'],
    acacia:[1,10,'..331/334421/110011/011/3'],
    jungle:[11,4,'..44/341/31/110/210/11'],
    dark_oak:[6,6,'..31/.331/31001/01001/101/.1'],
    mangrove:[3,8,'..33/231/310/100/.11'],
  };
  stamp(...scars[id]);
  if(id==='jungle'||id==='pale_oak'){
    const lichen=swatch(id==='jungle'?'293b31 415537 788648 a8ad5b':'475a57 65796c 94a68a bcca93');
    stamp(0,2,'.22/23221/111/.01',lichen);stamp(10,12,'..3/1221/011',lichen);
  }
}
const crossgrain =
 '0001010000100010/0133334443333310/0332211111223330/0321133333112330/'+
 '0321334443311230/0321321112331230/0421321331231230/0421321011231230/'+
 '0421321101231230/0321322333231230/0321133333321230/0332112222112330/'+
 '0333211111123330/0133333443333310/0013343333333100/0100001000010000';
const splits={
 oak:[9,0,'0/1/1/.1'],poplar:[0,11,'01/..11'],pine:[12,11,'1/.1/.10/..0'],
 birch:[1,3,'01/.11/..1'],cherry:[8,12,'1/11/0/0'],pale_oak:[12,4,'..10/.1/1'],
 acacia:[0,9,'011/.1/..1'],jungle:[3,12,'.11/.1/0/0'],dark_oak:[10,0,'0/0/01/..1'],
 mangrove:[12,8,'..10/.11/1'],
};
for(const [id,[side,end]] of Object.entries(timber)){
  tile(id+'_log',side,t=>bark(t,id));
  tile(id+'_log_top',end,({stamp})=>{stamp(0,0,crossgrain);stamp(...splits[id]);});
}
const boards={
  oak:['563623 845233 a27145 bf905b d8aa6b',[5,13,2,10]],
  poplar:['826444 a5855c c4a16c dabe87 ead5a7',[2,10,6,14]],
  pine:['443228 5d4332 79583e 95704d b28b60',[10,3,12,6]],
};
for(const [id,[colors,joints]] of Object.entries(boards)){
  tile(id+'_planks',colors,({stamp,put})=>{
    joints.forEach((x,row)=>{
      const y=row*4;
      stamp(0,y,'3333333333333333/2222222222222222/2222222222222222/0000000000000000');
      stamp(x,y,'04/03/01');
      stamp(x+3,y+1,row%2?'3333..111':'111..33333');
      stamp(x+9,y+2,row===2?'11122':'1111');
      put(x-1,y+2,1);
    });
    stamp(joints[1]+6,4,'34433/31113/2112');
  });
}

// Branches run through shadow. Keep the negative spaces in clusters rather
// than punching a random checkerboard through the canopy.
const canopy={
  oak:'243934 355337 4e703a 6e9146 95b058',
  red_poplar:'532739 7c2f34 a43f37 ce5943 e98855',
  orange_poplar:'62352c 8e452b b85e31 d9843f eeb45c',
  yellow_poplar:'624c2b 886628 b49838 d8b747 eed56c',
  pine:'1a3332 274940 38634e 507f61 78a379',
  birch:'314137 4a623d 718948 94a956 b9c96c',
  cherry:'64344e 8e4966 b26583 d9899b f6c3bb',
  pale_oak:'313f42 485e59 647e72 8fa48c bac5a5',
  acacia:'36432c 505e34 717e3d 98a049 bcc361',
  jungle:'193c35 22553b 31764b 4e9454 86b75b',
  dark_oak:'1d342f 294438 3b5a3a 557345 748e53',
  mangrove:'1e3b36 30503c 476e48 608b57 89ac68',
};
const sprays={
  broad:'..34./.3433/32321/2211/110--/0.--',
  fan:'.4..3/33.33/23331/.2210/.1--',
  narrow:'...4/..33/.332/3210/210-/1--',
  lace:'..33/34321/2110/10--/.--',
  heart:'.3.43/33333/12321/.121-/.01--',
  needle:'..3/.431/.2303/32132/11021/01-10/.-.-',
};
function leaves(id,{stamp,image}){
  image.fill(swatch(canopy[id])[1]);
  const sprig=(x,y,kind)=>stamp(x,y,sprays[kind]);
  if(id==='pine'){
    for(const [x,y] of [[-1,-1],[4,3],[9,0],[13,5],[1,8],[6,11],[10,8]])sprig(x,y,'needle');
    stamp(7,6,'3./23/10/--');stamp(14,12,'4/31/1');
  }else if(id.endsWith('_poplar')){
    const [x,y]=id==='red_poplar'?[0,1]:id==='orange_poplar'?[2,4]:[4,0];
    for(const [a,b,k] of [[-1,0,'heart'],[5,1,'narrow'],[10,-1,'heart'],[2,5,'heart'],[8,5,'fan'],[13,6,'narrow'],[0,10,'narrow'],[5,11,'heart'],[11,11,'fan']])sprig(a+x,b+y,k);
    stamp(x+5,y+4,'..4/33/1');
  }else if(['mangrove','jungle','acacia'].includes(id)){
    const d=id==='jungle'?3:id==='acacia'?7:0;
    for(const [x,y] of [[1,-2],[6,1],[11,2],[2,4],[7,7],[-2,7],[4,11],[10,12]])sprig(x+d,y,'narrow');
    sprig(12+d,11,'fan');sprig(14+d,-1,'broad');
    stamp(d+5,10,'431/210');stamp(d+10,0,'---/.-');
  }else{
    const [x,y]=({oak:[0,0],birch:[4,3],pale_oak:[3,8],dark_oak:[8,1],cherry:[1,6]})[id];
    for(const [a,b,k] of [[-1,0,'broad'],[4,3,'lace'],[8,-1,'fan'],[12,3,'broad'],[0,7,'lace'],[7,7,'broad'],[3,11,'fan'],[11,11,'lace']])sprig(x+a,y+b,k);
    stamp(x+4,y+1,'31/10-');stamp(x+6,y+9,'34/12');stamp(x+14,y+10,'33/1-');
    if(id==='cherry'){
      const petals=swatch('773f5c b45473 e3808f ffc4bf ffe7cb');
      stamp(3,3,'.34/3433/312/1',petals);stamp(11,9,'343/32/1',petals);
      stamp(15,14,'43/23',petals);
    }
    if(id==='birch')stamp(4,11,'34/32/1');
  }
}
for(const [id,ink] of Object.entries(canopy))tile(id+'_leaves',ink,t=>leaves(id,t));

export function drawAstraTerrain(name,ctx){
  const data=sheets.get(name);
  if(!data)return false;
  ctx.clearRect(0,0,16,16);
  for(let y=0;y<16;y++)for(let x=0;x<16;){
    const color=data[y*16+x],start=x++;
    while(x<16&&data[y*16+x]===color)x++;
    if(color){ctx.fillStyle=color;ctx.fillRect(start,y,x-start,1);}
  }
  return true;
}
