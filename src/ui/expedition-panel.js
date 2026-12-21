import {EXPEDITION_LABEL,EXPEDITION_STATE} from '../world/expedition.js?v=overworld1024';
import {ARCHIVE_RECORD_COUNT,archiveRecording} from '../world/echo-archive.js?v=2';
import {VAULT_TITLE,VAULT_HINT} from '../world/archive-vault.js?v=1';
export function makeExpeditionPanel(root,{entries,camp,isRoutePin,stopRoute,map,guide,close}){
  const list=root.querySelector('[data-expedition-list]'),onlyOpen=root.querySelector('[data-expedition-open]'),total=root.querySelector('[data-expedition-total]');
  const make=(tag,label)=>{const el=document.createElement(tag);el.textContent=label;return el;};
  const button=(label,fn)=>{const b=make('button',label);b.type='button';b.addEventListener('click',fn);return b;};
  const checkpoint=root.querySelector('[data-expedition-camp]');
  const filter=root.querySelector('[data-expedition-filters]'),tally=root.querySelector('[data-archive-tally]');
  let category='all';
  const tabs=[['all','All'],['leads','Leads'],['archives','Archives']].map(([key,label])=>{
    const b=button(label,()=>{if(category!==key){category=key;paintRows();}});
    b.dataset.expeditionCategory=key;filter.append(b);return [key,b];
  });
  function paintCamp(){
    const pin=camp();
    const text=make('small',pin?'X '+pin.x+' / Y '+pin.y+' / Z '+pin.z:'Use a bunk to save a checkpoint here.');
    checkpoint.replaceChildren(make('strong','Camp checkpoint'),text);
    if(pin){
      const active=isRoutePin(pin),actions=document.createElement('div');
      actions.append(button('Show camp on map',()=>map(pin)),button(active?'Stop camp route':'Guide to camp',()=>{
        if(active){stopRoute();paintCamp();checkpoint.querySelector('button:last-child').focus();}else guide(pin);
      }));
      checkpoint.append(actions);
    }
  }
  function paintRows(){
    const all=entries(),rows=category==='all'?all:all.filter(r=>category==='archives'?r[3]==='archive':r[3]!=='archive');
    const visible=onlyOpen.checked?rows.filter(r=>r[4]<2):rows;
    total.textContent=rows.length?rows.filter(r=>r[4]<2).length+' open / '+rows.length+' recorded':'Nothing recorded in this view yet.';
    for(const [key,b] of tabs)b.setAttribute('aria-pressed',String(category===key));
    const archived=all.filter(r=>r[3]==='archive');
    const decoded=new Set(archived.filter(r=>r[4]===2).map(([x,y,z])=>archiveRecording(x,y,z).title));
    tally.hidden=!archived.length||category==='leads';
    tally.textContent='Unique recordings decoded: '+decoded.size+' / '+ARCHIVE_RECORD_COUNT;
    list.replaceChildren();list.scrollTop=0;
    if(!visible.length){
      const empty=rows.length?'All recorded entries in this view are complete.':category==='archives'?'No archives found.':category==='leads'?'No puzzle leads recorded.':'No discoveries yet. Use unusual objects underground to record them.';
      const li=make('li',empty);li.className='expedition-empty';list.append(li);return;
    }
    for(const [x,y,z,kind,stage] of visible){
      const pin={x,y,z,name:EXPEDITION_LABEL[kind],color:'#9db9ff',icon:'diamond',expedition:true};
      const li=document.createElement('li');li.dataset.stage=String(stage);
      const recording=kind==='archive'&&stage===2?archiveRecording(x,y,z):null;
      const title=make('strong',recording?.title??(kind==='vault'?VAULT_TITLE:pin.name)),state=make('span',recording?'Decoded':EXPEDITION_STATE[stage]);state.className='expedition-stage';
      const coord=make('small','X '+x+' / Y '+y+' / Z '+z);
      const hint=make('p',kind==='archive'?(recording?.text??'Bring an Echo Lantern and use the archive again.'):(kind==='vault'?[VAULT_HINT,'The ward opened the stairs. The Survey Reliquary waits below.','Recovered Echo Mosaic from the Survey Reliquary.']:kind==='array'?['The console shows the relay order.','The Survey Cache next to the console is unlocked.','Survey Cache recovered.']:['The markings react to a passing shadow.','The way is open; the reliquary waits below.','Echo Shards recovered.'])[stage]);
      const actions=document.createElement('div');actions.append(button('Locate on map',()=>map(pin)),button('Guide me',()=>guide(pin)));
      li.append(title,state,coord,hint,actions);list.append(li);
    }
  }
  const back=root.querySelector('[data-expedition-map]'),exit=root.querySelector('[data-expedition-close]');
  back.addEventListener('click',()=>map());exit.addEventListener('click',close);onlyOpen.addEventListener('change',paintRows);
  return {paint:()=>{paintCamp();paintRows();},focus:()=>back.focus()};
}
