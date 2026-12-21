// Bit-exact index compaction. Decode and upload layout stay unchanged.
// Unroll the fixed ten-word compare/copy; never weld different face attributes.
export function* nearIndexMesh(data){
 const count=data.length/10;
 if(!Number.isInteger(count)||count%3||count<192||count>95000)return null;
 const ib=new Uint16Array(count),words=new Uint32Array(data.buffer,data.byteOffset,data.length);
 const out=new Float32Array(data.length),bits=new Uint32Array(out.buffer);
 let unique=0;
 const eq=(a,b)=>words[a]===words[b]&&words[a+1]===words[b+1]&&words[a+2]===words[b+2]&&words[a+3]===words[b+3]&&words[a+4]===words[b+4]&&words[a+5]===words[b+5]&&words[a+6]===words[b+6]&&words[a+7]===words[b+7]&&words[a+8]===words[b+8]&&words[a+9]===words[b+9];
 const copy=(a,b)=>{
   bits[b]=words[a];bits[b+1]=words[a+1];bits[b+2]=words[a+2];bits[b+3]=words[a+3];bits[b+4]=words[a+4];
   bits[b+5]=words[a+5];bits[b+6]=words[a+6];bits[b+7]=words[a+7];bits[b+8]=words[a+8];bits[b+9]=words[a+9];
 };
 for(let i=0,s=0;i<count;i+=6,s+=60){
  if(i&&i%1536===0)yield;
  if(unique>=65531)return null;
  const p=unique,d=p*10;
  if(i+6<=count&&eq(s,s+30)&&eq(s+20,s+40)){
   copy(s,d);copy(s+10,d+10);copy(s+20,d+20);copy(s+50,d+30);unique+=4;
   ib[i]=p;ib[i+1]=p+1;ib[i+2]=p+2;ib[i+3]=p;ib[i+4]=p+2;ib[i+5]=p+3;
  }else if(i+6<=count&&eq(s+10,s+30)&&eq(s+20,s+50)){
   copy(s,d);copy(s+10,d+10);copy(s+20,d+20);copy(s+40,d+30);unique+=4;
   ib[i]=p;ib[i+1]=p+1;ib[i+2]=p+2;ib[i+3]=p+1;ib[i+4]=p+3;ib[i+5]=p+2;
  }else{
   const end=Math.min(count,i+6);
   for(let j=i;j<end;j++){copy(j*10,unique*10);ib[j]=unique++;}
  }
 }
 const vertices=out.subarray(0,unique*10),bytes=vertices.byteLength+ib.byteLength;
 return bytes>=data.byteLength*.86?null:{vertices,indices:ib,count,bytes};
}
