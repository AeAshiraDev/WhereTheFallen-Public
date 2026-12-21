
export function createCreativePack({root,hotbar,selected,select,known,icon,name,save,changed,hideTip,showTip}){
  const doc=root.ownerDocument,store=Array(36).fill(null),bar=root.querySelector('#creative-hotbar');
  const grid=root.querySelector('#creative-player-slots'),catalog=root.querySelector('#creative-browser');
  const pack=root.querySelector('#creative-player-pack'),tabs=[...root.querySelectorAll('[data-creative-view]')],trash=root.querySelector('#creative-discard');
  let hand=null,ghost=null,drag=null,suppress=false;
  const buttons={bar:[],pack:[]};
  const item=ref=>ref.kind==='catalog'?ref.id:(ref.kind==='bar'?hotbar:store)[ref.index];
  const normalize=id=>id===null||known(id)?id:null;
  const key=(a,b)=>a?.kind===b.kind&&a?.index===b.index;
  function restore(value,defaults){
    const prior=Array.isArray(value)&&[9,36,45].includes(value.length)?value:[];
    hotbar.splice(0,9,...defaults.map((id,i)=>i<prior.length&&(prior[i]===null||known(prior[i]))?prior[i]:id));
    for(let i=0;i<store.length;i++)store[i]=normalize(prior[i+9]??null);
    clear();
  }
  function commit(from,to,id){
    const h=hotbar.slice(),s=store.slice(),get=ref=>ref.kind==='bar'?h:s;
    if(to)get(to)[to.index]=id;
    if(from&&from.kind!=='catalog')get(from)[from.index]=to?item(to)??null:null;
    if(!save([...h,...s]))return false;
    hotbar.splice(0,9,...h);store.splice(0,store.length,...s);
    if(to?.kind==='bar')select(to.index);
    changed();return true;
  }
  function assign(index,id){
    if(!known(id))return false;
    return commit(null,{kind:'bar',index},id);
  }
  function clear(){
    hand=null;ghost?.remove();ghost=null;drag=null;
    if(root.dataset.creativeHolding)delete root.dataset.creativeHolding;
    for(const b of root.querySelectorAll('[data-creative-source]'))delete b.dataset.creativeSource;
  }
  function move(e){if(ghost&&Number.isFinite(e.clientX))ghost.style.transform='translate('+(e.clientX+7)+'px,'+(e.clientY+7)+'px)';}
  function carry(from,e){
    const id=item(from);if(!id)return;
    if(key(hand?.from,from)&&from.kind!=='catalog'){clear();return;}
    clear();hand={from,id};root.dataset.creativeHolding='true';hideTip();
    if(from.kind!=='catalog')buttons[from.kind][from.index].dataset.creativeSource='true';
    if(e.pointerType!=='touch'&&Number.isFinite(e.clientX)&&(e.detail!==0||e.type==='pointermove')){
      ghost=doc.createElement('div');ghost.className='sv-drag-ghost sv-mouse-cursor';ghost.setAttribute('aria-hidden','true');
      ghost.append(icon(id));doc.body.append(ghost);move(e);
    }
  }
  function place(ref){
    if(!hand)return;
    if(key(hand.from,ref)){clear();return;}
    if(commit(hand.from,ref,hand.id))clear();
  }
  const wide=doc.defaultView.matchMedia('(min-width:1050px) and (min-height:590px) and (pointer:fine)');
  let currentView='catalog';
  function setView(view){
    currentView=view;
    const split=wide.matches&&!doc.body.classList.contains('touch-mode');
    const isPack=view==='pack';pack.hidden=!split&&!isPack;catalog.hidden=!split&&isPack;hideTip();
    for(const b of tabs)b.setAttribute('aria-pressed',String(b.dataset.creativeView===view));
    if(isPack||split)paint();
  }
  function paint(){
    for(const kind of ['bar','pack'])buttons[kind].forEach((b,index)=>{
      const id=item({kind,index})??'';
      if(b.dataset.itemId!==id){b.replaceChildren(...(id?[icon(id)]:[]));b.dataset.itemId=id;}
      if(id)b.dataset.itemName=name(id);else delete b.dataset.itemName;
      b.setAttribute('aria-label',(index+1)+': '+(id?name(id):'Empty'));
      if(kind==='bar')b.setAttribute('aria-pressed',String(index===selected()));
    });
  }
  for(const [kind,len,host] of [['bar',9,bar],['pack',store.length,grid]])for(let index=0;index<len;index++){
    const b=doc.createElement('button');b.type='button';b.className='creative-slot';b.dataset.creativeSlot=kind+':'+index;
    const ref={kind,index};buttons[kind].push(b);host.append(b);
    b.addEventListener('click',e=>{
      if(suppress)return;
      if(hand)place(ref);
      else if(kind==='bar'&&(pack.hidden||wide.matches&&currentView==='catalog'))select(index);
      else if(kind==='bar'&&!item(ref))select(index);
      else carry(ref,e);
    });
    b.addEventListener('pointerenter',()=>showTip(b)); b.addEventListener('pointerleave',hideTip);
    b.addEventListener('focus',()=>showTip(b)); b.addEventListener('blur',hideTip);
    b.addEventListener('keydown',e=>{if(e.key==='Delete'&&item(ref)){e.preventDefault();if(commit(ref,null,null))clear();}});
  }
  for(const b of tabs)b.addEventListener('click',()=>setView(b.dataset.creativeView));
  wide.addEventListener('change',()=>setView(currentView));
  trash.addEventListener('click',()=>{if(hand&&(hand.from.kind==='catalog'||commit(hand.from,null,null)))clear();});
  const refOf=n=>{
    const slot=n?.closest?.('[data-creative-slot]');
    if(slot&&root.contains(slot)){const [kind,index]=slot.dataset.creativeSlot.split(':');return {kind,index:Number(index)};}
    const card=n?.closest?.('[data-block-id]');
    return card&&root.contains(card)?{kind:'catalog',id:card.dataset.blockId}:null;
  };
  root.addEventListener('pointerdown',e=>{
    const ref=refOf(e.target);if(root.hidden||hand||e.pointerType!=='mouse'||e.button!==0||!ref||!item(ref))return;
    drag={ref,id:e.pointerId,x:e.clientX,y:e.clientY,active:false};
  });
  doc.addEventListener('pointermove',e=>{
    if(drag?.id!==e.pointerId||drag.active||Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<6)return;
    const g=drag;carry(g.ref,e);drag=g;g.active=true;
  },{passive:true});
  doc.addEventListener('pointerup',e=>{
    if(drag?.id!==e.pointerId)return;
    const was=drag.active;drag=null;if(!was)return;
    const target=refOf(doc.elementFromPoint(e.clientX,e.clientY));
    if(target&&target.kind!=='catalog')place(target);
    suppress=true;setTimeout(()=>{suppress=false;},0);
  },true);
  doc.addEventListener('pointercancel',()=>{drag=null;});
  return {restore,assign,clear,move,paint,setView,
    catalog(id,e){if(!suppress)carry({kind:'catalog',id},e);},
    get carrying(){return !!hand;}
  };
}

