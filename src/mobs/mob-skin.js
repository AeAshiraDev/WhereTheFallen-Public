// Original 16×16 skins. RGB holds the pigment and alpha holds the glow mask.
const tiles = [];
const tileIndex = new Map();
const TILE = 16, COLUMNS = 8;

function tile(name, base, paint, grain = 9) {
  const pixels = new Uint8Array(TILE * TILE * 4);
  function set(x, y, rgb, glow = 0) {
    pixels.set([...rgb, glow], (y * TILE + x) * 4);
  }
  function rect(x, y, w, h, rgb, glow) {
    for (let v = y; v < y + h; v++) {
      for (let u = x; u < x + w; u++) set(u, v, rgb, glow);
    }
  }
  const noise = (x, y) => ((Math.imul(x + 31, 83492791) ^ Math.imul(y + 19, 73856093)) >>> 7) % 9 - 4;
  for (let y = 0; y < TILE; y++) {
    for (let x = 0; x < TILE; x++) {
      const change = Math.round(grain * (noise(x >> 1, y >> 1) + noise(x, y) * .35) / 4);
      set(x, y, base.map(value => Math.max(0, Math.min(255, value + change))));
    }
  }
  paint?.(rect);
  tileIndex.set(name, tiles.length);
  tiles.push(pixels);
}

const ink = [39, 36, 33], light = [236, 220, 181];
tile('moss', [112, 133, 67], r => {
  r(1, 2, 4, 2, [137, 151, 70]); r(7, 5, 5, 2, [85, 108, 53]);
  r(10, 0, 5, 3, [124, 145, 69]); r(2, 11, 5, 3, [93, 113, 54]);
});
tile('hide', [137, 114, 72], r => {
  r(0, 0, 16, 2, [111, 131, 68]); r(2, 2, 5, 2, [99, 120, 63]);
  r(10, 2, 4, 3, [110, 127, 68]); r(3, 9, 4, 2, [154, 130, 81]);
});
tile('sprout-face', [147, 126, 78], r => {
  r(0,0,8,1,[105,131,66]); r(2,1,3,1,[126,144,70]);
  for(const x of [1,6]){ r(x,2,1,2,ink); r(x,4,1,1,[186,154,94]); }
});
tile('muzzle', [193, 168, 113], r => {
  r(3, 4, 3, 3, [68, 51, 44]); r(10, 4, 3, 3, [68, 51, 44]);
  r(5, 11, 6, 2, [116, 85, 60]);
});
tile('hoof', [123, 98, 65], r => {
  r(0, 11, 16, 5, [63, 53, 43]); r(0, 11, 16, 1, [85, 66, 48]);
  r(7, 13, 2, 3, [46, 40, 34]);
});
tile('leaf', [106, 135, 55], r => {
  r(7, 0, 2, 16, [151, 161, 75]); r(3, 5, 4, 1, [133, 152, 67]);
  r(9, 10, 5, 1, [133, 152, 67]);
});
tile('sand-hide', [183, 134, 79], r => {
  r(2, 2, 4, 2, [206, 156, 92]); r(8, 5, 5, 2, [156, 100, 57]);
  r(1, 12, 14, 2, [204, 157, 96]);
});
tile('scutes', [167, 108, 65], r => {
  for (const x of [1, 9]) for (const y of [1, 9]) {
    r(x, y, 6, 6, [195, 135, 75]); r(x + 1, y, 4, 1, [217, 158, 93]);
    r(x + 1, y + 5, 5, 1, [126, 81, 52]);
  }
});
tile('skitter-face', [199, 149, 90], r => {
  r(0,0,6,1,[157,107,66]);r(0,1,2,1,ink);r(4,1,2,1,ink);
  r(1,1,1,1,[236,192,102]);r(4,1,1,1,[236,192,102]);r(2,3,2,1,[107,74,50]);
});
tile('claw', [178, 125, 72], r => {
  for (const x of [2, 7, 12]) r(x, 11, 2, 5, [220, 175, 108]);
});
tile('tail', [181, 125, 72], r => {
  r(0, 3, 16, 3, [123, 84, 57]); r(0, 11, 16, 3, [140, 87, 58]);
});

tile('slate', [103, 112, 141], r => {
  r(0, 2, 5, 2, [127, 139, 167]); r(4, 4, 4, 2, [124, 135, 158]);
  r(8, 7, 7, 2, [75, 85, 114]); r(12, 9, 3, 3, [78, 88, 115]);
});
tile('frost', [156, 176, 183], r => {
  r(1, 1, 9, 2, [193, 214, 212]); r(3, 3, 8, 2, [178, 199, 200]);
  r(7, 9, 6, 2, [121, 154, 170]); r(11, 11, 4, 3, [117, 144, 161]);
});
tile('prism-face', [113, 126, 151], r => {
  r(0,0,8,1,[156,177,188]);r(0,2,8,2,[48,60,82]);
  for(const x of [1,5]){r(x,2,2,1,[134,229,200],222);r(x,2,1,1,[213,255,220],248);}
  r(3,5,2,1,[157,181,186]);
});
tile('prism-vein', [111, 139, 157], r => {
  r(5, 5, 6, 6, [72, 97, 120]); r(6, 6, 4, 4, [142, 212, 184], 140);
});
tile('amber-gem', [180, 130, 77], r => {
  r(1, 1, 10, 2, [223, 178, 111]); r(4, 3, 6, 3, [203, 155, 93]);
});

