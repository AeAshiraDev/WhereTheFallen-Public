// Coordinates are local to the site, with positive v facing the approach.
export const medievalSites = [
  'bell_chapel', 'watchtower', 'graveyard', 'gallows', 'sealed_crypt',
  'plague_infirmary', 'witch_well', 'ruined_gate', 'bone_oracle', 'cursed_smithy'
];

export function buildMedievalSite(kind, put) {
  const stone = 'cobble', dark = 'basalt', roof = 'slate', wood = 'pine_log', board = 'pine_planks';
  function box(x1, x2, z1, z2, bottom, top, material) {
    for (let x=x1; x<=x2; x++) for (let z=z1; z<=z2; z++)
      for (let y=bottom; y<=top; y++) put(x,z,y,material);
  }
  function post(x,z,height,material) { box(x,x,z,z,1,height,material); }
  function gable(width,depth,eave,material) {
    for(let x=-width; x<=width; x++) {
      const y=eave+width-Math.abs(x);
      box(x,x,-depth,depth,y,y,material);
    }
  }
  switch(kind) {
    case 'bell_chapel':
      for(const x of [-2,2]) {
        box(x,x,-3,3,1,3,stone);
        for(const z of [-2,1]) put(x,z,2,'witchglass_rose');
      }
      box(-2,2,-3,-3,1,4,stone);
      gable(3,4,4,roof);
      for(const x of [-1,1]) box(x,x,2,2,6,9,wood);
      box(-1,1,2,2,9,9,roof); put(0,2,8,'witchglass_amber');
      break;
    case 'watchtower':
      for(const x of [-2,2]) for(const z of [-2,2]) post(x,z,8,wood);
      for(const y of [4,8]) box(-3,3,-3,3,y,y,board);
      for(const x of [-3,3]) box(x,x,-3,3,9,9,board);
      for(const z of [-3,3]) box(-3,3,z,z,9,9,board);
      post(0,0,12,wood); box(1,2,0,0,11,12,'witchglass_rose');
      break;
    case 'graveyard':
      for(const x of [-3,0,3]) for(const z of [-2,2]) {
        box(x,x,z,z+1,1,1,roof); post(x,z,3,stone);
        if(x===0) box(-1,1,z,z,2,2,stone);
      }
      break;
    case 'gallows':
      box(-3,3,-2,2,1,1,board);
      for(const x of [-3,3]) post(x,-1,6,wood);
      box(-3,3,-1,-1,6,6,wood);
      for(const x of [-1,1]) box(x,x,-1,-1,4,5,board);
      put(0,3,1,stone); break;
    case 'sealed_crypt':
      for(const x of [-3,3]) box(x,x,-3,2,1,3,dark);
      box(-3,3,-3,-3,1,3,dark); box(-3,3,2,2,1,3,stone);
      box(-1,1,2,2,1,3,roof); put(0,2,2,'witchglass_violet');
      box(-3,3,-3,2,4,4,roof); box(-2,2,-2,1,5,5,stone);
      break;
    case 'plague_infirmary':
      for(const z of [-3,3]) post(0,z,5,wood);
      gable(4,3,1,board);
      for(const x of [-2,2]) {
        box(x,x,-2,0,1,1,roof); put(x,-2,2,board);
      }
      put(1,3,1,'witchglass_teal'); break;
    case 'witch_well':
      for(const x of [-2,2]) box(x,x,-2,2,1,2,stone);
      for(const z of [-2,2]) box(-2,2,z,z,1,2,stone);
      box(-1,1,-1,1,0,0,'witchglass_teal');
      for(const x of [-2,2]) post(x,0,5,wood);
      box(-2,2,0,0,5,5,wood); box(0,0,0,0,3,4,board);
      gable(3,2,6,roof); break;
    case 'ruined_gate':
      for(const x of [-3,2]) {
        box(x,x+1,-1,1,1,6,stone);
        for(const z of [-1,1]) put(x,z,7,dark);
      }
      box(-2,2,0,0,5,6,roof);
      for(const x of [-1,1]) put(x,0,4,dark);
      box(-4,-4,0,1,1,3,stone); break;
    case 'bone_oracle':
      for(const z of [-3,0,3]) for(const side of [-1,1]) {
        post(side*3,z,3,dark); box(side*2,side*2,z,z,3,5,stone);
        put(side,z,5,stone);
      }
      box(-1,1,-2,-1,1,1,roof); put(0,-2,2,'witchglass_violet'); break;
    case 'cursed_smithy':
      for(const x of [-3,3]) for(const z of [-2,2]) post(x,z,4,wood);
      gable(4,3,4,roof); box(1,2,-2,-1,1,8,stone);
      put(1,-1,1,'furnace'); put(1,-1,2,'witchglass_amber');
      post(-1,1,1,dark); box(-2,0,1,1,2,2,roof);
      put(-2,-2,1,'crafting_table'); break;
  }
}
