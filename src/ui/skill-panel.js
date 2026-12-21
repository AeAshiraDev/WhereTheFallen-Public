import {SKILL_LANES,nextSkillSlot,SKILL_XP_RATE} from '../survival/skill-progress.js?v=driver1';
import {skillIcon} from '../art/skill-icons.js?v=driver1';

const WIDTH=290, ROW=58, HEADER=56, GAP=14, entries=Object.entries(SKILL_LANES);
const HEIGHT=HEADER+Math.max(...entries.map(([,def])=>Math.ceil(def.nodes.length/2)))*ROW+5;
const node=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt)e.textContent=txt;return e;};
function path(d){
  const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('d',d);return e;
}
export function makeSkillPanel(panel,skills,{close,effectLimit=()=>'',roomRole=()=>''}){
  const $=s=>panel.querySelector(s),tabs=$('[data-skill-tabs]'),view=$('[data-skill-view]'),board=$('[data-skill-board]');
  const title=$('[data-skill-title]'),level=$('[data-skill-level]'),meter=$('[data-skill-meter]'),slot=$('[data-skill-slots]');
  const detail=$('[data-skill-detail]'),name=$('[data-skill-name]'),effect=$('[data-skill-effect]'),unlock=$('[data-skill-unlock]'),equip=$('[data-skill-equip]');
  const iconBox=$('[data-skill-icon]'),note=$('[data-skill-note]'),activity=$('[data-skill-activity]');
  let lane=entries[0][0],selection=entries[0][1].nodes[0].id,cam={x:0,y:0,s:1},revision=-1,gesture=null,dragged=false,focus=null;
  let w=1,h=1,cols=3,minZoom=.2,built=false;
  const pointers=new Map(),branches=new Map();

  const tooltip=node('aside','skill-tooltip'),tipName=node('strong'),tipStatus=node('small'),tipText=node('ul','skill-effect-list');
  tooltip.hidden=true;tooltip.id='skill-card-tip';tooltip.setAttribute('role','tooltip');
  tooltip.append(tipName,tipStatus,tipText);panel.append(tooltip);
  const warning=node('aside','skill-slot-warning');warning.hidden=true;warning.setAttribute('role','status');panel.append(warning);
  let warningTimer=0;
  function clearWarning(){clearTimeout(warningTimer);warning.hidden=true;warning.textContent='';}
  function warnSlots(event,anchor){
    clearWarning();clearTip();warning.hidden=false;warning.textContent='Skill slots full';
    const bounds=panel.getBoundingClientRect(),r=anchor.getBoundingClientRect();
    const x=event.detail?event.clientX:r.left+r.width/2,y=event.detail?event.clientY:r.top+r.height/2;
    const w=warning.offsetWidth,h=warning.offsetHeight;
    const left=x-bounds.left+13,top=y-bounds.top+15;
    warning.style.left=Math.max(6,Math.min(bounds.width-w-6,left))+'px';
    warning.style.top=Math.max(6,Math.min(bounds.height-h-6,top+h>bounds.height-6?y-bounds.top-h-12:top))+'px';
    warningTimer=setTimeout(clearWarning,1650);
  }
  let peek=null;
  function clearTip(){
    peek?.button.removeAttribute('aria-describedby');peek=null;tooltip.hidden=true;
  }
  const showEffects=(list,n,lane)=>list.replaceChildren(...n.effects.map((t,i)=>{
    const limit=effectLimit(lane,n,i);
    return node('li',limit?'skill-effect-limited':'',limit?t+' ('+limit+')':t);
  }));
  function paintTip(){
    if(!peek||panel.hidden)return;
    const {id,n,button}=peek;
    const {level,active}=skills.view(id),on=active.includes(n.id);
    tipName.textContent=n.name;showEffects(tipText,n,id);
    tipStatus.textContent=on?'EQUIPPED':level<n.level?'UNLOCKS AT LV '+n.level:'UNLOCKED · LV '+n.level;
    tooltip.style.setProperty('--tip-accent',SKILL_LANES[id].color);
    tooltip.hidden=false;
    const r=button.getBoundingClientRect(),p=panel.getBoundingClientRect(),w=tooltip.offsetWidth,h=tooltip.offsetHeight;
    let x=r.right-p.left+8,y=(r.top+r.bottom-h)/2-p.top;
    if(x+w>p.width-8)x=r.left-p.left-w-8;
    if(x<8){
      x=(r.left+r.right-w)/2-p.left;
      y=r.bottom-p.top+7;
      if(y+h>p.height-8)y=r.top-p.top-h-7;
    }
    tooltip.style.left=Math.max(8,Math.min(p.width-w-8,x))+'px';
    tooltip.style.top=Math.max(8,Math.min(p.height-h-8,y))+'px';
  }
  function showTip(id,n,button){
    if(dragged||pointers.size||panel.hidden)return;
    clearTip();peek={id,n,button};button.setAttribute('aria-describedby',tooltip.id);paintTip();
  }

  const set=()=>{
    clearTip();
    const fit=(value,size,viewSize)=>size<=viewSize?(viewSize-size)/2:Math.max(viewSize-size-12,Math.min(12,value));
    cam.x=fit(cam.x,w*cam.s,view.clientWidth);
    cam.y=fit(cam.y,h*cam.s,view.clientHeight);
    board.style.transform='translate('+cam.x+'px,'+cam.y+'px) scale('+cam.s+')';
  };
  function resize(){
    cols=view.clientWidth>=900?4:view.clientWidth>=620?3:2;
    for(const [i,[id]] of entries.entries()){
      const b=branches.get(id);b.x=(i%cols)*(WIDTH+GAP);b.y=Math.floor(i/cols)*(HEIGHT+GAP);
      b.group.style.left=b.x+'px';b.group.style.top=b.y+'px';
    }
    w=cols*(WIDTH+GAP)-GAP;h=Math.ceil(entries.length/cols)*(HEIGHT+GAP)-GAP;
    board.style.width=w+'px';board.style.height=h+'px';
    minZoom=Math.min(1.22,Math.max(.12,Math.min((view.clientWidth-16)/w,(view.clientHeight-14)/h)));
  }
  function center(x,y,s){cam={x:view.clientWidth/2-x*s,y:view.clientHeight/2-y*s,s};set();}
  function overview(){focus=null;center(w/2,h/2,minZoom);}
  function jump(id){
    focus=id;
    const b=branches.get(id);
    const scale=Math.min(1.28,(view.clientWidth-18)/WIDTH,(view.clientHeight-12)/HEIGHT);
    center(b.x+WIDTH/2,b.y+HEIGHT/2,Math.max(minZoom,scale));
  }
  function zoom(f,x=view.clientWidth/2,y=view.clientHeight/2){
    const s=Math.max(minZoom,Math.min(2.3,cam.s*f)),k=s/cam.s;
    focus=null;cam.x=x-(x-cam.x)*k;cam.y=y-(y-cam.y)*k;cam.s=s;set();
  }
  function select(id,n){lane=id;selection=n.id;note.textContent='';paint();}
  function paint(){
    if(panel.hidden)return;
    revision=skills.revision;
    const def=SKILL_LANES[lane],n=def.nodes.find(n=>n.id===selection)??def.nodes[0];
    panel.style.setProperty('--skill-accent',def.color);
    for(const [id,b] of branches){
      const v=skills.view(id), activeIds=new Set(v.active);
      b.nav.setAttribute('aria-pressed',String(id===lane));
      b.level.textContent='Lv '+v.level;
      b.rank.textContent='Lv '+v.level+'  ·  '+v.active.length+'/'+v.slots+' active';
      for(const [s,button] of b.buttons){
        button.dataset.state=activeIds.has(s.id)?'active':v.level>=s.level?'unlocked':'locked';
        const state=button.dataset.state==='active'?'equipped':button.dataset.state;
        button.setAttribute('aria-label',s.name+', Level '+s.level+', '+state);
        button.setAttribute('aria-pressed',String(state==='equipped'));
        button.dataset.selected=String(s.id===n.id);
      }
    }
    const v=skills.view(lane),active=v.active.includes(n.id),locked=v.level<n.level;
    title.textContent=def.name;level.textContent='LV '+v.level+' / 100';slot.textContent=v.active.length+' / '+v.slots+' active';
    meter.value=v.progress;meter.title=Math.floor(v.xp).toLocaleString()+' total XP';activity.textContent=(roomRole()==='guest'&&lane==='smelting'?'The host runs the shared furnaces.':def.activity+' XP x'+SKILL_XP_RATE+'.')+(nextSkillSlot(v.level,lane)?' Next slot: Lv '+nextSkillSlot(v.level,lane)+'.':'');
    detail.dataset.state=locked?'locked':active?'active':'unlocked';
    name.textContent=n.name;showEffects(effect,n,lane);unlock.textContent=locked?'Unlocks at Level '+n.level:active?'ACTIVE':'UNLOCKED / LEVEL '+n.level;
    if(iconBox.dataset.icon!==n.id){iconBox.dataset.icon=n.id;iconBox.replaceChildren(skillIcon(n.icon,def.color));}
    equip.disabled=locked;equip.textContent=locked?'Locked':active?'Unequip':'Equip skill';
    paintTip();
  }
  function graph(){
    if(built)return;built=true;tabs.replaceChildren();board.replaceChildren();
    tabs.setAttribute('aria-label','Jump to a mastery branch');
    for(const [id,def] of entries){
      const nav=node('button');nav.type='button';nav.dataset.lane=id;nav.title='Jump to '+def.name;nav.style.setProperty('--lane',def.color);
      const level=node('small');nav.append(skillIcon(def.nodes[0].icon,def.color),node('span','',def.name),level);tabs.append(nav);
      const group=node('section','skill-branch');group.dataset.skillBranch=id;group.setAttribute('aria-label',def.name);group.style.setProperty('--lane',def.color);group.style.height=HEIGHT+'px';
      const heading=node('button','skill-branch-heading');heading.type='button';heading.title='Zoom to '+def.name;
      const rank=node('small');heading.append(skillIcon(def.nodes[0].icon,def.color),node('strong','',def.name),rank);
      const lines=document.createElementNS('http://www.w3.org/2000/svg','svg');
      lines.setAttribute('viewBox','0 0 '+WIDTH+' '+HEIGHT);lines.setAttribute('aria-hidden','true');
      lines.append(path('M145 44 V51 M74 70 V51 H216 V70'));
      group.append(lines,heading);const buttons=[];
      for(const [i,n] of def.nodes.entries()){
        const x=i%2?216:74,y=HEADER+Math.floor(i/2)*ROW;
        if(i>=2)lines.append(path('M'+x+' '+(y-ROW+48)+' V'+y));
        const button=node('button','skill-node');button.type='button';button.dataset.skill=n.id;if(n.qol)button.dataset.qol='true';button.style.left=(x-66)+'px';button.style.top=y+'px';
        button.append(skillIcon(n.icon,def.color),node('span','',n.name),node('small','','LV '+n.level+(n.qol?' / QoL':'')));
        const mark=node('i','skill-equip-mark','\u2713');mark.setAttribute('aria-hidden','true');button.append(mark);
        button.addEventListener('pointerenter',e=>{if(e.pointerType!=='touch')showTip(id,n,button);});
        button.addEventListener('pointerleave',()=>{if(peek?.button===button)clearTip();});
        button.addEventListener('blur',()=>{if(peek?.button===button)clearTip();});
        button.onclick=event=>{
          if(dragged)return;
          // A rejected equip is a status message only: no detail panel update,
          // since changing its height would refit the atlas through ResizeObserver.
          if(skills.view(id).level>=n.level){
            if(toggleSkill(n.id,event,button,false))select(id,n);
          }else{clearWarning();select(id,n);if(cam.s<.58)jump(id);}
        };
        button.addEventListener('focus',()=>{if(!button.matches(':focus-visible'))return;const r=button.getBoundingClientRect(),v=view.getBoundingClientRect();if(r.left<v.left||r.right>v.right||r.top<v.top||r.bottom>v.bottom)jump(id);showTip(id,n,button);});
        buttons.push([n,button]);group.append(button);
      }
      board.append(group);branches.set(id,{group,nav,level,rank,buttons,x:0,y:0});
      const focusBranch=()=>{if(dragged)return;select(id,def.nodes.find(n=>n.id===selection)??def.nodes[0]);jump(id);};
      nav.onclick=heading.onclick=focusBranch;
    }
  }
  function pointerState(){const [a,b]=pointers.values();return b?{x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.hypot(a.x-b.x,a.y-b.y)}:a&&{...a,d:0};}
  view.onpointerdown=e=>{
    if(e.button!==0)return;
    clearTip();
    if(!pointers.size)dragged=false;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});gesture=pointerState();
    if(!e.target.closest('button')||pointers.size>1)view.setPointerCapture(e.pointerId);
  };
  view.onpointermove=e=>{
    if(!pointers.has(e.pointerId))return;
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=pointerState();
    if(!gesture)return;
    if(p.d||Math.abs(gesture.x-p.x)+Math.abs(gesture.y-p.y)>4)dragged=true;
    if(!dragged)return;
    if(!view.hasPointerCapture(e.pointerId))view.setPointerCapture(e.pointerId);
    if(p.d&&gesture.d){const r=view.getBoundingClientRect();zoom(p.d/gesture.d,gesture.x-r.left,gesture.y-r.top);}
    focus=null;cam.x+=p.x-gesture.x;cam.y+=p.y-gesture.y;set();gesture=p;
  };
  const release=e=>{pointers.delete(e.pointerId);gesture=pointerState();if(!gesture)setTimeout(()=>{if(!pointers.size)dragged=false;},0);};
  view.onpointerup=view.onpointercancel=view.onlostpointercapture=release;
  view.addEventListener('wheel',e=>{e.preventDefault();const r=view.getBoundingClientRect();zoom(Math.exp(-Math.sign(e.deltaY)*.14),e.clientX-r.left,e.clientY-r.top);},{passive:false});
  $('[data-skill-plus]').onclick=()=>zoom(1.22);$('[data-skill-minus]').onclick=()=>zoom(1/1.22);
  const fit=$('[data-skill-fit]');fit.textContent='Overview';fit.onclick=overview;
  $('[data-skill-close]').onclick=()=>close();
  function toggleSkill(id,event,anchor,repaint=true){
    const result=skills.toggle(id);
    if(result==='full'){warnSlots(event,anchor);return false;}
    clearWarning();if(repaint)paint();return result==='ok';
  }
  equip.onclick=event=>toggleSkill(selection,event,equip);
  new ResizeObserver(()=>{if(!panel.hidden){resize();if(focus)jump(focus);else overview();}}).observe(view);
  return {show(){panel.hidden=false;note.textContent='';graph();resize();paint();if(view.clientWidth<620)jump(lane);else overview();$('[data-skill-close]').focus();},hide(){clearTip();clearWarning();panel.hidden=true;pointers.clear();gesture=null;dragged=false;},tick(){if(!panel.hidden&&revision!==skills.revision)paint();},get open(){return !panel.hidden;}};
}
