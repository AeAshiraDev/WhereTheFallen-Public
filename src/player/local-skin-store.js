// Local PNGs for the player's own renderer and the wardrobe preview.
// They are not a Mojang texture hash and must not be advertised as one to peers.
let opening;
function database(){
  return opening??=new Promise((resolve,reject)=>{
    const request=indexedDB.open('wildgrid-local-player-skins',1);
    request.onupgradeneeded=()=>request.result.createObjectStore('skins');
    request.onsuccess=()=>{request.result.onversionchange=()=>{request.result.close();opening=null};resolve(request.result)};
    request.onerror=()=>{opening=null;reject(request.error)};
  });
}
async function transaction(mode,operation){
  const db=await database();
  return new Promise((resolve,reject)=>{const tx=db.transaction('skins',mode),request=operation(tx.objectStore('skins'));tx.oncomplete=()=>resolve(request.result);tx.onerror=tx.onabort=()=>reject(tx.error)});
}
export async function saveLocalSkin(blob,name,model){
  if(!(blob instanceof Blob)||blob.size<24||blob.size>131072)throw Error('Invalid PNG skin.');
  const signature=new Uint8Array(await blob.slice(0,8).arrayBuffer());
  if(![137,80,78,71,13,10,26,10].every((v,i)=>signature[i]===v))throw Error('Invalid PNG skin.');
  const image=await createImageBitmap(blob);
  try{if(image.width!==64||![32,64].includes(image.height))throw Error('Use a 64x64 or 64x32 PNG.');}finally{image.close();}
  const bytes=await blob.arrayBuffer();
  const digest=globalThis.crypto?.subtle?new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)):crypto.getRandomValues(new Uint8Array(32));
  const ref='local:'+Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')+':'+(model==='slim'?'3':'4');
  const choice={ref,name:typeof name==='string'?name.trim().slice(0,120)||'Local skin':'Local skin',blob:new Blob([bytes],{type:'image/png'})};
  await transaction('readwrite',s=>s.put(choice,ref));return choice;
}
export async function readLocalSkin(ref){
  if(!/^local:[a-f0-9]{64}:[34]$/.test(ref))throw Error('Invalid local skin.');
  const entry=await transaction('readonly',s=>s.get(ref));
  if(!(entry?.blob instanceof Blob)||entry.blob.type!=='image/png'||entry.blob.size>131072)throw Error('Saved skin is not available in this browser.');
  return entry.blob;
}
