// Native timber families and original finish palettes. Legacy IDs remain unchanged.
export const EXTRA_WOODS=Object.freeze([
 ['birch','Birch','#8d7951','#cbb58a','#e0cca2','#f4e2b9','#829b80'],
 ['cherry','Cherry','#794555','#b87985','#d897a1','#edbdba','#c6ad8b'],
 ['pale_oak','Pale Oak','#737d77','#b2bbb1','#cdd5c7','#eaeddd','#a3a88d'],
 ['acacia','Acacia','#703c29','#ab6240','#c78053','#e3a36d','#b8ad78'],
 ['jungle','Jungle','#6c4b32','#a37b53','#c39b6d','#dfb986','#a1ae72'],
 ['dark_oak','Dark Oak','#332a25','#594333','#78593e','#9b7855','#c0ad72'],
 ['mangrove','Mangrove','#60323a','#94505c','#bb6d72','#dc9793','#c6a277']
]);
export const WOOD_FAMILIES=Object.freeze([['oak','Oak'],['poplar','Poplar'],['pine','Pine'],...EXTRA_WOODS.map(([key,name])=>[key,name])]);
export const PLANK_IDS=Object.freeze(WOOD_FAMILIES.map(([key])=>key+'_planks'));
const plankSet=new Set(PLANK_IDS);
export const isPlank=id=>plankSet.has(id);
