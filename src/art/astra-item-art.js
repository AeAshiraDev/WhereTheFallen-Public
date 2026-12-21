// Where the Fallen • field equipment
// Each pattern is painted on the original 16×16 grid, top to bottom. A dot
// leaves the layer underneath intact. Tools, hand meshes, drops and workshop
// templates all read the same finished rows. No scene or browser dependencies.
const colors = Object.freeze({
  // Ink, leather, peeled wood and old brass.
  '#':'#181724', K:'#2b2030', a:'#503039', b:'#784134', c:'#af6540',
  d:'#d99250', e:'#f6c77c', g:'#ad572e', G:'#e3912d', Y:'#ffd05c', W:'#fff2b1',
  // Slate/flint, forged blue steel, and oxide.
  s:'#423748', t:'#67586a', u:'#988488', v:'#c7b6a3', w:'#eee0c2',
  1:'#26374d', 2:'#43617a', 3:'#7599b0', 4:'#b8dbe1', 5:'#f0ffff',
  T:'#163c4c', i:'#22636b', j:'#35aea5', k:'#72e5cb', x:'#d2ffea',
  // Coals, water, crystal, leaf and fruit.
  A:'#8c2b37', B:'#d63d25', C:'#fd7420', D:'#ffb32c',
  h:'#214275', m:'#287fc7', n:'#4fc5f2', o:'#a6f1ff',
  p:'#412653', q:'#733e92', r:'#b667d6', z:'#e7b3ef',
  H:'#25433f', I:'#427341', J:'#7ca748', L:'#c6db69',
  R:'#7f2149', S:'#c33458', U:'#f65f63', V:'#ffaca0',
});

const sprites = new Map();
const profiles = new Map();
function sprite(id,layers,handle=null){
  const pixels=Array.from({length:16},()=>Array(16).fill('.'));
  // The last flag marks single-pixel threads that do not need a heavy outline.
  const thread=new Set();
  for(const [u,v,art,hairline=false] of layers){
    const rows=art.split('/');
    for(let j=0;j<rows.length;j++)for(let i=0;i<rows[j].length;i++){
      const ink=rows[j][i],x=u+i,y=v+j;
      if(ink==='.')continue;
      if(!Object.hasOwn(colors,ink)||x<0||x>15||y<0||y>15)throw Error('Bad item pixel: '+id+' '+x+','+y+' '+ink);
      pixels[y][x]=ink;
      if(hairline)thread.add(y*16+x);
    }
  }
  const solid=(x,y)=>pixels[y]?.[x]!==undefined&&pixels[y][x]!=='.'&&!thread.has(y*16+x);
  const rows=pixels.map((row,y)=>row.map((c,x)=>c!=='.'?c:
    solid(x-1,y)||solid(x+1,y)||solid(x,y-1)||solid(x,y+1)?'#':'.').join(''));
  sprites.set(id,rows);
  if(handle){
    const [x,y,upright=false]=handle;
    profiles.set(id,{rows,colors,grip:[x,y],upright,sword:id.endsWith('_sword')});
  }
}

// Where the player's palm meets each sprite is part of its silhouette. Most
// diagonals share an ash stave, but never share a tool head across tiers.
const stave=[1,4,
  '.........da/'+
  '........dba/'+
  '.......dba/'+
  '......cba/'+
  '.....cba/'+
  '....dba/'+
  '...dba/'+
  '..cba/'+
  '.ebK/'+
  'cbK/'+
  'ba'];
const shaft=[8,1,'db/db/ca/db/da/db/cb/db/db/ca/db/ca/ba/ca'];
const leather=[1,11,'..ba/.abK/dgK/ba'];
const brass=[1,11,'..ba/.gbK/YaK/ga'];
const axeGrip=[9,13,true],lowGrip=[3,13],swordGrip=[4,13];

// Hewn wedge, lashed flint and a recurved edge with a counterweight.
sprite('wooden_axe',[shaft,[2,2,
  '.ed...../eedcccda./eddbabdbb/edccbbcab/ddcbbbdb./dcbba.ca./cba/ba'],
  [7,3,'vud/vuv/ttb'],[8,12,'dc/ba']],axeGrip);
