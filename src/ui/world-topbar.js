
/** World-only navigation. The engine owns focus, pointer capture, and saves. */
export function bindWorldTopbar(api){
  const bar=document.querySelector('#world-topbar');
  if(!bar)return;
  const shell=bar.closest('.game-shell');
  const mini=document.querySelector('#mini-map'),clock=document.querySelector('#hud');
  if(shell&&mini&&clock){
    const sizes=new ResizeObserver(()=>{
      shell.style.setProperty('--bar-height',bar.offsetHeight+'px');
      shell.style.setProperty('--dock-width',(mini.offsetWidth+25)+'px');
      shell.style.setProperty('--clock-height',clock.offsetHeight+'px');
    });
    for(const node of [bar,mini,clock])sizes.observe(node);
  }
  const legacy=document.querySelector('#quick-menu-launch');
  const skills=document.querySelector('#skills-launch');
  const targets=[
    ['inventory','KeyE','#inventory-panel'],
    ['map','KeyM','#world-map'],
    ['skills','KeyK','#skills-panel'],
    ['more','quickMenu','#quick-wheel']
  ].map(([id,action,panel])=>({id,action,button:bar.querySelector('[data-world-view='+id+']'),panel:document.querySelector(panel)}));
  const update=()=>{
    bar.hidden=legacy.hidden;
    targets[2].button.hidden=skills.hidden;
    for(const {id,button} of targets){
      const active=api.active(id);
      button.setAttribute(id==='more'?'aria-expanded':'aria-pressed',String(active));
    }
  };
  const updateKeys=()=>{
    for(const {button,action} of targets){
      const key=api.keyName(action);
      const hint=button.querySelector('kbd');
      if(hint.textContent!==key)hint.textContent=key;
    }
  };
  const observer=new MutationObserver(update);
  for(const node of [legacy,skills,...targets.map(t=>t.panel),document.querySelector('#map-layout'),document.querySelector('#waypoint-menu'),document.querySelector('#expedition-journal')]){
    if(node)observer.observe(node,{attributes:true,attributeFilter:['hidden','open']});
  }
  for(const {id,button} of targets)button.addEventListener('click',()=>{
    if(bar.hidden||button.hidden)return;
    api.open(id);
    update();
  });
  bar.refreshBindings=updateKeys;
  bar.toggleAttribute('data-pointer-captured',Boolean(document.pointerLockElement));
  document.addEventListener('pointerlockchange',()=>bar.toggleAttribute('data-pointer-captured',Boolean(document.pointerLockElement)));
  document.body.classList.add('world-topbar-ready');
  updateKeys();update();
}