tile('peat', [72, 70, 61], r => {
  r(1, 2, 7, 2, [88, 88, 69]); r(8, 4, 6, 2, [93, 91, 71]);
  r(3, 10, 6, 2, [56, 55, 51]); r(10, 12, 4, 2, [85, 81, 61]);
});
tile('lichen', [103, 109, 75], r => {
  r(1, 2, 6, 3, [124, 130, 84]); r(5, 4, 5, 2, [120, 124, 80]);
  r(9, 9, 6, 3, [77, 83, 64]); r(2, 12, 4, 3, [91, 96, 70]);
});
tile('gloam-face', [85, 83, 70], r => {
  r(0, 0, 16, 2, [114, 113, 79]); r(1, 2, 6, 2, [111, 112, 78]);
  r(1, 5, 6, 4, [42, 37, 34]); r(9, 5, 6, 4, [42, 37, 34]);
  r(2, 6, 4, 2, [248, 165, 77], 248); r(10, 6, 4, 2, [248, 165, 77], 248);
  r(3, 6, 2, 1, [255, 221, 129], 255); r(11, 6, 2, 1, [255, 221, 129], 255);
  r(5, 11, 6, 2, [40, 38, 34]); r(5, 11, 1, 1, [196, 180, 136]); r(10, 11, 1, 1, [196, 180, 136]);
});
tile('bark', [92, 76, 62], r => {
  r(2, 1, 2, 10, [70, 61, 51]); r(7, 4, 2, 8, [113, 94, 71]); r(13, 2, 1, 12, [70, 61, 51]);
});
tile('gloam-toes', [74, 66, 57], r => {
  for (const x of [2, 7, 12]) r(x, 9, 2, 6, [145, 127, 95]);
});

export const MOB_FACES = {
  north: {axis:2, side:-1, shade:.95, quad:[[1,1,0],[0,1,0],[0,0,0],[1,0,0]]},
  south: {axis:2, side:1, shade:.73, quad:[[0,1,1],[1,1,1],[1,0,1],[0,0,1]]},
  west: {axis:0, side:-1, shade:.76, quad:[[0,1,0],[0,1,1],[0,0,1],[0,0,0]]},
  east: {axis:0, side:1, shade:.85, quad:[[1,1,1],[1,1,0],[1,0,0],[1,0,1]]},
  up: {axis:1, side:1, shade:1, quad:[[0,1,0],[1,1,0],[1,1,1],[0,1,1]]},
  down: {axis:1, side:-1, shade:.63, quad:[[0,0,1],[1,0,1],[1,0,0],[0,0,0]]},
};
export const MOB_TRIANGLES = [0, 1, 2, 0, 2, 3];
export const MOB_UV_CORNERS = [[0, 0], [1, 0], [1, 1], [0, 1]];
const width = COLUMNS * TILE, height = Math.ceil(tiles.length / COLUMNS) * TILE;

export function mobTile(skin, face, dimensions) {
  const name = typeof skin === 'string' ? skin : skin[face] ?? skin.all;
  const index = tileIndex.get(name);
  if (index === undefined) throw Error('Unknown mob skin: ' + name);
  const x = (index % COLUMNS) * TILE, y = Math.floor(index / COLUMNS) * TILE;
  if(!dimensions)return [x,y,x+TILE,y+TILE];
  const [w,h,d]=dimensions;
  const axis=MOB_FACES[face].axis;
  const columns=axis===0?d:w, rows=axis===1?d:h;
  const startY=name==='hoof'?y+TILE-rows:y;
  return [x,startY,x+columns,startY+rows];
}
export function mobFaceUV(skin, face, dimensions) {
  const [x, y, u, v] = mobTile(skin, face, dimensions);
  return [[x / width, y / height], [u / width, v / height]];
}
export function mobSkinPixels(opaque = false) {
  const pixels = new Uint8Array(width * height * 4);
  tiles.forEach((tile, i) => {
    const x = (i % COLUMNS) * TILE, y = Math.floor(i / COLUMNS) * TILE;
    for (let row = 0; row < TILE; row++) {
      pixels.set(tile.subarray(row * TILE * 4, (row + 1) * TILE * 4), ((y + row) * width + x) * 4);
    }
  });
  if (opaque) for (let i = 3; i < pixels.length; i += 4) pixels[i] = 255;
  return {width, height, pixels};
}
const textures = new WeakMap();
export function mobSkinTexture(gl) {
  if (textures.has(gl)) return textures.get(gl);
  const texture = gl.createTexture();
  const {width, height, pixels} = mobSkinPixels();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  const flipY = gl.getParameter(gl.UNPACK_FLIP_Y_WEBGL);
  const premultiply = gl.getParameter(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, flipY);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premultiply);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  textures.set(gl, texture);
  return texture;
}
