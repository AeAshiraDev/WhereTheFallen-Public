// Material assignments for supplied art. Names remain the editable Blockbench labels.
const stock=Object.freeze({
  'skull-skitter':[/^(left|right)_eye$/i,1],
  'missing-frame':[/eyelet|skipped bit|registration pin|dotted_edge/i,.88],
  'drowned-bell':[/sea-glass bead|echo pearl|tide point|photophore|gill tip/i,.96],
  'false-door':[/eye_in_the_gap|^wick$|false_keyhole/i,.92],
  'cairn-hound':[/^amber_suture$/i,.94],
  ticktap:[/winter whisker|^tapered tip$/i,.75],
  'lantern-hart':[/inner_flame|glowing_spur|_(lantern|ember)$/i,1],
  peekstone:[/ember|sunstone inclusion/i,.95],
  'stray-kite':[/stolen sun|crown seam/i,.92],
  stairback:[/^coal_|^key$/i,.85],
  sproutling:[/briar berry|mantle berry|^core_8$/i,.59],
  'dune-skitter':[/^(left|right)_eye$|^sunstone$|^core_[45]$/i,.82],
  'prism-mote':[/needle of light|lens|will-o-wisp|wisp tongue|pearl|^core_[378]$/i,.97],
  stillwatch:[/ember_eye|eye_pin|lantern_tear|^eye_\d+$/i,1],
  brambleback:[/^rosehip /i,.65],
  'sky-whale':[/^Head$|^Dorsal plate \d+$/i,.72],
});
const strength=value=>typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(1,value)):value===true?1:value===false?0:null;
export function mobEmission(key,element,face,texture){
  for(const value of [face?.emissive,element?.emissive,texture?.emissive]){
    const amount=strength(value);if(amount!==null)return amount;
  }
  if(texture?.renderMode==='emissive'||/\[(emissive|glow)\]/i.test(element?.name??''))return 1;
  const part=stock[key];
  return part?.[0].test(element?.name??'')?part[1]:0;
}
// Put a quantized material weight alongside face shade in its existing float.
// This keeps the vertex stride and draw count unchanged.
export const packMobShade=(shade,amount)=>shade+2*Math.round(amount*8);

