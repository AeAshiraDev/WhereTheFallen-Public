import {saveLocalSkin} from '../player/local-skin-store.js?v=1';
export function bindSkinGallery({wearSkin,setStatus}){
  const gallery=document.querySelector('#skin-gallery-dialog'),frame=gallery.querySelector('iframe');
  let openToken=0,returnFocus=null,applying=false;
  const close=()=>{if(gallery.open)gallery.close()};
  function open(event){
    if(gallery.open)return;
    returnFocus=event.currentTarget;
    openToken++;applying=false;
    if(!frame.hasAttribute('src'))frame.src='./skins.html?embedded=1';
    gallery.showModal();
  }
  for(const b of document.querySelectorAll('[data-skin-gallery-open]'))b.addEventListener('click',open);
  gallery.addEventListener('cancel',e=>{e.preventDefault();close()});
  gallery.addEventListener('close',()=>{openToken++;applying=false;if(returnFocus?.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null});
  window.addEventListener('message',async e=>{
    if(!gallery.open||e.origin!==location.origin||e.source!==frame.contentWindow)return;
    const data=e.data;if(!data||typeof data!=='object')return;
    if(data.type==='wtf-skin-close'){close();return;}
    if(data.type!=='wtf-skin-wear'||applying)return;
    applying=true;const ticket=openToken;
    const reply=(ok,message)=>frame.contentWindow?.postMessage({type:'wtf-skin-result',ok,message},location.origin);
    try{
      const choice=await saveLocalSkin(data.blob,data.name,data.model);
      if(ticket!==openToken||!gallery.open)return;
      const ok=await wearSkin(choice);
      if(ticket!==openToken||!gallery.open)return;
      if(!ok){reply(false,'This skin could not be applied to the current model.');return;}
      reply(true,'Applied: '+choice.name);
      setStatus('Wearing '+choice.name+'. Local skin; remote multiplayer players use the default appearance.');
      close();
    }catch(error){if(ticket===openToken)reply(false,error.message||'Could not apply this skin.');}
    finally{if(ticket===openToken)applying=false;}
  });
}
