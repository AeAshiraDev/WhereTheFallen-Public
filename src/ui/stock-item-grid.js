export function makeStockItemGrid({makeIcon,thai=()=>false,onChange=()=>{},multiple=true,emptyMode=multiple?"any":"recipe"}){
  const make=(tag,props={})=>Object.assign(document.createElement(tag),props);
  const root=make('div',{className:'stock-grid-editor'}),bar=make('div',{className:'stock-grid-toolbar'}),grid=make('div',{className:'stock-grid-items sv-book'});
  const search=make('input',{type:'search'}),clear=make('button',{type:'button',className:'sv-control'}),summary=make('small');
  const review=make('button',{type:'button',className:'sv-control'}),feedback=make('small',{className:'stock-grid-name'}),meta=make('div',{className:'stock-grid-meta'});
  review.setAttribute('data-stock-grid-review','');feedback.setAttribute('data-stock-grid-name','');
  search.setAttribute('data-stock-grid-search','');clear.setAttribute('data-stock-grid-clear','');summary.setAttribute('aria-live','polite');
  let rows=[],picked=new Set(),matches=[],drawn=0,reviewing=false,savedQuery='';
  const t=(en,th)=>thai()?th:en;
  const value=()=>[...picked].sort();
  const normalize=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[_\s-]+/g,' ').trim();
  const nameHint=()=>t('Point to an item to see its name','ชี้หรือแตะช่องเพื่อดูชื่อไอเทม');
  function paint(){
    const q=normalize(search.value),bits=q.split(' ').filter(Boolean);
    matches=rows.filter(r=>(!reviewing||picked.has(r.id))&&bits.every(bit=>r.query.includes(bit)));
    if(q){
      const rank=r=>r.idKey===q||r.nameKey===q?0:r.idKey.startsWith(q)||r.nameKey.startsWith(q)?1:2;
      matches.sort((a,b)=>rank(a)-rank(b));
    }else if(!multiple&&picked.size)matches.sort((a,b)=>Number(picked.has(b.id))-Number(picked.has(a.id)));
    grid.replaceChildren();grid.scrollTop=0;drawn=0;appendPage();feedback.textContent=reviewing&&matches.length===1?matches[0].name:nameHint();
    if(!matches.length)grid.append(make('small',{className:'stock-grid-empty',textContent:reviewing&&!picked.size?t('No items selected','ยังไม่ได้เลือกไอเทม'):t('No matching items','ไม่พบไอเทมที่ค้นหา')}));
    update(false);
  }
  function appendPage(){
    const end=Math.min(matches.length,drawn+60),fragment=document.createDocumentFragment();
    for(const {id,name,icon=id} of matches.slice(drawn,end)){
      const b=make('button',{type:'button',className:'sv-recipe sv-recipe-ready stock-grid-tile',title:name});
      b.dataset.stockGridId=id;
      b.setAttribute('aria-label',name);b.setAttribute('aria-pressed',String(picked.has(id)));
      const graphic=makeIcon?.(icon);if(graphic)b.append(graphic);else b.textContent=name;
      const showName=()=>{feedback.textContent=name;};
      b.addEventListener('pointerenter',showName);b.addEventListener('focus',showName);
      b.addEventListener('click',()=>{
        if(picked.has(id))picked.delete(id);
        else{
          if(!multiple){picked.clear();grid.querySelector('[aria-pressed=true]')?.setAttribute('aria-pressed','false');}
          picked.add(id);
        }
        b.setAttribute('aria-pressed',String(picked.has(id)));
        if(reviewing&&!picked.has(id)){
          const next=[...grid.querySelectorAll('.stock-grid-tile')].filter(tile=>tile!==b);
          const nextId=(next.find(tile=>tile.parentElement===b.parentElement.nextElementSibling)??next.at(-1))?.dataset.stockGridId;
          paint();
          ([...grid.querySelectorAll('.stock-grid-tile')].find(tile=>tile.dataset.stockGridId===nextId)??review).focus({preventScroll:true});
        }else showName();
        update();
      });
      const cell=make('div',{className:'sv-book-entry'});cell.append(b);fragment.append(cell);
    }
    drawn=end;grid.append(fragment);
  }
  function extend(){
    if(drawn<matches.length&&grid.clientHeight>0&&grid.scrollTop+grid.clientHeight>=grid.scrollHeight-36)appendPage();
  }
  function update(notify=true){
    summary.textContent=picked.size?t('Selected: ','เลือกแล้ว ')+picked.size:emptyMode==='recipe'?
      t('Choose one recipe','เลือกสูตร 1 อย่าง'):emptyMode==='default'?t('Uses default targets','ใช้เป้าหมายตามงานเดิม'):t('Accepts any item','รับไอเทมทุกชนิด');
    review.textContent=reviewing?t('All items','ดูทั้งหมด'):t('Review selected','ดูที่เลือก');
    review.setAttribute('aria-pressed',String(reviewing));
    review.hidden=!multiple;
    review.disabled=!reviewing&&picked.size===0;
    if(notify)onChange(value());
  }
  grid.addEventListener('scroll',extend,{passive:true});
  grid.addEventListener('focusin',e=>{if(grid.lastElementChild?.contains(e.target)&&drawn<matches.length)appendPage();});
  new ResizeObserver(extend).observe(grid);
  search.addEventListener('input',paint);
  search.addEventListener('keydown',event=>{
    if(event.key==='ArrowDown'&&grid.querySelector('.stock-grid-tile')){
      event.preventDefault();grid.querySelector('.stock-grid-tile').focus();
    }
  });
  review.addEventListener('click',()=>{
    reviewing=!reviewing;
    if(reviewing){savedQuery=search.value;search.value='';}
    else search.value=savedQuery;
    paint();
    if(review.disabled)search.focus();
  });
  clear.addEventListener('click',()=>{
    picked.clear();
    if(reviewing)paint();
    else grid.querySelectorAll('[aria-pressed=true]').forEach(b=>b.setAttribute('aria-pressed','false'));
    update();
  });
  bar.append(search,clear);meta.append(summary,review);root.append(bar,grid,feedback,meta);
  return {root,value,set(list,initial=[]){
    rows=list.map(row=>{
      const idKey=normalize(row.id),nameKey=normalize(row.name);
      return {...row,idKey,nameKey,query:idKey+' '+nameKey};
    });picked=new Set(initial);reviewing=false;savedQuery='';search.value='';
    search.placeholder=t('Search items','ค้นหาไอเทม');search.setAttribute('aria-label',search.placeholder);
    clear.textContent=t('Clear selection','ล้างที่เลือก');paint();
  }};
}