sprite('stone_axe',[shaft,[1,1,
  '..vv...../.vwuvv..../wuvtuuuvttt/vvutttttsut/vuuttusttus/.utusttss../vutts....../vts/us'],
  [7,3,'deec/ucbd/ddcb/baab'],[8,11,'vu/ba/cb']],axeGrip);
sprite('iron_axe',[shaft,[1,1,
  '5............./45...23...23../4544333444322./5443332133221./5432221132111./4322112.12.../43211/431./42/3'],
  [7,2,'3Gg2/4Ye3/2gc2/1ba1'],[8,7,'21/gb'],[8,11,'Yg/ba/da/21']],axeGrip);

// Arc, knapped ridge and split-peen profiles. The top edge catches the light.
sprite('wooden_pickaxe',[stave,[3,2,
  'eedddcc/ddccdcdcb/..baabaadc/......badc/........bc/.........cb/.........db/..........b'],
  [8,3,'vd./uvd/.tu']],lowGrip);
sprite('stone_pickaxe',[stave,leather,[2,1,
  '.vuu..../wvvvvuu./ututusuvu../ss..sssutv../........tvu./........stuv/.........suu/..........st/...........u/...........s'],
  [8,3,'ued./buvd/.bcu/..ba']],lowGrip);
sprite('iron_pickaxe',[stave,brass,[1,1,
  '...445443/..54333332./43222112233./1......11243/..........24/...........23/...........13/............3/............3/............2/............1'],
  [8,2,'.34./2Yg2/3g13/.212'],[6,7,'g2/.b']],lowGrip);

sprite('wooden_shovel',[stave,[7,1,
  '....edd/..eeddb/.eddccb/.dccbbb/dcbbaba/ccbaab./babb.../ba'],[7,6,'ub./.vu/.ab']],lowGrip);
sprite('stone_shovel',[stave,leather,[7,1,
  '....vv/..vwvtu/.vvvutuu/.vtututu/vutussts/utussut./stttu../.sss'],[6,6,'vd../.uvd/..uc']],lowGrip);
sprite('iron_shovel',[stave,brass,[7,1,
  '.....55/...5444/..54434/.544324/4433213/322124./21223../.112'],[6,6,'G2../.Y31/..g2']],lowGrip);
sprite('wooden_hoe',[[6,2,'dc/dc/db/da/ca/db/cb/db/db/ca/db/ba/ca'],
  [3,1,'...ed/...db/deeddccccc./dcbbbbbbbdc/ba.....aabc/.........bc/..........b'],
  [5,3,'wec/uvb/ttb'],[6,12,'tb/ca']],[7,13,true]);

// The hilts retain the diagonal palm anchor used by the swing animation.
const hilt=[2,10,'....ba/...cb/..ca/.ca/da'];
sprite('wooden_sword',[hilt,[5,1,
  '.......dd/......edb/.....edcb/....edcb/...ddcb/..ddcb/.ddcb/edca/dca'],
  [3,7,'db/.db/..ec/..bcdb/....bdc/......b'],[1,13,'.dc/bba']],swordGrip);
sprite('stone_sword',[hilt,[5,1,
  '......vuv/.....vvtt/....uutss/...vvuts/..vvus./.vutus/.utus./vuts/ts'],
  [3,7,'u./tv/..vu/..tdvu/....sut/......s'],[5,9,'de/ub'],[1,13,'.vu/tsu']],swordGrip);
sprite('iron_sword',[hilt,[5,1,
  '........45/.......543/......5431/.....5431/....5431/...5431/..5431/.5431/431'],
  [3,7,'Y2./g42/.g32/..2gGg2/....13gG/......2Y'],[5,9,'Yg/kG'],[1,13,'.4G/2g3']],swordGrip);

// Thread is a single texel at x=12. The bow rig bends that part of the mesh.
sprite('bow',[[12,1,'v/v/v/v/v/v/v/v/v/v/v/v/v/v',true],
  [3,1,'......dGY/....ddca/...ecb/..dcb/.dc/ca/aK/aK/ca/.dc/..dcb/...ecb/....ddca/......dGY'],
  [3,5,'.Ga/Yg/ba/ca/Yg/.Ga']],[4.5,8,true]);
