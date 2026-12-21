import {slotKey} from './world-slots.js?v=overworld1024-flat200-mountainranges2-frontier1';
export const worldCardKeys=(id,mode)=>['summary','preview','first-listed'].map(part=>id?slotKey(id,'world-card-'+part):'wildgrid-original-card:'+mode+':'+part);
const imageOK=v=>typeof v==='string'&&v.length<18000&&/^data:image\/(?:webp|jpeg);base64,[\w+/=]+$/.test(v);
export function firstListedWorldDate(storage,id,mode){
  const key=worldCardKeys(id,mode)[2];
  try{
    const existing=Number(storage.getItem(key));
    if(Number.isSafeInteger(existing)&&existing>0)return existing;
    const now=Date.now();storage.setItem(key,String(now));return now;
  }catch{return null;}
}
export function readWorldCard(storage,id,mode){
  const [meta,picture]=worldCardKeys(id,mode);
  let seconds=null,day=null,image=null;
  try{const x=JSON.parse(storage.getItem(meta));if(Number.isFinite(x?.seconds)&&x.seconds>=0)seconds=x.seconds;if(Number.isSafeInteger(x?.day)&&x.day>0)day=x.day;}catch{}
  try{const x=storage.getItem(picture);if(imageOK(x))image=x;}catch{}
  return {seconds,day,image};
}
export function saveWorldCard(storage,id,mode,delta,day,image=null){
  const [meta,picture]=worldCardKeys(id,mode);
  let prior=0;
  try{const x=JSON.parse(storage.getItem(meta));if(Number.isFinite(x?.seconds)&&x.seconds>=0)prior=x.seconds;}catch{}
  try{storage.setItem(meta,JSON.stringify({seconds:prior+Math.max(0,delta),day}));}catch{return false;}
  if(imageOK(image))try{storage.setItem(picture,image);}catch{}
  return true;
}
export function makeWorldCardImage(canvas){
  if(!canvas.width||!canvas.height)return null;
  const tiny=document.createElement('canvas');tiny.width=160;tiny.height=90;
  const ctx=tiny.getContext('2d',{alpha:false});if(!ctx)return null;
  const width=Math.min(canvas.width,canvas.height*16/9),height=width*9/16;
  ctx.drawImage(canvas,(canvas.width-width)/2,(canvas.height-height)/2,width,height,0,0,tiny.width,tiny.height);
  for(const quality of [.66,.4,.24]){
    const data=tiny.toDataURL('image/webp',quality);
    if(imageOK(data))return data;
    if(!data.startsWith('data:image/webp')&&imageOK(tiny.toDataURL('image/jpeg',quality)))return tiny.toDataURL('image/jpeg',quality);
  }
  return null;
}
