// Cache only seed-derived, read-only values; a slot hit verifies both signed
// coordinates. Collisions reduce the hit rate but never change the result.
export function memoSeedColumns(sample,bits=14){
  const slots=2**bits,mask=slots-1;
  const xs=new Int32Array(slots),zs=new Int32Array(slots),values=new Array(slots),valid=new Uint8Array(slots);
  return (x,z)=>{
    if(x!==(x|0)||z!==(z|0))return sample(x,z);
    let h=Math.imul(x,0x9e3779b1)^Math.imul(z,0x85ebca77);h^=h>>>16;
    const i=h&mask;
    if(xs[i]===x&&zs[i]===z&&valid[i])return values[i];
    const value=sample(x,z);
    xs[i]=x;zs[i]=z;valid[i]=1;values[i]=value;return value;
  };
}