sprite('crossbow',[[1,7,'vuv........vuv/..vuv....vuv../....vvuuvv',true],
  [6,1,'.43/.32/.21/3YY2/2dd1/.ca/.ca/.21/.Yg/.ba/.ca/.ca/3db1/2Gb1'],
  [1,2,'....eddcce/..eddbaabbde/.Gcb......bcG/4gb........bg4/3a..........a3'],
  [7,3,'52/31/21']],[8,12,true]);
sprite('shield',[[2,1,
  '..45555443/.4322111223/42Gdcccbg232/41cbb22bbc22/41c223321c22/31b24Y43ba21/31b23G32ba21/21a12221aa21/.2abbaaabb1/.32cbbabb21/..32caba21/...321121/....3221/.....21']],[8,8,true]);
// These exact swatches are also sampled on the in-world arrow's 3D model.
sprite('arrow',[[2,1,'..........445/.........3431/........2321/.........21/.......dc/......db/.....db/....db/...db/..db/.db/db/ba'],
  [1,10,'54./453/..3a4/...344/....23'],[7,8,'d']]);
sprite('spear',[stave,brass,[8,1,'.....45/....543/...5432/..5431/..321/.Gg/g2'],[7,5,'Gg/.Gg/.b2']],lowGrip);
sprite('trident',[stave,brass,[5,1,
  '....k....5/...xj...5j/..kj...4j/.kj...4j/.i...4j...x/.ij.3j...kj/..ikj...kj/...Gji.3j/....ijjj'],
  [7,6,'Yg/.g1']],lowGrip);
sprite('mace',[stave,brass,[6,1,
  '...3443/..534423/.32112234/521iik223/421ikj123/232111232/.3122331/..2Gg2/...11'],
  [9,4,'xj/ji']],lowGrip);
sprite('shears',[[1,1,
  '.5..........5/.45........43/..45......43/..343....432/...343..431/....333331/.....2Yg1/...ag2112ga/...gc....dg/..Gb.a..a.bG/.da..d..d..ad/.cG..G..G..Gc/..Gdad..dadG/...ba....ab']]);

// Iron expedition set. One lamp-shaped clasp connects the pieces.
sprite('iron_helmet',[[2,2,
  '...444433/...5433322/.4533322221/453322212211/433221111121/3Yg444443gY2/3211.21.1121/32...21...21/32........21/.2........1'],
  [7,1,'4G/3Y/3G/3g']]);
sprite('iron_chestplate',[[1,2,
  '..34......42./.5431....1342/543331..133222/43443322333321/33224444332211/211334GG322111/..1434Yg3221/..1334332221/..1322332211/..1gGgeGgGb1/..1233322211/...12211221'],
  [7,6,'jT/kj/iT']]);
sprite('iron_leggings',[[2,2,
  '.3444443332/.2gbbYYbbb1/.3433Gg3321/.4322211221/.4321..1321/.3321..1221/.3Gg1..1Gg1/.5431..3431/.331...2321/.221....211/.321....221/.11......11']]);
sprite('iron_boots',[[1,3,
  '..4443..4433/..3Gg1..3Gg1/..4211..3211/..4311..3211/..2211..2211/.44321..32232/543322..332222/432211..322211/211111..111111/11..11..11..11']]);

// A shared steel pail, with a different fill line, reflection and spill.
const pail=[1,1,
  '....443333/..431....12/.42........2/.2..........1/34444444443332/43221111111221/3G4444444433g1/.453332222221/.433332221111/.333332211121/..3333221121/..2332221111/...23322211/....222111'];
sprite('bucket',[pail,[3,6,'2111111122'],[4,8,'43/43/3']]);
sprite('water_bucket',[pail,[3,5,'....o.n.../mnonmnomnm/hmmnhmmhmm'],[5,8,'n./m./n./h'],[10,8,'m/h']]);
sprite('lava_bucket',[pail,[3,5,'..Y.C..D../BWDYYCDWDB/CYCBBCYCCB'],[4,8,'DC/B./C.'],[10,8,'CY/BD/.C/.B']]);

