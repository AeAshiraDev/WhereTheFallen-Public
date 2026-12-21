import {makeStockItemGrid} from './stock-item-grid.js?v=itemreview1';
const copy={
  en:{wood:'Gather wood',ore:'Mine exposed ore',path:'Looking for a route',wooding:'Gathering wood',oring:'Mining ore',title:'Companion',editName:'Name',saveName:'Save name',resetName:'Reset',badName:'Use up to 32 characters without invisible controls.',field:'FIELD ORDERS',follow:'Follow me',wait:'Wait here',fetch:'Fetch a loose item',options:'Appearance and debug',
    radius:'Search radius',lamp:'Lantern',watch:'Danger warnings',go:'Send to a spot',going:'Moving to marked spot',track:'Track this helper',trackOff:'Stop tracking',lampAuto:'Auto',lampOn:'On',lampOff:'Off',skin:'Choose PNG skin',model:'Choose model',reset:'Reset model',debug:'Debug path',done:'Back to game',
    view:'Look at your helper to give an order.',survival:'Fetching is available in Survival.',following:'Following',waiting:'Waiting',
    fetching:'Looking for an item',returning:'Returning with an item',portal:'Going through a portal',
    accepted:'Order given.',loading:'Opening the local file picker.'},
  th:{wood:'ไปหาไม้',ore:'ไปหาแร่ที่เปิดให้เห็น',path:'กำลังหาทางใหม่',wooding:'กำลังหาไม้',oring:'กำลังหาแร่',title:'ผู้ช่วย',editName:'ชื่อ',saveName:'บันทึกชื่อ',resetName:'คืนชื่อเดิม',badName:'ใช้ชื่อไม่เกิน 32 อักขระและไม่มีอักขระควบคุม',field:'คำสั่งภาคสนาม',follow:'ตามฉัน',wait:'รอตรงนี้',fetch:'ไปเก็บของที่ตก',options:'รูปลักษณ์และเส้นทาง',
    radius:'รัศมีค้นหา',lamp:'โคมไฟ',watch:'เตือนภัย',go:'ส่งไปยังจุดที่เลือก',going:'กำลังเดินไปยังจุดที่เลือก',track:'ตามหาผู้ช่วยตัวนี้',trackOff:'หยุดติดตาม',lampAuto:'อัตโนมัติ',lampOn:'เปิด',lampOff:'ปิด',skin:'เลือกสกิน PNG',model:'เลือกโมเดล',reset:'คืนโมเดลปกติ',debug:'แสดงเส้นทาง',done:'กลับเข้าเกม',
    view:'เล็งที่ผู้ช่วยเพื่อสั่งงาน',survival:'เก็บของได้ในโหมด Survival',following:'กำลังตาม',waiting:'รอตรงนี้',
    fetching:'กำลังหาไอเทม',returning:'กำลังเอาของกลับมา',portal:'กำลังผ่านพอร์ทัล',
    accepted:'รับคำสั่งแล้ว',loading:'เปิดหน้าต่างเลือกไฟล์แล้ว'}
};
import {companionName,parseCompanionName} from '../mobs/npc-name.js?v=1';
export function createNpcMenu(dialog,{read,run,rename,suspend,resume,icon,storage,stockList,editStock,stockChoices,stockName,woodChoices,gatherChoices,craftChoices,craftPreview,craftBatchSize,craftIsStation,toolLife}){
  const el=n=>dialog.querySelector('[data-npc-'+n+']'),buttons=[...dialog.querySelectorAll('[data-npc-action]')];
  let id=null,tab=0;
  const shell=dialog.querySelector('.npc-order-shell'),first=dialog.querySelector('.npc-order-actions');
  const ui=(en,th)=>lang()===copy.th?th:en;
  const make=(tag,props={})=>Object.assign(document.createElement(tag),props);
  const tabs=make('div',{className:'npc-order-actions npc-colony-tabs'});first.before(tabs);
  const panels=[],buttonsTabs=[];
  function button(click){const b=make('button',{type:'button'});b.addEventListener('click',click);return b;}
  for(let i=0;i<4;i++){
    const panel=make('section',{className:'npc-colony-panel'}),b=button(()=>{tab=i;paint();});
    panels.push(panel);buttonsTabs.push(b);tabs.append(b);shell.insertBefore(panel,el('hint'));
  }
  panels[0].append(first,dialog.querySelector('.npc-order-fetch'));
  panels[2].append(dialog.querySelector('[data-npc-action=go]'),dialog.querySelector('[data-npc-action=track]'));
  panels[3].append(dialog.querySelector('.npc-order-lamp'),dialog.querySelector('.npc-order-watch'),el('advanced'));
  function act(command,leave=false){
    const f=el('feedback'),r=run('/npc '+command)?.[0];
    if(r?.kind!=='error'&&leave){close();return;}
    f.hidden=false;f.dataset.error=String(r?.kind==='error');f.textContent=r?.text??lang().accepted;paint();
  }
  function select(keys){
    const s=make('select');for(const value of keys)s.append(make('option',{value}));return s;
  }
  const jobs=select(['off','wood','ore','both','craft']),jobLabel=make('span'),jobRow=make('label',{className:'npc-order-lamp'});
  const workDetail=make('small',{hidden:true});workDetail.setAttribute('data-npc-work-detail','');
  const storageHint=make('small',{hidden:true});
  storageHint.setAttribute('data-npc-storage','');
  const gatherGrid=makeStockItemGrid({makeIcon:icon,thai:()=>lang()===copy.th,emptyMode:'default'});
  const gatherSave=button(()=>act('gatherfilter '+id+' '+(gatherGrid.value().join(',')||'any')));
  const surveyReset=button(()=>act('survey '+id+' reset'));
  let recipeIndex=0,previewItem=null;
  const craftGrid=makeStockItemGrid({makeIcon:icon,thai:()=>lang()===copy.th,multiple:false,onChange:()=>{recipeIndex=0;paintCraftPreview();}});
  const preview=make('section',{className:'npc-recipe-preview',hidden:true});
  preview.setAttribute('data-npc-recipe-preview','');
  const recipeHead=make('div',{className:'npc-recipe-heading'}),recipeTitle=make('strong'),ingredients=make('ul',{className:'npc-recipe-materials'});
  ingredients.setAttribute('aria-label','Ingredients');
  const nextRecipe=button(()=>{recipeIndex++;paintCraftPreview();});nextRecipe.setAttribute('data-npc-other-recipe','');
  recipeHead.append(recipeTitle,nextRecipe);preview.append(recipeHead,ingredients);
  function paintCraftPreview(m=read(id)){
    const picked=craftGrid.value()[0];
    if(previewItem!==picked){recipeIndex=0;previewItem=picked;}
    const variants=picked&&!craftGrid.root.hidden&&tab===0?craftPreview?.(picked,m?.colony?.bag)??[]:[];
    preview.hidden=variants.length===0;
    const batch=variants.length?craftBatchSize?.(picked)??0:0;
    craftOnce.hidden=!batch;craftOnce.disabled=!!m?.portal;
    craftControls.style.gridTemplateColumns=batch?'':'1fr';
    craftOnce.textContent=ui('Send one batch ×','ส่ง 1 รอบ ×')+batch;
    craftOnce.title=ui('Stops after delivering this many items','หยุดเมื่อส่งเข้าหีบครบจำนวนนี้');
    if(!variants.length){ingredients.replaceChildren();return;}
    const index=recipeIndex%variants.length,details=variants[index];
    const name=stockName?.(picked)??picked;
    const station={hand:ui('Hand crafting','คราฟในกระเป๋า'),table:ui('Crafting table','โต๊ะคราฟ'),furnace:ui('Furnace','เตาถลุง')}[details.station];
    recipeTitle.textContent=name+' ×'+details.count+' · '+station;
    nextRecipe.hidden=variants.length<2;
    nextRecipe.textContent=(index+1)+'/'+variants.length+' ›';
    nextRecipe.setAttribute('aria-label',ui('Next recipe','ดูสูตรทางเลือก'));
    ingredients.setAttribute('aria-label',ui('In NPC pack / needed for one batch','ในกระเป๋า NPC / ที่ใช้ต่อรอบ'));
    ingredients.replaceChildren(...details.materials.map(item=>{
      const label=item.id==='plank'?ui('Any planks','ไม้แปรรูปชนิดใดก็ได้'):item.id==='fuel'?ui('Fuel','เชื้อเพลิง'):(stockName?.(item.id)??item.id);
      const li=make('li'),ico=icon?.(item.icon??(item.id==='plank'?'oak_planks':item.id));
      li.dataset.ingredient=item.id;li.dataset.missing=String(item.have<item.need);
      const count=make('span',{textContent:item.have+'/'+item.need});
      count.title=ui('In pack / needed','ในกระเป๋า / ที่ต้องใช้');
      if(ico)li.append(ico);
      li.append(make('span',{textContent:label}),count);return li;
    }));
  }
  craftGrid.root.setAttribute('data-npc-craft-grid','');
  const craftControls=make('div',{className:'npc-order-actions'});
  const craftOnce=button(()=>{
    const picked=craftGrid.value()[0],amount=craftBatchSize?.(picked)??0;
    if(amount){
      act('produce '+id+' '+picked+' once');
      goalInput.value=String(read(id)?.colony?.deliveryGoal?.count??'');
    }
  });
  craftOnce.setAttribute('data-npc-craft-once','');
  const craftSave=button(()=>{
    const idChoice=craftGrid.value().at(-1);
    if(idChoice){
      act('produce '+id+' '+idChoice);
      goalInput.value=String(read(id)?.colony?.deliveryGoal?.count??'');
    }
  });
  craftSave.setAttribute('data-npc-craft-save','');craftControls.append(craftSave,craftOnce);
  gatherSave.setAttribute('data-npc-gather-save','');
  const modeButtons=make('div',{className:'npc-order-actions stock-filter-modes'}),modeValues=['off','wood','ore','both','craft'];
  const modes=modeValues.map(value=>{const e=button(()=>act('crew '+id+' '+value));e.dataset.npcJob=value;modeButtons.append(e);return e;});
  const oreRow=make('label',{className:'npc-order-lamp'}),oreLabel=make('span'),oreSelect=select(['any','iron','coal','shard']);
  oreSelect.setAttribute('data-npc-ore-target','');oreRow.append(oreLabel,oreSelect);
  const woodRow=make('label',{className:'npc-order-lamp'}),woodLabel=make('span'),woodSelect=select(['any']);
  woodSelect.setAttribute('data-npc-wood-target','');woodRow.append(woodLabel,woodSelect);
  const areaTools=make('div',{className:'npc-order-actions'}),areaSelect=select(['4','8','12','24']),areaHint=make('small');
  areaSelect.value='8';areaSelect.setAttribute('data-npc-area-radius','');
  const areaSet=button(()=>act('area '+id+' '+areaSelect.value,true)),areaClear=button(()=>act('area '+id+' clear'));
  areaSet.setAttribute('data-npc-area-set','');areaClear.setAttribute('data-npc-area-clear','');
  areaTools.append(areaSelect,areaSet,areaClear);
  const goalRow=make('div',{className:'npc-order-actions'}),goalInput=make('input',{type:'number',min:0,max:9999,step:1}),goalHint=make('small');
  goalInput.setAttribute('data-npc-goal-input','');goalInput.setAttribute('inputmode','numeric');
  const goalSet=button(()=>act('quota '+id+' '+(goalInput.value.trim()||'0')));
  goalSet.setAttribute('data-npc-goal-set','');goalHint.setAttribute('data-npc-goal-progress','');
  goalRow.append(goalInput,goalSet);
  const sidebar=make('aside',{className:'npc-work-picker',hidden:true}),pickerTitle=make('strong');
  const controls=make('div',{className:'npc-work-controls'}),layout=make('div',{className:'npc-work-layout'});
  gatherGrid.root.setAttribute('data-npc-gather-grid','');
  jobRow.append(jobLabel);
  controls.append(jobRow,modeButtons,surveyReset,goalRow,goalHint,areaTools,areaHint,workDetail,storageHint);
  sidebar.append(pickerTitle,gatherGrid.root,gatherSave,craftGrid.root,preview,craftControls);
  layout.append(controls,sidebar);panels[0].append(layout);
  woodSelect.addEventListener('change',()=>act('woodtype '+id+' '+woodSelect.value));
  oreSelect.addEventListener('change',()=>act('ore '+id+' '+oreSelect.value));
  jobs.addEventListener('change',()=>act('crew '+id+' '+jobs.value));
  const bagHelp=make('small'),bag=make('div',{className:'npc-colony-bag'}),give=button(()=>act('give '+id));
  const slot=Array.from({length:36},(_,i)=>{const b=button(()=>act('take '+id+' '+i));b.className='sv-slot npc-inventory-cell';bag.append(b);return b;});
  panels[1].append(bagHelp,bag,give);
  const stockInfo=make('small'),homeInfo=make('small'),filter=select(['all','wood','mineral','match','off']),priority=select(['normal','high','low']);
  const stockPicker=select(['']),stockState=make('small',{hidden:true}),stockLabel=make('input',{type:'text',maxLength:64,hidden:true});
  stockLabel.setAttribute('data-stock-name','');
  stockPicker.setAttribute('data-npc-stock-list','');
  let picked='',stockRows=[];
  const stock=button(()=>{
    if(!picked){act('stock '+id+' '+filter.value+(filter.value==='off'?'':' '+priority.value),true);return;}
    const removal=filter.value==='off';
    if(!removal&&parseCompanionName(stockLabel.value)===undefined){
      const f=el('feedback');f.hidden=false;f.dataset.error='true';f.textContent=lang().badName;return;
    }
    const ok=editStock?.(id,picked,filter.value,priority.value,stockLabel.value);
    const f=el('feedback');f.hidden=false;f.dataset.error=String(!ok);
    f.textContent=ok?(removal?ui('Stockpile marker removed. Chest contents were not changed.','ยกเลิกหีบงานแล้ว ของในหีบไม่เปลี่ยน'):ui('Stockpile settings saved.','บันทึกการตั้งค่าหีบงานแล้ว')):ui('Stockpile settings could not be saved.','บันทึกการตั้งค่าหีบงานไม่ได้');
    if(ok&&removal){picked='';filter.value='all';priority.value='normal';}
    paint();
  }),home=button(()=>act('base '+id,true));
  stock.setAttribute('data-npc-stock-save','');
  const bed=button(()=>act('bunk '+id,true)),back=button(()=>act('return '+id,true));
  const baseRow=make('div',{className:'npc-order-actions'});baseRow.append(filter,priority);
  filter.addEventListener('change',paintStockAction);
  stockPicker.addEventListener('change',()=>{
    picked=stockPicker.value;
    const row=stockRows.find(x=>x.key===picked);
    filter.value=row?.filter??'all';priority.value=row?.priority??'normal';stockLabel.value=row?.name??'';paintStockAction();
  });
  panels[2].append(stockInfo,stockPicker,stockState,stockLabel,baseRow,stock,homeInfo,home,bed,back);
  function stockStatus(state){
    return {ready:ui('Chest present','พบหีบ'),unloaded:ui('Area not loaded','พื้นที่ยังไม่โหลด'),
      missing:ui('Chest missing','ไม่พบหีบ'),blocked:ui('Chest blocked','หีบถูกบัง')}[state]??'';
  }
  function paintStockAction(){
    const row=picked?stockRows.find(x=>x.key===picked):null;
    stockState.hidden=stockLabel.hidden=!row;
    stockLabel.disabled=filter.value==='off';stockLabel.placeholder=ui('Chest name (optional)','ชื่อหีบ (ไม่บังคับ)');
    stockLabel.setAttribute('aria-label',stockLabel.placeholder);
    if(row)stockState.textContent=stockStatus(row.state);
    stock.textContent=!row?ui('Set stockpile','ตั้งหีบงาน'):(filter.value==='off'?ui('Remove stockpile marker','ยกเลิกหีบงาน'):ui('Save chest settings','บันทึกการตั้งค่าหีบ'));
    priority.disabled=filter.value==='off';
  }
  const options=(e,labels)=>[...e.options].slice(0,labels.length).forEach((o,i)=>o.textContent=labels[i]);
  function stockExactChoices(){
    const value=filter.value;
    filter.querySelector('optgroup')?.remove();
    const group=make('optgroup',{label:ui('Only this item','รับเฉพาะไอเทมนี้')});
    for(const {id,name} of stockChoices?.()??[])group.append(make('option',{value:'exact:'+id,textContent:name}));
    if(group.children.length)filter.append(group);
    for(const value of new Set(stockRows.map(row=>row.filter))){
      if(!value.startsWith('list:')&&!value.startsWith('restrict:'))continue;
      const ids=value.slice(value.indexOf(':')+1).split(',');
      const text=ids.slice(0,2).map(id=>stockName?.(id)??id).join(', ')+(ids.length>2?' +'+(ids.length-2):'');
      group.append(make('option',{value,textContent:ui('Saved list: ','รายการที่ตั้งไว้: ')+text}));
    }
    filter.value=[...filter.options].some(o=>o.value===value)?value:'all';
  }
  function paintColony(m){
    const c=m.colony,labels=ui(['Work','Inventory','Base','More'],['งาน','กระเป๋า','ฐาน','อื่น ๆ']);
    buttonsTabs.forEach((b,i)=>{
      b.hidden=!m.survival&&(i===1||i===2);
      b.textContent=labels[i];b.setAttribute('aria-pressed',String(tab===i));panels[i].hidden=tab!==i||b.hidden;
    });
    jobRow.hidden=!m.survival;jobLabel.textContent=ui('Recurring work','งานประจำ');
    jobs.value=c?.mode??'off';jobs.disabled=!!m.portal;
    modeButtons.hidden=!m.survival;
    const modeLabels=ui(['Off','Wood','Ore / blocks','Wood and blocks','Craft / build'],['หยุดงาน','ไม้','แร่ / บล็อก','ไม้และบล็อก','คราฟ / ตั้งสถานี']);
    modes.forEach((e,i)=>{e.textContent=modeLabels[i];e.setAttribute('aria-pressed',String(jobs.value===modeValues[i]));e.disabled=!!m.portal;});
    gatherGrid.root.hidden=gatherSave.hidden=!m.survival||jobs.value==='off'||jobs.value==='craft';
    craftGrid.root.hidden=craftControls.hidden=!m.survival||jobs.value!=='craft';
    sidebar.hidden=gatherGrid.root.hidden&&craftGrid.root.hidden;
    dialog.classList.toggle('npc-order-wide',tab===0&&!sidebar.hidden);
    pickerTitle.textContent=jobs.value==='craft'?ui('Craft and smelt','คราฟและถลุง'):ui('Blocks to gather','บล็อกที่จะเก็บ');
    craftSave.textContent=ui('Save recipe','บันทึกสูตร');
    craftSave.disabled=!!m.portal;
    if(tab===0&&!craftGrid.root.hidden)craftGrid.set(craftChoices?.()??[],c?.craftItem?[c.craftItem]:[]);
    paintCraftPreview(m);
    gatherSave.textContent=ui('Save blocks to gather','บันทึกบล็อกที่จะหา');
    gatherSave.disabled=!!m.portal;
    surveyReset.hidden=gatherSave.hidden||!c?.survey;
    surveyReset.textContent=ui('Survey again','สำรวจใหม่');
    if(tab===0&&!gatherGrid.root.hidden){
      const oldOre={iron:'iron_ore',coal:'coal_ore',shard:'fractured_ore'}[c?.oreTarget];
      const selected=c?.gatherList??[c?.woodTarget==='any'?null:c?.woodTarget,oldOre].filter(Boolean);
      gatherGrid.set((gatherChoices?.()??[]).filter(row=>jobs.value==='both'||row.kind===jobs.value),selected);
    }
    const product=c?.mode==='craft'?c.craftItem:null;
    goalRow.hidden=goalHint.hidden=!m.survival||c?.mode==='off'||!c?.mode||!!craftIsStation?.(product);
    goalInput.placeholder=ui('0 = continuous','0 = ทำต่อเนื่อง');goalInput.setAttribute('aria-label',ui('Delivery goal this round','ยอดส่งของรอบนี้'));
    goalSet.textContent=ui('Start quota','เริ่มนับยอด');goalSet.disabled=!!m.portal;
    const productName=product?(stockName?.(product)??product)+' · ':'';
    const batchLabel=c?.deliveryGoal?.batch&&product?ui('One batch · ','หนึ่งรอบ · '):'';
    goalHint.textContent=c?.deliveryGoal?batchLabel+productName+ui('Delivered ','ส่งแล้ว ')+Math.min(c.deliveryGoal.count,m.goalDelivered??0)+' / '+c.deliveryGoal.count:ui('No delivery limit','ไม่จำกัดยอด');
    areaTools.hidden=areaHint.hidden=!m.survival;
    options(areaSelect,ui(['4 blocks','8 blocks','12 blocks','24 blocks'],['4 บล็อก','8 บล็อก','12 บล็อก','24 บล็อก']));
    areaSelect.setAttribute('aria-label',ui('Work radius','รัศมีเขตงาน'));
    areaSet.textContent=ui('Mark work area','กำหนดเขตงาน');
    areaClear.textContent=ui('Clear area','ล้างเขต');areaClear.hidden=!c?.workArea;
    areaSet.disabled=!!m.portal;
    areaHint.textContent=c?.workArea?ui('Search origin: ','จุดเริ่มสำรวจ: ')+c.workArea.radius+ui(' blocks initially · ',' บล็อกแรก · ')+[c.workArea.x,c.workArea.y,c.workArea.z].map(Math.floor).join(', '):ui('No fixed work area','ยังไม่ได้กำหนดเขตงาน');
    if(m.surveyProgress&&c?.mode!=='off'){
      const s=m.surveyProgress;
      areaHint.textContent+=' · '+(s.active?ui('Working','ดำเนินการ'):ui('Surveying','กำลังสำรวจ'))+' ['+s.key+'] · '+ui('Checked ','ตรวจแล้ว ')+s.checked+ui(' chunks',' ชังก์');
    }
    woodRow.hidden=!m.survival||!['wood','both'].includes(c?.mode);
    if(!woodRow.hidden&&tab===0){
      const choices=woodChoices?.()??[];
      woodLabel.textContent=ui('Wood species','ชนิดไม้ที่จะเก็บ');
      woodSelect.replaceChildren(make('option',{value:'any',textContent:ui('Any wood','ไม้ทุกชนิด')}),
        ...choices.map(({id,name})=>make('option',{value:id,textContent:ui(name,({oak_log:'โอ๊ก',pine_log:'สน',poplar_log:'ป็อปลาร์',birch_log:'เบิร์ช',cherry_log:'เชอร์รี'})[id]??name)})));
      woodSelect.value=choices.some(x=>x.id===c?.woodTarget)?c.woodTarget:'any';woodSelect.disabled=!!m.portal;
    }
    oreRow.hidden=!m.survival||!['ore','both'].includes(c?.mode);
    oreLabel.textContent=ui('Ore target','ชนิดแร่ที่จะขุด');
    const oreNames=ui(['Any ore','Iron','Coal','Fractured shards'],['แร่ทุกชนิด','เหล็ก','ถ่านหิน','เศษผลึก']);
    options(oreSelect,oreNames);oreSelect.value=c?.oreTarget??'any';oreSelect.disabled=!!m.portal;
    const detail=tab===0&&m.survival?m.workDetail:null;
    workDetail.hidden=!detail;
    if(detail){
      const item=id=>({wood:ui('logs','ไม้ท่อน'),fuel:ui('fuel','เชื้อเพลิง'),oak_log:ui('oak log','ไม้โอ๊ก'),oak_planks:ui('oak planks','ไม้โอ๊กแปรรูป'),cobble:ui('cobblestone','หินกรวด'),
        iron_ore:ui('iron ore','แร่เหล็ก'),raw_iron:ui('raw iron','เหล็กดิบ'),iron_ingot:ui('iron ingot','แท่งเหล็ก'),
        furnace:ui('furnace','เตา'),crafting_table:ui('crafting table','โต๊ะคราฟ'),repair_bench:ui('repair bench','โต๊ะซ่อม'),
        wooden_pickaxe:ui('wooden pickaxe','อีเต้อไม้'),stone_pickaxe:ui('stone pickaxe','อีเต้อหิน'),stick:ui('sticks','ไม้แท่ง')})[id]??stockName?.(id)??id??'';
      const phase={gather:ui('Gathering ','กำลังเก็บ '),search:ui('Looking for ','กำลังหา '),missing:ui('Still needs ','ยังขาด '),
        'to-table':ui('Going to the table to make ','เดินไปโต๊ะคราฟเพื่อทำ '),craft:ui('Making ','กำลังคราฟ '),
        'to-furnace':ui('Going to the furnace for ','เดินไปเตาเพื่อทำ '),smelt:ui('Smelting ','กำลังถลุง '),
        'to-repair':ui('Taking to the repair bench: ','นำไปโต๊ะซ่อม: '),repair:ui('Repairing ','กำลังซ่อม '),
        place:ui('Setting up ','กำลังตั้ง '),'no-spot':ui('No safe spot for ','ยังไม่มีที่วาง '),done:ui('Complete: ','เสร็จแล้ว: ')}[detail.phase];
      workDetail.textContent=phase+item(detail.item)+(detail.product&&detail.product!==detail.item?ui(' · goal: ',' · เป้าหมาย: ')+item(detail.product):'');
    }
    const state=tab===0&&m.survival&&c?.mode&&c.mode!=='off'?storage?.(m.id):null;
    storageHint.hidden=!state;
    if(state){
      const notes={
        clearing:ui('Stepping aside to free the chest for the next worker.','กำลังเดินหลบให้คนถัดไปใช้หีบ'),
        unassigned:ui('No stockpile assigned. Set a chest in Base.','ยังไม่ได้ตั้งหีบงาน ตั้งได้ในแท็บฐาน'),
        unavailable:ui('No usable stockpile nearby. Check the chest or mark one closer.','ไม่พบหีบงานที่ใช้ได้ใกล้ ๆ ตรวจหีบเดิมหรือตั้งหีบใหม่ให้ใกล้ขึ้น'),
        filter:ui('No nearby stockpile accepts this cargo. Check chest filters in Base.','ไม่มีหีบใกล้ ๆ รับของชุดนี้ ลองตรวจตัวกรองหีบในแท็บฐาน'),
        full:ui('Every nearby stockpile that accepts the cargo is full.','หีบใกล้ ๆ ที่รับของชุดนี้ได้เต็มหมด'),
        queue:ui('Waiting for another worker to use the chest first.','กำลังรอคนงานคนอื่นใช้หีบก่อน'),
        access:ui('There is room in a chest, but the worker has no usable approach.','หีบยังมีที่ว่าง แต่คนงานเข้าไม่ถึง ลองเปิดทางหน้าหีบ'),
        retry:ui('Rechecking stockpiles on the next work cycle.','จะตรวจหีบอีกครั้งในรอบงานถัดไป'),
      };
      storageHint.textContent=notes[state.reason]+(state.cargo?ui('  •  To deliver: ','  •  ของรอส่ง: ')+state.cargo:'');
    }
    options(jobs,ui(['Off','Wood','Ore / blocks','Wood and blocks'],['หยุดงาน','หาไม้','หาแร่','หาไม้และแร่']));
    options(filter,ui(['Accept all','Wood only','Minerals and stone','Match existing items','Unassign chest'],['รับทุกอย่าง','รับเฉพาะไม้','รับแร่และหิน','รับเฉพาะชนิดที่มีอยู่','ยกเลิกใช้หีบนี้']));
    const brokenCount=tab===1?(c?.bag??[]).filter(s=>s&&(toolLife?.(s.id)??0)>0&&(s.wear??0)>=toolLife(s.id)).length:0;
    bagHelp.textContent=ui('Click a slot to take its items','คลิกช่องเพื่อรับของคืน')+(brokenCount?ui(' · Broken: ',' · พัง: ')+brokenCount:'');
    give.textContent=ui('Give selected stack','ให้ของจากช่องที่ถือ');
    if(tab===2&&m.survival){
      stockRows=stockList?.()??[];stockExactChoices();
      if(picked&&!stockRows.some(row=>row.key===picked)){picked='';filter.value='all';priority.value='normal';}
      stockPicker.setAttribute('aria-label',ui('Select a stockpile','เลือกหีบงาน'));
      stockPicker.replaceChildren(make('option',{value:'',textContent:ui('Set a new chest','ตั้งหีบในโลก')}),
        ...stockRows.map(row=>make('option',{value:row.key,textContent:(row.name?row.name+' · ':'')+row.key.replaceAll(',',', ')+' · '+stockStatus(row.state)})));
      stockPicker.value=picked;
      paintStockAction();
    }
    options(priority,ui(['Normal priority','Send here first','Use as fallback'],['ลำดับปกติ','ส่งก่อน','หีบสำรอง']));
    priority.setAttribute('aria-label',ui('Stockpile priority','ลำดับหีบงาน'));
    filter.setAttribute('aria-label',ui('Stockpile filter','ตัวกรองหีบงาน'));
    priority.disabled=filter.value==='off';
    stockInfo.textContent=ui('Stockpiles: ','หีบงาน: ')+m.stockCount+(m.stockHigh?' · '+ui('Preferred ','ส่งก่อน ')+m.stockHigh:'')+(m.stockLow?' · '+ui('Fallback ','สำรอง ')+m.stockLow:'');
    home.textContent=ui('Mark home','ตั้งจุดกลับบ้าน');bed.textContent=ui('Assign spawn bed','ตั้งเตียงเกิด');
    back.textContent=ui('Return home','กลับบ้าน');back.disabled=!c?.home;
    const fmt=p=>[p.x,p.y,p.z].map(Math.floor).join(', ');
    homeInfo.textContent=(c?.home?'⌂ '+fmt(c.home):ui('No home','ยังไม่ตั้งบ้าน'))+' · '+(c?.bed?'▰ '+fmt(c.bed):ui('Bed: world spawn','เตียง: ใช้จุดเกิดโลก'));
    if(tab===1)slot.forEach((b,i)=>{
      const s=c?.bag[i],life=s?(toolLife?.(s.id)??0):0,left=Math.max(0,life-(s?.wear??0)),broken=life>0&&left===0;
      const worn=life>0&&left>0&&left/life<=.2;
      b.disabled=!s;b.classList.toggle('npc-item-broken',broken);b.classList.toggle('npc-item-worn',worn);
      const nodes=[];
      if(s&&icon)nodes.push(icon(s.id));
      if(s?.count>1)nodes.push(make('span',{textContent:s.count}));
      if(life){
        if(broken)nodes.push(make('b',{className:'npc-tool-badge',textContent:'×'}));
        const meter=make('i',{className:'npc-tool-meter'});meter.style.setProperty('--npc-life',100*left/life+'%');nodes.push(meter);
      }
      b.replaceChildren(...nodes);
      b.title=s?(stockName?.(s.id)??s.id)+(life?' · '+(broken?ui('Broken','พัง'):ui('Durability','ความทนทาน')+' '+left+'/'+life):''):'';
      b.setAttribute('aria-label',s?b.title+' ×'+s.count:ui('Slot ','ช่อง ')+(i+1));
    });
    const status={
      'no-trees':ui('No trees in range · move or expand area','ไม่พบต้นไม้ ลองย้ายหรือขยายเขต'),
      'placed-wood':ui('Placed logs protected','ไม้ที่วางเองได้รับการป้องกัน'),
      'protected-wood':ui('Trees in protected zone','ต้นไม้อยู่ในเขตคุ้มครอง'),
      'wood-blocked':ui('Tree found · no safe approach','พบต้นไม้ แต่เข้าตัดไม่ได้'),
      'mine-exit':ui('Walking up the mine stairs','กำลังเดินขึ้นจากเหมือง'),
      dig:ui('Digging stairs to ore','กำลังขุดทางลงหาแร่'),
      'survey-wood':ui('Searching for trees','เดินสำรวจหาต้นไม้'),
      'survey-ore':ui('Searching for exposed blocks','เดินสำรวจหาบล็อกที่ขุดถึง'),
      'taking-wood':ui('Taking tool supplies from stock','กำลังหยิบไม้ทำเครื่องมือจากหีบ'),
      'tool-wood':ui('Finding wood for tools','หาไม้ทำเครื่องมือ'),
      'tool-stone':ui('Finding stone for tools','หาหินทำเครื่องมือ'),
      'tool-ore':ui('Finding ore for tools','หาแร่ทำเครื่องมือ'),
      'choose-product':ui('Choose a recipe','เลือกของที่จะคราฟ'),'station-ready':ui('Station ready','ตั้งสถานีพร้อมแล้ว'),'station-busy':ui('Waiting for a furnace','รอเตาว่าง'),'station-blocked':ui('No safe place for a station','ไม่มีที่โล่งให้วางสถานี'),'placing-station':ui('Placing station','กำลังวางสถานี'),'smelting':ui('Smelting iron','กำลังถลุงเหล็ก'),'filter-empty':ui('Selected blocks do not match this job','บล็อกที่เลือกไม่ตรงกับประเภทงาน'),'goal-done':ui('Delivery goal complete','ส่งครบแล้ว พักงาน'),'walking-area':ui('Walking to work area','กำลังเดินไปเขตงาน'),'area-blocked':ui('Cannot reach work area','ยังไปไม่ถึงเขตงาน'),'area-empty':ui('No reachable resource in the work area','ไม่พบทรัพยากรที่เดินถึงในเขตงาน'),'wood-empty':ui('No reachable selected wood','ยังไม่พบไม้ที่เลือกในระยะเดินถึง'),'ore-empty':ui('No reachable selected ore','ยังไม่พบแร่ที่เลือกในระยะเดินถึง'),repairing:ui('Repairing a tool','กำลังซ่อมเครื่องมือ'),wood:ui('Gathering wood','หาไม้'),stone:ui('Gathering stone for tools','หาหินทำเครื่องมือ'),
      ore:ui('Mining ore','หาแร่'),crafting:ui('Crafting tools','คราฟเครื่องมือ'),hauling:ui('Hauling to chest','ขนเข้าหีบ'),
      returning:ui('Returning home','เดินกลับบ้าน'),'no-stock':ui('Needs a stockpile','รอตั้งหีบ'),
      'clearing-stock':ui('Clearing the chest entrance','กำลังหลบออกจากหีบ'),
      'storage-busy':ui('Waiting to deposit','รอส่งของเข้าหีบ'),'pack-full':ui('Inventory full','กระเป๋าเต็ม'),'no-resource':ui('No reachable resource','ยังไม่พบทรัพยากร'),
      'needs-material':ui('Needs materials','ขาดวัสดุ')};
    if(m.escapeBlocked)el('status').textContent=ui('Trying to get clear','กำลังหาทางออกจากบล็อกที่ทับ')+' · HP '+m.hp+'/20';
    else if((c?.mode&&c.mode!=='off'||c?.returning)&&status[m.colonyIntent])el('status').textContent=status[m.colonyIntent]+(m.colonyIntent==='hauling'&&m.stockDestination?' → '+m.stockDestination:'')+' · HP '+m.hp+'/20';
  }
  const lang=()=>copy[document.documentElement.lang?.startsWith('th')?'th':'en'];
  function paint(){
    const m=read(id),t=lang();
    if(!m)return false;
    for(const e of dialog.querySelectorAll('[data-npc-copy]'))e.textContent=t[e.dataset.npcCopy];
    el('title').textContent=companionName(m,t.title);
    el('status').textContent=(m.going?t.going:m.wait?t.waiting:m.portal?t.portal:m.work==='wood'?t.wooding:m.work==='ore'?t.oring:m.carry?t.returning:m.fetch?t.fetching:m.blocked==='path'?t.path:t.following)+(m.survival?' · HP '+m.hp+'/20':'');
    el('hint').textContent=m.survival?t.view:t.survival;
    paintColony(m);
    el('radius').disabled=!m.survival||m.fetch||m.portal;
    el('lamp').value=m.lamp;
    for(const b of buttons){
      const action=b.dataset.npcAction;
      b.disabled=['fetch','wood','ore'].includes(action)&&(!m.survival||m.fetch||m.work||m.going||m.portal);
      if(action==='follow'||action==='wait')b.dataset.active=String(action==='wait'?m.wait:!m.wait);
      if(action==='debug')b.setAttribute('aria-pressed',String(m.debug));
      if(action==='track'){b.setAttribute('aria-pressed',String(m.tracked));b.textContent=m.tracked?t.trackOff:t.track;}
      if(action==='watch'){b.setAttribute('aria-pressed',String(m.watch));b.textContent=m.watch?t.lampOn:t.lampOff;}
    }
    return true;
  }
  function close(continuePlay=true){
    if(!dialog.open)return;
    dialog.close();id=null;resume(continuePlay);
  }
  function open(actor){
    if(dialog.open||!read(actor?.id))return false;
    id=actor.id;tab=0;recipeIndex=0;previewItem=null;goalInput.value=String(read(id)?.colony?.deliveryGoal?.count??'');areaSelect.value=String(read(id)?.colony?.workArea?.radius??8);picked='';stockRows=[];filter.value='all';priority.value='normal';el('feedback').hidden=true;el('feedback').textContent='';
    el('radius').value='10';el('advanced').open=false;el('name').value=read(id).name??'';
    if(!paint())return false;
    dialog.showModal();suspend();
    el('done').focus({preventScroll:true});
    return true;
  }
  dialog.addEventListener('cancel',e=>{e.preventDefault();close();});
  // Opening from touch pointerdown can retarget its pending click to the modal backdrop.
  // Close only via Escape or Back to game.
  el('done').addEventListener('click',()=>close());
  function editName(raw){
    const f=el('feedback'),ok=rename?.(id,raw),t=lang();
    f.hidden=false;f.dataset.error=String(!ok);f.textContent=ok?t.accepted:t.badName;
    if(ok){el('name').value=read(id)?.name??'';paint();}
  }
  el('name-form').addEventListener('submit',e=>{e.preventDefault();editName(el('name').value);});
  el('name-reset').addEventListener('click',()=>editName(''));
  el('lamp').addEventListener('change',()=>{
    const m=read(id);if(!m){close();return;}
    const reply=run('/npc lamp '+id+' '+el('lamp').value)?.[0],f=el('feedback');
    f.hidden=false;f.dataset.error=String(reply?.kind==='error');
    f.textContent=reply?.kind==='error'?reply.text:lang().accepted;
    paint();
  });
  for(const button of buttons)button.addEventListener('click',()=>{
    const m=read(id);if(!m){close();return;}
    const action=button.dataset.npcAction,t=lang();
    const cmd={
      follow:'come '+id,wait:'wait '+id,wood:'gather '+id+' wood',ore:'gather '+id+' ore',fetch:'fetch '+id+' '+el('radius').value,
      skin:'skin '+id+' file',model:'model '+id+' file',reset:'model '+id+' reset',
      debug:'debug '+(m.debug?'off':'on'),watch:'watch '+id+' '+(m.watch?'off':'on'),track:'track '+(m.tracked?'off':id),go:'go '+id
    }[action];
    if(!cmd)return;
    const message=run('/npc '+cmd)?.[0];
    if(action==='go'&&message?.kind!=='error'){close();return;}
    const f=el('feedback');
    f.hidden=false;f.dataset.error=String(message?.kind==='error');
    f.textContent=message?.kind==='error'?message.text:action==='skin'||action==='model'?t.loading:t.accepted;
    paint();
  });
  return {open,close,get isOpen(){return dialog.open;}};
}
