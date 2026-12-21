// Shared palette for luminous blocks, their baked bounce, and floating wisps.
export const CAVE_LIGHT_COLORS=Object.freeze({
  witchglass_violet:{name:'Violet Witchglass',ink:'#241928',edge:'#573958',rune:'#b34deb',spark:'#f3b5ff',rgb:[.57,.25,.92]},
  witchglass_teal:{name:'Verdigris Witchglass',ink:'#102924',edge:'#2b574d',rune:'#32b89d',spark:'#acffdd',rgb:[.23,.85,.67]},
  witchglass_amber:{name:'Amber Witchglass',ink:'#322211',edge:'#685029',rune:'#ef9d35',spark:'#ffe2a2',rgb:[1,.63,.19]},
  witchglass_ice:{name:'Ice Witchglass',ink:'#172334',edge:'#354e74',rune:'#66aff9',spark:'#d4f3ff',rgb:[.28,.56,1]},
  witchglass_rose:{name:'Rose Witchglass',ink:'#341824',edge:'#663049',rune:'#ef5680',spark:'#ffd0dc',rgb:[1,.25,.46]},
});
export const CAVE_LIGHT_IDS=Object.freeze(Object.keys(CAVE_LIGHT_COLORS));
// RGB332 fits in the existing eight vertex bits, without growing the chunk buffer.
export function packCaveLight(fields,sample){
  let r=0,g=0,b=0;
  for(let i=0;i<fields.length;i++){
    const field=fields[i];if(!field)continue;
    const n=sample(field);if(!n)continue;
    const light=(n/8)**1.28,[cr,cg,cb]=CAVE_LIGHT_COLORS[CAVE_LIGHT_IDS[i]].rgb;
    r=Math.max(r,cr*light);g=Math.max(g,cg*light);b=Math.max(b,cb*light);
  }
  return Math.min(7,Math.round(r*7))+Math.min(7,Math.round(g*7))*8+Math.min(3,Math.round(b*3))*64;
}


// Quantization is monotone, so taking the max before or after quantizing
// each RGB channel gives the same RGB332 value as packCaveLight.
function packSource(i,n){
  const [r,g,b]=CAVE_LIGHT_COLORS[CAVE_LIGHT_IDS[i]].rgb;
  const light=(n/8)**1.28;
  return Math.min(7,Math.round(r*light*7))+Math.min(7,Math.round(g*light*7))*8+Math.min(3,Math.round(b*light*3))*64;
}
const packedLevels=CAVE_LIGHT_IDS.map((_,i)=>Uint8Array.from({length:9},(_,n)=>packSource(i,n)));

export function makeCaveFaceLightSampler(sample){
  const levels=new Uint8Array(4),packed=new Uint8Array(4);
  return (fields,passable,x,y,z,plan)=>{
    packed.fill(0);
    for(let i=0;i<fields.length;i++){
      const field=fields[i];
      if(!field)continue;
      sample(field,passable,x,y,z,plan,levels);
      const table=packedLevels[i];
      for(let j=0;j<4;j++){
        // The baked witchglass field is 0..8. Keep a general exact
        // fallback for any stronger injected field or future fixture.
        const n=levels[j];if(!n)continue;
        const v=table[n]??packSource(i,n);
        const prev=packed[j];
        packed[j]=!prev?v:Math.max(prev&7,v&7)|Math.max(prev&56,v&56)|Math.max(prev&192,v&192);
      }
    }
    return packed;
  };
}