// Prospecting. Broken seams mark stone; amber end grain marks charcoal.
sprite('coal',[[2,3,
  '....2332/..2332321/.243221121/.3122211121/131122133221/121111211211/112321111111/.1222111211/..11111111/...111111']]);
sprite('charcoal',[[2,3,
  '....tcK/...uaKa/..staKs/..tssKt...sb/.saKKt..staK/saaKt..suaK/sbsK..tssK/KsK..tsaK/....sbaK/....aKK']]);
sprite('raw_iron',[[2,2,
  '....ec/...eddb/..evdba../..vdcbt.ce/.utcab.ecdb/vuta.tcdcbbs/udbvtdbcbats/tcbttbacass/.abbtsssst/..ss..sst']]);
sprite('iron_ingot',[[1,4,
  '....54444443/...5433344322/..543334433222/.5444444443322/4333333333221/322222222211/2111111111']]);
sprite('echo_shard',[[3,1,
  '......x/.....xk/....xkj/...xkkj/..xkjij/.xkjTij./xkjTijji/kjiijki/jiijkiT/ijjkiT/iikiT/.iT']]);
sprite('fractured_shard',[[2,1,
  '........z../.......xzr/......xzrqr/.....kzzrq/....kzrqq/.....qpp...r/...rr....zr/..zrrp..rq/.zrrq...p/xzrqqp/kqrqp./irpp/.pp']]);

sprite('stick',[[2,2,
  '.........ed/........dc/.....d.cba/.....cdb/.....db/....db/...dba/..dbab/..cb/.dba/edb/ba']]);
sprite('leaf_fiber',[[2,2,
  '.......J.L./......LJJI/..J..LJII/.LJ.LJII.J/.JIJIHIJJL/..JIHIIJH/..ecbIHH/.IJdecb/JIIHdc/JHI.II/IH...H']]);
sprite('wildberry',[[2,1,
  '.....b..JJ./..LJ.c.LJI/..ILJbJIH/....IbH.../..UU.I.SU./.UVUS.UVUS./.USSR.SSSR./.SSRR.SSRR./..RR.SUUR../....UVUSS../....USSSR../....SSRR.../.....RR']]);
sprite('berry_seed',[[2,3,'.......e/......ec/...I..dc/.e.JJ.ba/ed.IL./cb..H....e/ba...e..ed/....ed..cb/....cb..ba/....ba']]);

// Wayfinding. The coin has a luminous portal and the selector a hollow reticle.
sprite('warp_coin',[[1,1,
  '....eYYYYG/...YWYYGggg/..eYgcccccgG/.YYcTTiiiicgG/WYcTikkkkiTcgG/eGcikxTTkjTbgG/eGcijTjjjjTbgG/dGcijTijjiTbgG/dGciikTTiiTbgG/cGcbijkkjTbggb/.gGcTTTTTbcgb/..gGgggggggb/...cGggggcb/....ccbbbc']]);
sprite('rig_selector',[[1,7,
  '......3i/.....432/....43T/...g32/..Ggi/.Ygi/kgT/ji'],
  [7,1,'xkk..kkx/k......k/j..kk..j/..kjjk../..kjjk../j..kk..j/k......k/xkk..kkx',true],
  [9,3,'..k/.xj/ji']]);

export const astraItemArtNames=Object.freeze([...sprites.keys()]);
export const astraEquipmentProfile=id=>profiles.get(id)??null;
export function drawAstraItem(id,ctx){
  const rows=sprites.get(id);
  if(!rows)return false;
  for(let y=0;y<16;y++){
    const row=rows[y];
    for(let x=0;x<16;){
      const code=row[x],start=x++;
      while(x<16&&row[x]===code)x++;
      if(code==='.')continue;
      ctx.fillStyle=colors[code];
      ctx.fillRect(start,y,x-start,1);
    }
  }
  return true;
}
